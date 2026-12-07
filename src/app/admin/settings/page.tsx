import ActionForm from "@/components/ActionForm";
import { DEFAULT_ACCENT, getSettingsRow, normalizeHex } from "@/lib/config";
import { Shell, type AdminSP } from "../shell";
import { saveSettings } from "../actions";
import { AccentField, HeroFields, LogoField } from "./SettingsFields";

type F = [name: string, label: string, hint?: string];
const group = (s: Record<string, string | null>, fields: F[]) => fields.map(([k, label, hint]) => (
  <div className="field" key={k}><label htmlFor={k}>{label}</label>
    <input className="input" id={k} name={k} defaultValue={s[k] || ""} />{hint && <span className="note">{hint}</span>}</div>
));

export default async function Settings({ searchParams }: { searchParams: AdminSP }) {
  const s = await getSettingsRow();
  const pick = (p: string) => Object.fromEntries(["en", "fr", "ar", "it"].map((l) => [l, s[`${p}_${l}`] || ""]));
  return (
    <Shell title="Appearance" sub="Change your brand, colours, logo and contact details. Blank fields use the default from .env." sp={await searchParams}>
      <ActionForm action={saveSettings}>
        <div className="afs"><h2>Brand &amp; logo</h2><div className="ag">
          {group(s, [["brand", "Brand name"]])}
          <AccentField initial={(s.accent && normalizeHex(s.accent)) || DEFAULT_ACCENT} />
          <LogoField current={s.logo} />
        </div></div>

        <div className="afs"><h2>Homepage hero</h2><HeroFields title={pick("hero_title")} sub={pick("hero_sub")} /></div>

        <div className="afs"><h2>Contact</h2><div className="ag">
          {group(s, [["phone", "Phone"], ["whatsapp", "WhatsApp number", "Digits with country code"], ["email", "Sales email"], ["support_email", "Support email"], ["address", "Street address"], ["city", "City, country"]])}
        </div></div>

        <div className="afs"><h2>Social links</h2><div className="ag">
          {group(s, [["facebook", "Facebook URL"], ["instagram", "Instagram URL"], ["linkedin", "LinkedIn URL"]])}
        </div></div>

        <div className="afs"><h2>Homepage numbers</h2><div className="ag">
          {group(s, [["stat_parts", "Parts", "e.g. 2,500+"], ["stat_models", "Vehicle models", "e.g. 4,000+"], ["stat_countries", "Countries", "e.g. 12"], ["stat_years", "Years of experience", "e.g. 25"]])}
        </div></div>

        <div className="row-acts"><button className="btn btn-red" type="submit">Save appearance</button></div>
      </ActionForm>
    </Shell>
  );
}
