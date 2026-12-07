import { getAdmin } from "@/lib/auth";
import { sql } from "@/lib/db";
import { toCSV } from "@/lib/csv";
import { listProducts, SPEC_KEYS } from "@/lib/catalogue";

/* CSV downloads of the live data. They use the same columns as the import, so they double as templates. */
export async function GET(_: Request, { params }: { params: Promise<{ kind: string }> }) {
  if (!(await getAdmin())) return new Response("Unauthorized", { status: 401 });
  const { kind } = await params;
  let head: string[] = [], rows: Record<string, unknown>[] = [];
  if (kind === "products" || kind === "fitment") {
    const list = await listProducts({ includeInactive: true });
    if (kind === "products") {
      head = ["part_number", "category", "line", "segment", "name", "name_fr", "name_ar", "name_it", "position", "oe_numbers", "wva", "cross_refs", ...SPEC_KEYS, "photos", "datasheet_pdf", "fitting_pdf", "cert_pdf", "wear_sensor", "fitting_kit", "active"];
      rows = list.map((p) => ({ ...p, ...p.specs, name: p.name_en, oe_numbers: p.oe_numbers.join("|"), cross_refs: p.cross_refs.map((x) => `${x.brand}:${x.num}`).join("|"), photos: p.photos.join("|"), active: p.active ? "yes" : "no" }));
    } else {
      head = ["part_number", "make", "model", "year_from", "year_to", "engine"];
      rows = list.flatMap((p) => p.fits.map((f) => ({ part_number: p.part_number, ...f })));
    }
  } else if (kind === "distributors") {
    head = ["country", "name", "city", "type", "phone", "whatsapp", "lat", "lng"];
    rows = await sql`select * from distributors order by country, sort`;
  } else if (kind === "codes") {
    head = ["code", "part_number", "batch", "verify_count", "first_verified_at"];
    rows = await sql`select * from auth_codes order by created_at`;
  } else if (kind === "submissions") {
    head = ["id", "created_at", "kind", "status", "name", "company", "email", "country", "phone", "business_type", "products_of_interest", "expected_volume", "message", "lang"];
    rows = (await sql`select * from submissions order by created_at desc`).map((r) => ({ ...r.data, ...r, created_at: new Date(r.created_at).toISOString() }));
  } else return new Response("Not found", { status: 404 });
  return new Response(toCSV(head, rows), { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${kind}-${new Date().toISOString().slice(0, 10)}.csv"` } });
}
