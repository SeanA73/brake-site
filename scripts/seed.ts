/* Loads the CSV/JSON files in /data into the database. Usage: npm run db:seed [-- --dir=path/to/folder] */
import "./env";
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { sql } from "../src/lib/db";
import { parseCSV } from "../src/lib/csv";
import { importProducts, importFitment, importDistributors, importCodes, slugify } from "../src/lib/catalogue";

const dir = (process.argv.find((a) => a.startsWith("--dir=")) || "--dir=data").slice(6);
const read = (f: string) => (existsSync(join(dir, f)) ? parseCSV(readFileSync(join(dir, f), "utf8")).rows : null);
const report = (label: string, r: { ok: boolean; inserted: number; updated: number; errors: string[] }) => {
  console.log(`${label}: ${r.ok ? "OK" : "FAILED"} — ${r.inserted} added, ${r.updated} updated`);
  r.errors.forEach((e) => console.log("   " + e));
  if (!r.ok) process.exitCode = 1;
};

(async () => {
  const p = read("products.csv"); if (p) report("products", await importProducts(p, "upsert"));
  const f = read("fitment.csv"); if (f) report("fitment", await importFitment(f));
  const d = read("distributors.csv"); if (d) report("distributors", await importDistributors(d));
  const c = read("auth_codes.csv"); if (c) report("auth codes", await importCodes(c));
  if (existsSync(join(dir, "news.json"))) {
    const news = JSON.parse(readFileSync(join(dir, "news.json"), "utf8")) as { id: string; tag: string; date: string; title: object; body: object }[];
    for (const n of news)
      await sql`insert into news (slug, tag, published_at, title, body) values (${slugify(n.id)}, ${n.tag}, ${n.date}, ${sql.json(n.title as never)}, ${sql.json(n.body as never)})
        on conflict (slug) do nothing`;
    console.log(`news: ${news.length} articles checked`);
  }
  await sql.end();
})().catch((e) => { console.error(e); process.exit(1); });
