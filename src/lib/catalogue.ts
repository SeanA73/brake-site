import { sql } from "./db";
import { split } from "./csv";
import { LINES } from "./config";
import type { Lang } from "./i18n";

export type Fitment = { make: string; model: string; year_from: number; year_to: number; engine: string | null };
export type XRef = { brand: string; num: string };
export type Product = {
  id: number; slug: string; part_number: string; category: "pads" | "discs"; line: string; segment: string;
  position: "Front" | "Rear"; name_en: string; name_fr: string | null; name_ar: string | null; name_it: string | null;
  oe_numbers: string[]; wva: string | null; cross_refs: XRef[]; specs: Record<string, string>; photos: string[];
  datasheet_pdf: string | null; fitting_pdf: string | null; cert_pdf: string | null;
  wear_sensor: string | null; fitting_kit: string | null; active: boolean; sort: number;
  fits: Fitment[];
};
export type Match = { src: number; id: number; slug: string; part_number: string; category: string; position: string; name_en: string; name_fr: string | null; name_ar: string | null; name_it: string | null; wear_sensor: string | null; fitting_kit: string | null; photos: string[] };

export const PAD_SPECS = ["width_mm", "height_mm", "thickness_mm", "wear_indicator", "friction_material", "approval"];
export const DISC_SPECS = ["diameter_mm", "disc_thickness_mm", "min_thickness_mm", "disc_type", "disc_height_mm", "centre_hole_mm", "bolt_holes", "approval"];
export const SPEC_KEYS = Array.from(new Set([...PAD_SPECS, ...DISC_SPECS]));

export function pName(p: { name_en: string; name_fr?: string | null; name_ar?: string | null; name_it?: string | null; category?: string }, lang: Lang) {
  if (lang === "it") {
    if (p.name_it?.trim()) return p.name_it.trim();
    const name = p.name_en.toLowerCase();
    if (name.includes("ceramic") && name.includes("pad")) return "Kit pastiglie freno ceramiche";
    if (name.includes("heavy duty") && name.includes("pad")) return "Kit pastiglie freno per impieghi gravosi";
    if (name.includes("sport") && name.includes("pad")) return "Kit pastiglie freno Sport";
    if (name.includes("pad")) return "Kit pastiglie freno";
    if (name.includes("drilled") && name.includes("slotted")) return "Disco freno forato e scanalato";
    if (name.includes("slotted")) return "Disco freno scanalato";
    if (name.includes("vented") || name.includes("ventilated")) return "Disco freno ventilato";
    if (name.includes("solid")) return "Disco freno pieno";
    return p.category === "pads" ? "Kit pastiglie freno" : "Disco freno";
  }
  return (lang === "fr" ? p.name_fr : lang === "ar" ? p.name_ar : null) || p.name_en;
}
export function vehicles(p: Product) {
  return Array.from(new Set(p.fits.map((f) => `${f.make} ${f.model}`)));
}
export function slugify(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}
const NORM = (col: string) => sql.unsafe(`regexp_replace(lower(${col}), '[\\s\\-\\._/]', '', 'g')`);
export const normQ = (s: string) => s.toLowerCase().replace(/[\s\-._/]/g, "");

const FITS_AGG = sql`coalesce(json_agg(json_build_object('make',f.make,'model',f.model,'year_from',f.year_from,'year_to',f.year_to,'engine',f.engine)
  order by f.make, f.model, f.year_from) filter (where f.id is not null), '[]') as fits`;

/* ---------- Public queries ---------- */
export async function listProducts(o: { cat?: string; line?: string; seg?: string; includeInactive?: boolean; q?: string } = {}) {
  const q = o.q ? normQ(o.q) : "";
  return (await sql`
    select p.*, ${FITS_AGG} from products p left join fitments f on f.product_id = p.id
    where true
      ${o.includeInactive ? sql`` : sql`and p.active`}
      ${o.cat ? sql`and p.category = ${o.cat}` : sql``}
      ${o.line && o.line !== "All" ? sql`and p.line = ${o.line}` : sql``}
      ${o.seg ? sql`and p.segment = ${o.seg}` : sql``}
      ${q ? sql`and (${NORM("p.part_number")} like ${"%" + q + "%"} or ${NORM("p.name_en")} like ${"%" + q + "%"})` : sql``}
    group by p.id order by p.sort, p.part_number`) as unknown as Product[];
}

export async function getProduct(by: { slug?: string; id?: number }) {
  const rows = (await sql`
    select p.*, ${FITS_AGG} from products p left join fitments f on f.product_id = p.id
    where ${by.id ? sql`p.id = ${by.id}` : sql`p.slug = ${by.slug || ""}`}
    group by p.id`) as unknown as Product[];
  return rows[0] || null;
}

/* Pads and discs are linked when they share the same axle and at least one vehicle (overlapping years). */
export async function matchesFor(ids: number[]): Promise<Map<number, Match[]>> {
  const map = new Map<number, Match[]>();
  if (!ids.length) return map;
  const rows = (await sql`
    select distinct src.id as src, p.id, p.slug, p.part_number, p.category, p.position, p.name_en, p.name_fr, p.name_ar, p.name_it, p.wear_sensor, p.fitting_kit, p.photos
    from products src
    join fitments g on g.product_id = src.id
    join fitments f on f.make = g.make and f.model = g.model and f.year_from <= g.year_to and g.year_from <= f.year_to
    join products p on p.id = f.product_id
    where src.id = any(${ids}) and p.active and p.category <> src.category and p.position = src.position
    order by p.part_number`) as unknown as Match[];
  for (const r of rows) { if (!map.has(r.src)) map.set(r.src, []); map.get(r.src)!.push(r); }
  return map;
}

/* Wear sensor and fitting kit: a disc borrows them from its matching pads. */
export function extras(p: Product, matches: Match[] = []) {
  let sensor = p.wear_sensor, kit = p.fitting_kit;
  if (p.category === "discs") for (const m of matches) { sensor = sensor || m.wear_sensor; kit = kit || m.fitting_kit; }
  return { sensor, kit };
}

export type VehicleTree = Record<string, Record<string, [number, number]>>;
export async function vehicleTree(): Promise<VehicleTree> {
  const rows = await sql`
    select f.make, f.model, min(f.year_from)::int as y0, max(f.year_to)::int as y1
    from fitments f join products p on p.id = f.product_id and p.active
    group by f.make, f.model order by f.make, f.model`;
  const tree: VehicleTree = {};
  for (const r of rows) (tree[r.make] ||= {})[r.model] = [r.y0, r.y1];
  return tree;
}

export async function searchParts(o: { make?: string; model?: string; year?: number; q?: string; cat?: string; pos?: string }) {
  const q = o.q ? normQ(o.q) : "";
  if (!q && !o.make) return [];
  const like = "%" + q + "%";
  const byNumber = sql`(
      ${NORM("p.part_number")} like ${like} or ${NORM("p.name_en")} like ${like}
      or ${NORM("coalesce(p.name_fr,'')")} like ${like} or ${NORM("coalesce(p.name_ar,'')")} like ${like} or ${NORM("coalesce(p.name_it,'')")} like ${like}
      or ${NORM("coalesce(p.wva,'')")} like ${like}
      or exists (select 1 from unnest(p.oe_numbers) o where regexp_replace(lower(o), '[\\s\\-\\._/]', '', 'g') like ${like})
      or exists (select 1 from jsonb_array_elements(p.cross_refs) c where regexp_replace(lower(c->>'num'), '[\\s\\-\\._/]', '', 'g') like ${like}))`;
  const byVehicle = sql`exists (select 1 from fitments v where v.product_id = p.id and v.make = ${o.make || ""}
      ${o.model ? sql`and v.model = ${o.model}` : sql``}
      ${o.year ? sql`and ${o.year} between v.year_from and v.year_to` : sql``})`;
  return (await sql`
    select p.*, ${FITS_AGG} from products p left join fitments f on f.product_id = p.id
    where p.active and ${q ? byNumber : byVehicle}
      ${o.cat && o.cat !== "all" ? sql`and p.category = ${o.cat}` : sql``}
      ${o.pos && o.pos !== "all" ? sql`and p.position = ${o.pos}` : sql``}
    group by p.id order by p.category desc, p.position, p.part_number`) as unknown as Product[];
}

export type Distributor = { id: number; country: string; name: string; city: string; type: "main" | "retail"; phone: string | null; whatsapp: string | null; lat: number | null; lng: number | null; active: boolean; sort: number };
export async function listDistributors(country?: string, includeInactive = false) {
  return (await sql`select * from distributors where true
    ${includeInactive ? sql`` : sql`and active`} ${country ? sql`and country = ${country}` : sql``}
    order by country, (type = 'main') desc, sort, city`) as unknown as Distributor[];
}

export type News = { id: number; slug: string; tag: string; published_at: string; title: Record<string, string>; body: Record<string, string>; image: string | null; published: boolean };
export async function listNews(limit = 100, includeDrafts = false) {
  return (await sql`select id, slug, tag, to_char(published_at,'YYYY-MM-DD') as published_at, title, body, image, published from news
    ${includeDrafts ? sql`` : sql`where published and published_at <= current_date`} order by published_at desc, id desc limit ${limit}`) as unknown as News[];
}
export async function getNews(by: { slug?: string; id?: number }) {
  const r = (await sql`select id, slug, tag, to_char(published_at,'YYYY-MM-DD') as published_at, title, body, image, published from news
    where ${by.id ? sql`id = ${by.id}` : sql`slug = ${by.slug || ""} and published`}`) as unknown as News[];
  return r[0] || null;
}

/* ---------- Import (CSV rows from Excel) — used by the admin panel and the seed script ---------- */
export type ImportResult = { ok: boolean; inserted: number; updated: number; deactivated?: number; errors: string[] };

export function validateProductRows(rows: Record<string, string>[]) {
  const errors: string[] = [];
  const seen = new Set<string>();
  rows.forEach((r, i) => {
    const n = i + 2;
    if (!r.part_number) errors.push(`Row ${n}: part_number is empty`);
    else if (seen.has(r.part_number)) errors.push(`Row ${n}: part_number ${r.part_number} appears twice`);
    seen.add(r.part_number);
    if (!["pads", "discs"].includes(r.category)) errors.push(`Row ${n}: category must be "pads" or "discs" (got "${r.category}")`);
    if (!(LINES as readonly string[]).includes(r.line)) errors.push(`Row ${n}: line must be one of ${LINES.join(", ")} (got "${r.line}")`);
    if (!["Front", "Rear"].includes(r.position)) errors.push(`Row ${n}: position must be "Front" or "Rear" (got "${r.position}")`);
    if (r.segment && !["car", "suv", "lcv"].includes(r.segment)) errors.push(`Row ${n}: segment must be car, suv or lcv`);
    if (!r.name && !r.name_en) errors.push(`Row ${n}: name is empty`);
  });
  return errors;
}

export async function importProducts(rows: Record<string, string>[], mode: "upsert" | "replace"): Promise<ImportResult> {
  const errors = validateProductRows(rows);
  if (errors.length) return { ok: false, inserted: 0, updated: 0, errors };
  let inserted = 0, updated = 0, deactivated = 0;
  await sql.begin(async (tx) => {
    for (const [i, r] of rows.entries()) {
      const specs: Record<string, string> = {};
      for (const k of SPEC_KEYS) if (r[k]) specs[k] = r[k];
      const xref = split(r.cross_refs).map((s) => { const k = s.indexOf(":"); return k > 0 ? { brand: s.slice(0, k).trim(), num: s.slice(k + 1).trim() } : { brand: "", num: s }; });
      const v = {
        slug: slugify(r.part_number), part_number: r.part_number, category: r.category, line: r.line, segment: r.segment || "car",
        position: r.position, name_en: r.name_en || r.name, name_fr: r.name_fr || null, name_ar: r.name_ar || null, name_it: r.name_it || null,
        oe_numbers: split(r.oe_numbers), wva: r.wva || null, cross_refs: xref, specs, photos: split(r.photos),
        datasheet_pdf: r.datasheet_pdf || null, fitting_pdf: r.fitting_pdf || null, cert_pdf: r.cert_pdf || null,
        wear_sensor: r.wear_sensor || null, fitting_kit: r.fitting_kit || null, sort: Number(r.sort) || i,
      };
      const res = await tx`
        insert into products (slug, part_number, category, line, segment, position, name_en, name_fr, name_ar, name_it, oe_numbers, wva, cross_refs, specs, photos, datasheet_pdf, fitting_pdf, cert_pdf, wear_sensor, fitting_kit, sort, active)
        values (${v.slug}, ${v.part_number}, ${v.category}, ${v.line}, ${v.segment}, ${v.position}, ${v.name_en}, ${v.name_fr}, ${v.name_ar}, ${v.name_it}, ${v.oe_numbers}, ${v.wva},
          ${tx.json(v.cross_refs)}, ${tx.json(v.specs)}, ${v.photos}, ${v.datasheet_pdf}, ${v.fitting_pdf}, ${v.cert_pdf}, ${v.wear_sensor}, ${v.fitting_kit}, ${v.sort}, true)
        on conflict (part_number) do update set slug = excluded.slug, category = excluded.category, line = excluded.line, segment = excluded.segment,
          position = excluded.position, name_en = excluded.name_en, name_fr = excluded.name_fr, name_ar = excluded.name_ar, name_it = coalesce(excluded.name_it, products.name_it), oe_numbers = excluded.oe_numbers,
          wva = excluded.wva, cross_refs = excluded.cross_refs, specs = excluded.specs,
          photos = case when cardinality(excluded.photos) > 0 then excluded.photos else products.photos end,
          datasheet_pdf = coalesce(excluded.datasheet_pdf, products.datasheet_pdf), fitting_pdf = coalesce(excluded.fitting_pdf, products.fitting_pdf),
          cert_pdf = coalesce(excluded.cert_pdf, products.cert_pdf), wear_sensor = excluded.wear_sensor, fitting_kit = excluded.fitting_kit,
          sort = excluded.sort, active = true, updated_at = now()
        returning (xmax = 0) as inserted`;
      if (res[0].inserted) inserted++; else updated++;
    }
    if (mode === "replace") {
      const r = await tx`update products set active = false, updated_at = now() where active and not (part_number = any(${rows.map((r) => r.part_number)})) returning id`;
      deactivated = r.length;
    }
  });
  return { ok: true, inserted, updated, deactivated, errors: [] };
}

export async function importFitment(rows: Record<string, string>[]): Promise<ImportResult> {
  const errors: string[] = [];
  const parts = (await sql`select id, part_number from products`) as unknown as { id: number; part_number: string }[];
  const idOf = new Map(parts.map((p) => [p.part_number, p.id]));
  const clean: { pid: number; make: string; model: string; y0: number; y1: number; engine: string | null }[] = [];
  rows.forEach((r, i) => {
    const n = i + 2, pid = idOf.get(r.part_number);
    if (!pid) { errors.push(`Row ${n}: unknown part_number "${r.part_number}" (import products first)`); return; }
    const y0 = parseInt(r.year_from, 10), y1 = parseInt(r.year_to || r.year_from, 10);
    if (!r.make || !r.model) errors.push(`Row ${n}: make and model are required`);
    if (!(y0 > 1950 && y0 < 2100) || !(y1 >= y0 && y1 < 2100)) errors.push(`Row ${n}: years must be valid, with year_to ≥ year_from`);
    clean.push({ pid, make: r.make, model: r.model, y0, y1, engine: r.engine || null });
  });
  if (errors.length) return { ok: false, inserted: 0, updated: 0, errors };
  const pids = Array.from(new Set(clean.map((c) => c.pid)));
  await sql.begin(async (tx) => {
    await tx`delete from fitments where product_id = any(${pids})`; // the file is the full list for each part it mentions
    for (const c of clean) await tx`insert into fitments (product_id, make, model, year_from, year_to, engine) values (${c.pid}, ${c.make}, ${c.model}, ${c.y0}, ${c.y1}, ${c.engine})`;
  });
  return { ok: true, inserted: clean.length, updated: 0, errors: [] };
}

export async function importDistributors(rows: Record<string, string>[]): Promise<ImportResult> {
  const errors: string[] = [];
  rows.forEach((r, i) => {
    const n = i + 2;
    if (!r.country || !r.name || !r.city) errors.push(`Row ${n}: country, name and city are required`);
    if (r.type && !["main", "retail"].includes(r.type)) errors.push(`Row ${n}: type must be "main" or "retail"`);
    if ((r.lat && isNaN(+r.lat)) || (r.lng && isNaN(+r.lng))) errors.push(`Row ${n}: lat/lng must be numbers`);
  });
  if (errors.length) return { ok: false, inserted: 0, updated: 0, errors };
  await sql.begin(async (tx) => {
    await tx`delete from distributors`;
    for (const [i, r] of rows.entries())
      await tx`insert into distributors (country, name, city, type, phone, whatsapp, lat, lng, sort) values
        (${r.country}, ${r.name}, ${r.city}, ${r.type || "retail"}, ${r.phone || null}, ${r.whatsapp || null}, ${r.lat ? +r.lat : null}, ${r.lng ? +r.lng : null}, ${i})`;
  });
  return { ok: true, inserted: rows.length, updated: 0, errors: [] };
}

export async function importCodes(rows: Record<string, string>[]): Promise<ImportResult> {
  const valid = rows.filter((r) => r.code && r.code.trim());
  let inserted = 0;
  await sql.begin(async (tx) => {
    for (const r of valid) {
      const res = await tx`insert into auth_codes (code, part_number, batch) values (${r.code.trim().toUpperCase()}, ${r.part_number || null}, ${r.batch || null}) on conflict (code) do nothing returning code`;
      inserted += res.length;
    }
  });
  return { ok: true, inserted, updated: 0, errors: valid.length < rows.length ? [`${rows.length - valid.length} empty rows skipped`] : [] };
}

const ITALIAN_SPEC_VALUES: Record<string, string> = {
  "Acoustic": "Acustico", "Electronic sensor": "Sensore elettronico", "Without": "Assente",
  "Ceramic": "Ceramico", "Low-metallic": "A basso contenuto metallico",
  "Low-metallic (sport)": "A basso contenuto metallico (Sport)", "Semi-metallic": "Semimetallico",
  "Solid": "Pieno", "Solid (coated)": "Pieno (rivestito)",
  "Vented": "Ventilato", "Vented (coated)": "Ventilato (rivestito)",
  "Vented & slotted": "Ventilato e scanalato", "Vented, drilled & slotted": "Ventilato, forato e scanalato",
};
export function productSpecValue(value: string, lang: Lang) {
  return lang === "it" ? ITALIAN_SPEC_VALUES[value] ?? value : value;
}
