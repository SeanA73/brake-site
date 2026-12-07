import { Shell, type AdminSP } from "../shell";
import ImportForm from "./ImportForm";

export default async function Import({ searchParams }: { searchParams: AdminSP }) {
  return (
    <Shell title="CSV import / export" sub="Update the catalogue from the manufacturer's spreadsheets. In Excel: File › Save As › CSV UTF-8." sp={await searchParams}>
      <ImportForm kind="products" title="1. Products" replaceOption
        help="One row per part. Lists inside a cell (OE numbers, competitor numbers, photo links) are separated with |. Competitor numbers are written Brand:Number. Import products before their vehicles."
        columns="part_number, category (pads/discs), line (Standard/Premium Ceramic/Sport), segment (car/suv/lcv), name, name_fr, name_ar, name_it, position (Front/Rear), oe_numbers, wva, cross_refs, width_mm, height_mm, thickness_mm, wear_indicator, friction_material, approval, diameter_mm, disc_thickness_mm, min_thickness_mm, disc_type, disc_height_mm, centre_hole_mm, bolt_holes, photos, datasheet_pdf, fitting_pdf, cert_pdf, wear_sensor, fitting_kit" />
      <ImportForm kind="fitment" title="2. Vehicle fitment"
        help="One row per vehicle a part fits. For every part number in the file, its vehicle list is replaced by the rows in the file. Parts not in the file keep their vehicles."
        columns="part_number, make, model, year_from, year_to, engine" />
      <ImportForm kind="distributors" title="Distributors"
        help="Replaces the whole distributor list. Get lat/lng by right-clicking the location in Google Maps."
        columns="country, name, city, type (main/retail), phone, whatsapp, lat, lng" />
      <ImportForm kind="codes" title="Authenticity codes"
        help="Adds codes printed on boxes. Existing codes are kept."
        columns="code, part_number, batch" />
    </Shell>
  );
}
