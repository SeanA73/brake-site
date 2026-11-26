import { existsSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { join, resolve, extname } from "node:path";
import { randomBytes } from "node:crypto";
import { CONFIG } from "./config";

export const UPLOAD_ROOT = resolve(CONFIG.uploadDir);

/* Fixed documents the admin can upload; the site links to them when present. */
export const DOCS = [
  { key: "catalogue", label: "Full catalogue" },
  { key: "catalogue-passenger", label: "Passenger cars & light commercial catalogue" },
  { key: "catalogue-commercial", label: "Commercial vehicles catalogue" },
  { key: "cert-ece-r90", label: "ECE R90 certificate" },
  { key: "cert-iso-9001", label: "ISO 9001 certificate" },
  { key: "cert-iatf-16949", label: "IATF 16949 certificate" },
  { key: "cert-other", label: "Other certificate" },
  { key: "guide-fitting", label: "Fitting guides" },
  { key: "guide-torque", label: "Torque values" },
  { key: "guide-bedding", label: "Bedding-in procedure" },
  { key: "guide-wear", label: "Wear diagnosis" },
] as const;
export type DocKey = (typeof DOCS)[number]["key"];
export const docUrl = (k: DocKey) => (existsSync(join(UPLOAD_ROOT, "docs", `${k}.pdf`)) ? `/files/docs/${k}.pdf` : null);

const ALLOWED: Record<string, string> = { ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".webp": "image/webp", ".avif": "image/avif", ".gif": "image/gif", ".svg": "image/svg+xml", ".pdf": "application/pdf" };
export const mimeOf = (name: string) => ALLOWED[extname(name).toLowerCase()];

export async function saveUpload(file: File, folder: "products" | "news" | "docs" | "branding", fixedName?: string) {
  const ext = extname(file.name).toLowerCase();
  if (!mimeOf(file.name) || ext === ".svg") throw new Error(`File type ${ext || "?"} is not allowed`);
  if (folder === "docs" && ext !== ".pdf") throw new Error("Documents must be PDF files");
  if (file.size > 20 * 1024 * 1024) throw new Error("File is larger than 20 MB");
  const dir = join(UPLOAD_ROOT, folder);
  await mkdir(dir, { recursive: true });
  const base = fixedName || `${file.name.replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 40)}-${randomBytes(3).toString("hex")}`;
  const name = `${base}${ext}`;
  await writeFile(join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/files/${folder}/${name}`;
}
