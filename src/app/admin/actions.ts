"use server";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { unlink } from "node:fs/promises";
import { join } from "node:path";
import { sql } from "@/lib/db";
import { createSession, destroySession, requireAdmin } from "@/lib/auth";
import { verifyPassword, hashPassword } from "@/lib/password";
import { limited } from "@/lib/ratelimit";
import { parseCSV } from "@/lib/csv";
import { importCodes, importDistributors, importFitment, importProducts, slugify, SPEC_KEYS, type ImportResult } from "@/lib/catalogue";
import { DOCS, saveUpload, UPLOAD_ROOT } from "@/lib/files";
import { LINES, normalizeHex } from "@/lib/config";
import { revalidatePath } from "next/cache";

const str = (fd: FormData, k: string) => String(fd.get(k) ?? "").trim();
const back = (path: string, msg: string, err = false) => redirect(`${path}${path.includes("?") ? "&" : "?"}${err ? "err" : "msg"}=${encodeURIComponent(msg)}`);
const files = (fd: FormData, k: string) => fd.getAll(k).filter((f): f is File => f instanceof File && f.size > 0);

/* ---------- Auth ---------- */
export async function login(fd: FormData) {
  const ip = ((await headers()).get("x-forwarded-for") || "local").split(",")[0];
  if (limited("login:" + ip, 8, 15 * 60_000)) back("/admin/login", "Too many attempts. Try again in 15 minutes.", true);
  const email = str(fd, "email").toLowerCase(), pw = str(fd, "password");
  const r = await sql`select id, password_hash from admins where email = ${email}`;
  if (!r.length || !(await verifyPassword(pw, r[0].password_hash))) back("/admin/login", "Wrong email or password.", true);
  await createSession(r[0].id);
  redirect("/admin");
}
export async function logout() { await destroySession(); redirect("/admin/login"); }

export async function changePassword(fd: FormData) {
  const a = await requireAdmin();
  const cur = str(fd, "current"), next = str(fd, "next");
  const r = await sql`select password_hash from admins where id = ${a.id}`;
  if (!(await verifyPassword(cur, r[0].password_hash))) back("/admin/account", "Current password is wrong.", true);
  if (next.length < 10) back("/admin/account", "New password must be at least 10 characters.", true);
  await sql`update admins set password_hash = ${await hashPassword(next)} where id = ${a.id}`;
  back("/admin/account", "Password changed.");
}
export async function addAdmin(fd: FormData) {
  await requireAdmin();
  const email = str(fd, "email").toLowerCase(), pw = str(fd, "password");
  if (!/^[^\s@]+@[^\s@]+$/.test(email) || pw.length < 10) back("/admin/account", "Enter an email and a password of at least 10 characters.", true);
  await sql`insert into admins (email, password_hash) values (${email}, ${await hashPassword(pw)}) on conflict (email) do nothing`;
  back("/admin/account", `Admin ${email} added.`);
}
export async function removeAdmin(fd: FormData) {
  const a = await requireAdmin();
  const id = Number(str(fd, "id"));
  if (id === a.id) back("/admin/account", "You cannot remove your own login.", true);
  await sql`delete from admins where id = ${id}`;
  back("/admin/account", "Admin removed.");
}

/* ---------- Products ---------- */
function parseFitment(text: string) {
  const out: { make: string; model: string; y0: number; y1: number; engine: string | null }[] = [], errors: string[] = [];
  text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).forEach((l, i) => {
    const [make, model, y0, y1, ...rest] = l.split("|").map((s) => s.trim());
    const a = parseInt(y0, 10), b = parseInt(y1 || y0, 10);
    if (!make || !model || !(a > 1950) || !(b >= a)) errors.push(`Vehicle line ${i + 1} ("${l}") should look like: Toyota | Corolla | 2019 | 2024 | 1.8`);
    else out.push({ make, model, y0: a, y1: b, engine: rest.join(" | ") || null });
  });
  return { out, errors };
}

export async function saveProduct(fd: FormData): Promise<{ error?: string } | void> {
  await requireAdmin();
  const id = Number(str(fd, "id")) || 0;
  const self = `/admin/products/${id || "new"}`;
  const v = {
    part_number: str(fd, "part_number"), category: str(fd, "category"), line: str(fd, "line"), segment: str(fd, "segment") || "car",
    position: str(fd, "position"), name_en: str(fd, "name_en"), name_fr: str(fd, "name_fr") || null, name_ar: str(fd, "name_ar") || null, name_it: str(fd, "name_it") || null,
    wva: str(fd, "wva") || null, wear_sensor: str(fd, "wear_sensor") || null, fitting_kit: str(fd, "fitting_kit") || null,
    sort: Number(str(fd, "sort")) || 0, active: fd.get("active") === "on",
  };
  const errs: string[] = [];
  if (!v.part_number) errs.push("Part number is required.");
  if (!v.name_en) errs.push("English name is required.");
  if (!["pads", "discs"].includes(v.category)) errs.push("Choose a category.");
  if (!(LINES as readonly string[]).includes(v.line)) errs.push("Choose a product line.");
  if (!["Front", "Rear"].includes(v.position)) errs.push("Choose the axle.");
  const fit = parseFitment(str(fd, "fitment"));
  errs.push(...fit.errors);
  if (errs.length) return { error: errs.join(" ") };

  const oe = str(fd, "oe_numbers").split(/[\n,|]/).map((s) => s.trim()).filter(Boolean);
  const xref = str(fd, "cross_refs").split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => { const k = l.indexOf(":"); return k > 0 ? { brand: l.slice(0, k).trim(), num: l.slice(k + 1).trim() } : { brand: "", num: l }; });
  const specs: Record<string, string> = {};
  for (const k of SPEC_KEYS) { const s = str(fd, "spec_" + k); if (s) specs[k] = s; }

  let photos = fd.getAll("keep_photo").map(String);
  try { for (const f of files(fd, "photos")) photos.push(await saveUpload(f, "products")); } catch (e) { return { error: (e as Error).message }; }
  const pdf: Record<string, string | null> = {};
  for (const k of ["datasheet_pdf", "fitting_pdf", "cert_pdf"]) {
    const f = files(fd, k)[0];
    pdf[k] = fd.get("remove_" + k) === "on" ? null : str(fd, "cur_" + k) || null;
    if (f) { try { pdf[k] = await saveUpload(f, "products"); } catch (e) { return { error: (e as Error).message }; } }
  }
  photos = photos.filter(Boolean);

  let newId = id;
  try {
    await sql.begin(async (tx) => {
      const row = { ...v, slug: slugify(v.part_number), oe_numbers: oe, cross_refs: tx.json(xref), specs: tx.json(specs), photos, ...pdf };
      if (id) await tx`update products set ${tx(row as never)}, updated_at = now() where id = ${id}`;
      else newId = (await tx`insert into products ${tx(row as never)} returning id`)[0].id;
      await tx`delete from fitments where product_id = ${newId}`;
      for (const f of fit.out) await tx`insert into fitments (product_id, make, model, year_from, year_to, engine) values (${newId}, ${f.make}, ${f.model}, ${f.y0}, ${f.y1}, ${f.engine})`;
    });
  } catch (e) {
    const m = String((e as Error).message);
    return { error: m.includes("unique") ? `Part number ${v.part_number} already exists.` : "Could not save: " + m };
  }
  back(`/admin/products/${newId}`, "Product saved.");
}

export async function deleteProduct(fd: FormData) {
  await requireAdmin();
  await sql`delete from products where id = ${Number(str(fd, "id"))}`;
  back("/admin/products", "Product deleted.");
}

/* ---------- CSV import ---------- */
export type ImportState = { kind?: string; result?: ImportResult; error?: string } | null;
export async function importCsv(_: ImportState, fd: FormData): Promise<ImportState> {
  await requireAdmin();
  const kind = str(fd, "kind"), f = files(fd, "file")[0];
  if (!f) return { kind, error: "Choose a CSV file first." };
  if (f.size > 15 * 1024 * 1024) return { kind, error: "File is larger than 15 MB." };
  const { head, rows } = parseCSV(await f.text());
  const need: Record<string, string[]> = {
    products: ["part_number", "category", "line", "position"], fitment: ["part_number", "make", "model", "year_from", "year_to"],
    distributors: ["country", "name", "city"], codes: ["code"],
  };
  const miss = (need[kind] || []).filter((c) => !head.includes(c));
  if (kind === "products" && !head.includes("name") && !head.includes("name_en")) miss.push("name");
  if (miss.length) return { kind, error: `Missing columns: ${miss.join(", ")}. Found: ${head.join(", ") || "(none)"}` };
  if (!rows.length) return { kind, error: "The file has no data rows." };
  try {
    const result =
      kind === "products" ? await importProducts(rows, str(fd, "mode") === "replace" ? "replace" : "upsert") :
      kind === "fitment" ? await importFitment(rows) :
      kind === "distributors" ? await importDistributors(rows) :
      kind === "codes" ? await importCodes(rows) : null;
    return result ? { kind, result } : { kind, error: "Unknown import type." };
  } catch (e) { return { kind, error: "Import failed: " + (e as Error).message }; }
}

/* ---------- Distributors ---------- */
export async function saveDistributor(fd: FormData): Promise<{ error?: string } | void> {
  await requireAdmin();
  const id = Number(str(fd, "id")) || 0, self = `/admin/distributors/${id || "new"}`;
  const v = {
    country: str(fd, "country"), name: str(fd, "name"), city: str(fd, "city"), type: str(fd, "type") === "main" ? "main" : "retail",
    phone: str(fd, "phone") || null, whatsapp: str(fd, "whatsapp") || null,
    lat: str(fd, "lat") ? Number(str(fd, "lat")) : null, lng: str(fd, "lng") ? Number(str(fd, "lng")) : null,
    active: fd.get("active") === "on", sort: Number(str(fd, "sort")) || 0,
  };
  if (!v.country || !v.name || !v.city) return { error: "Country, name and city are required." };
  if ((v.lat != null && isNaN(v.lat)) || (v.lng != null && isNaN(v.lng))) return { error: "Latitude and longitude must be numbers, e.g. 33.8938 and 35.5018." };
  if (id) await sql`update distributors set ${sql(v as never)} where id = ${id}`;
  else await sql`insert into distributors ${sql(v as never)}`;
  back("/admin/distributors", "Distributor saved.");
}
export async function deleteDistributor(fd: FormData) {
  await requireAdmin();
  await sql`delete from distributors where id = ${Number(str(fd, "id"))}`;
  back("/admin/distributors", "Distributor deleted.");
}

/* ---------- News ---------- */
export async function saveNews(fd: FormData): Promise<{ error?: string } | void> {
  await requireAdmin();
  const id = Number(str(fd, "id")) || 0, self = `/admin/news/${id || "new"}`;
  const title = { en: str(fd, "title_en"), fr: str(fd, "title_fr"), ar: str(fd, "title_ar"), it: str(fd, "title_it") };
  const body = { en: str(fd, "body_en"), fr: str(fd, "body_fr"), ar: str(fd, "body_ar"), it: str(fd, "body_it") };
  if (!title.en || !body.en) return { error: "English title and text are required." };
  let image = fd.get("remove_image") === "on" ? null : str(fd, "cur_image") || null;
  const f = files(fd, "image")[0];
  if (f) { try { image = await saveUpload(f, "news"); } catch (e) { return { error: (e as Error).message }; } }
  const v = {
    slug: slugify(str(fd, "slug") || title.en).slice(0, 80), tag: ["new", "events", "tips"].includes(str(fd, "tag")) ? str(fd, "tag") : "new",
    published_at: str(fd, "published_at") || new Date().toISOString().slice(0, 10), title: sql.json(title), body: sql.json(body), image, published: fd.get("published") === "on",
  };
  try {
    if (id) await sql`update news set ${sql(v as never)} where id = ${id}`;
    else await sql`insert into news ${sql(v as never)}`;
  } catch (e) { return { error: String((e as Error).message).includes("unique") ? "That web address (slug) is already used." : (e as Error).message }; }
  back("/admin/news", "Article saved.");
}
export async function deleteNews(fd: FormData) {
  await requireAdmin();
  await sql`delete from news where id = ${Number(str(fd, "id"))}`;
  back("/admin/news", "Article deleted.");
}

/* ---------- Appearance / site settings ---------- */
/* Checks the file's first bytes, so a renamed text file or script cannot pass as an image. */
function looksLikeImage(b: Uint8Array) {
  const at = (i: number, s: string) => [...s].every((c, k) => b[i + k] === c.charCodeAt(0));
  return (b[0] === 0x89 && at(1, "PNG")) || (b[0] === 0xff && b[1] === 0xd8) || at(0, "GIF8") || (at(0, "RIFF") && at(8, "WEBP")) || at(4, "ftyp");
}
const LOGO_TYPES =[".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif"];
const TEXT_SETTINGS = [
  "brand", "phone", "email", "support_email", "address", "city", "whatsapp", "facebook", "instagram", "linkedin",
  "stat_parts", "stat_models", "stat_countries", "stat_years", "hero_title_en", "hero_title_fr", "hero_title_ar", "hero_title_it", "hero_sub_en", "hero_sub_fr", "hero_sub_ar", "hero_sub_it",
] as const;

export async function saveSettings(fd: FormData): Promise<{ error?: string } | void> {
  await requireAdmin();
  const errs: string[] = [];
  const accent = normalizeHex(str(fd, "accent"));
  if (!accent) errs.push(`"${str(fd, "accent")}" is not a valid colour. Use a hex code like #F7C600.`);
  for (const k of ["email", "support_email"] as const) {
    const m = str(fd, k);
    if (m && !/^[^\s@]+@[^\s@]+$/.test(m)) errs.push(`"${m}" is not a valid email address.`);
  }

  let logo = fd.get("remove_logo") === "on" ? null : str(fd, "cur_logo") || null;
  const f = files(fd, "logo")[0];
  if (f) {
    const ext = f.name.toLowerCase().match(/\.[^.]+$/)?.[0] || "";
    if (!LOGO_TYPES.includes(ext) || !f.type.startsWith("image/")) errs.push("The logo must be an image (PNG, JPG, WebP, AVIF or GIF).");
    else if (f.size > 5 * 1024 * 1024) errs.push("The logo is larger than 5 MB. Use a smaller image.");
    else if (!looksLikeImage(new Uint8Array(await f.slice(0, 16).arrayBuffer()))) errs.push("That file is not a real image. Choose a PNG, JPG, WebP, AVIF or GIF.");
    else { try { logo = await saveUpload(f, "branding"); } catch (e) { errs.push((e as Error).message); } }
  }
  if (errs.length) return { error: errs.join(" ") };

  const v: Record<string, string | null> = { accent, logo };
  for (const k of TEXT_SETTINGS) v[k] = str(fd, k) || null; // blank = fall back to the .env default
  try {
    await sql`insert into site_settings ${sql({ id: 1, ...v } as never)} on conflict (id) do update set ${sql({ ...v, updated_at: new Date() } as never)}`;
  } catch (e) {
    return { error: String((e as Error).message).includes("site_settings") ? "The settings table is missing. Run: npm run db:schema" : "Could not save: " + (e as Error).message };
  }
  revalidatePath("/", "layout");
  back("/admin/settings", "Appearance saved.");
}

/* ---------- Submissions ---------- */
export async function setSubmissionStatus(fd: FormData) {
  await requireAdmin();
  const id = Number(str(fd, "id")), status = str(fd, "status") === "handled" ? "handled" : "new";
  await sql`update submissions set status = ${status} where id = ${id}`;
  back(`/admin/submissions/${id}`, status === "handled" ? "Marked as handled." : "Marked as new.");
}
export async function deleteSubmission(fd: FormData) {
  await requireAdmin();
  await sql`delete from submissions where id = ${Number(str(fd, "id"))}`;
  back("/admin/submissions", "Submission deleted.");
}

/* ---------- Authenticity codes ---------- */
export async function addCodes(fd: FormData) {
  await requireAdmin();
  const codes = str(fd, "codes").split(/[\s,;]+/).map((c) => c.trim()).filter(Boolean);
  if (!codes.length) back("/admin/codes", "Paste at least one code.", true);
  const r = await importCodes(codes.map((code) => ({ code, part_number: str(fd, "part_number"), batch: str(fd, "batch") })));
  back("/admin/codes", `${r.inserted} new codes added (${codes.length - r.inserted} already existed).`);
}
export async function deleteCode(fd: FormData) {
  await requireAdmin();
  await sql`delete from auth_codes where code = ${str(fd, "code")}`;
  back("/admin/codes", "Code deleted.");
}

/* ---------- Documents ---------- */
export async function uploadDoc(fd: FormData) {
  await requireAdmin();
  const key = str(fd, "key"), f = files(fd, "file")[0];
  if (!DOCS.some((d) => d.key === key) || !f) back("/admin/documents", "Choose a PDF file.", true);
  try { await saveUpload(f!, "docs", key); } catch (e) { back("/admin/documents", (e as Error).message, true); }
  back("/admin/documents", "Document uploaded.");
}
export async function deleteDoc(fd: FormData) {
  await requireAdmin();
  const key = str(fd, "key");
  if (DOCS.some((d) => d.key === key)) await unlink(join(UPLOAD_ROOT, "docs", `${key}.pdf`)).catch(() => {});
  back("/admin/documents", "Document removed.");
}
