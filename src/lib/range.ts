import type { Lang } from "./i18n";
import { italianRangeProduct } from "./rangeIt";

export type RangeGroup = "braking" | "drum" | "hydraulics" | "clutch" | "driveline" | "cooling";
export type RangeProduct = {
  slug: string;
  line1: string;
  line2: string;
  group: RangeGroup;
  image?: string;
  featured?: boolean;
  lead: string;
  facts?: [string, string][];
  searchable?: "pads" | "discs";
};

const photo = (slug: string) => `/images/bravero-range/${slug}.webp`;

export const rangeProducts: RangeProduct[] = [
  { slug: "brake-pads", line1: "BRAKE", line2: "PADS", group: "braking", image: photo("brake-pads"), featured: true, searchable: "pads", lead: "Low-metallic, copper-free brake pads with a multi-layer anti-noise package.", facts: [["Friction material", "Low-metallic"], ["Copper", "Under 0.5% (Level N)"], ["Anti-noise", "Chamfers, slots, underlayer, multi-layer shim"], ["Backing plate", "Powder coated"]] },
  { slug: "brake-discs", line1: "BRAKE", line2: "DISCS", group: "braking", image: photo("brake-discs"), featured: true, searchable: "discs", lead: "Every disc is measured before it leaves the factory.", facts: [["Thickness variation", "max 0.015 mm"], ["Run-out", "max 0.05 mm"], ["Flatness", "max 0.05 mm"], ["Parallelism", "max 0.1 mm"], ["Centre bore", "H9 tolerance"], ["Balancing", "max 100 g·cm"]] },
  { slug: "wear-indicators", line1: "WEAR", line2: "INDICATORS", group: "braking", image: photo("wear-indicators"), lead: "Wear indicators for brake pads." },
  { slug: "brake-drums", line1: "BRAKE", line2: "DRUMS", group: "drum", lead: "Brake drums for vehicles with drum brakes." },
  { slug: "brake-shoe-sets", line1: "BRAKE", line2: "SHOE SETS", group: "drum", image: photo("brake-shoe-sets"), lead: "Brake shoe sets for drum brakes." },
  { slug: "easy-kits", line1: "EASY", line2: "KITS", group: "drum", lead: "Easy kits for drum brakes." },
  { slug: "brake-cables", line1: "BRAKE", line2: "CABLES", group: "drum", lead: "Brake cables." },
  { slug: "master-cylinders", line1: "MASTER", line2: "CYLINDERS", group: "hydraulics", image: photo("master-cylinders"), lead: "Brake master cylinders." },
  { slug: "wheel-cylinders", line1: "WHEEL", line2: "CYLINDERS", group: "hydraulics", image: photo("wheel-cylinders"), lead: "Wheel cylinders for drum brakes." },
  { slug: "pressure-regulators", line1: "PRESSURE", line2: "REGULATORS", group: "hydraulics", image: photo("pressure-regulators"), lead: "Brake pressure regulators." },
  { slug: "brake-hoses", line1: "BRAKE", line2: "HOSES", group: "hydraulics", lead: "Brake hoses." },
  { slug: "clutch-master-cylinders", line1: "CLUTCH MASTER", line2: "CYLINDERS", group: "clutch", image: photo("clutch-master-cylinders"), lead: "Clutch master cylinders." },
  { slug: "clutch-slave-cylinders", line1: "CLUTCH SLAVE", line2: "CYLINDERS", group: "clutch", lead: "Clutch slave cylinders." },
  { slug: "cv-joints", line1: "CV", line2: "JOINTS", group: "driveline", image: photo("cv-joints"), lead: "CV joints." },
  { slug: "driveshafts", line1: "DRIVE", line2: "SHAFTS", group: "driveline", lead: "Driveshafts." },
  { slug: "wheel-bearings", line1: "WHEEL", line2: "BEARINGS", group: "driveline", image: photo("wheel-bearings"), lead: "Wheel bearings." },
  { slug: "water-pumps", line1: "WATER", line2: "PUMPS", group: "cooling", image: photo("water-pumps"), lead: "Water pumps." },
];

export const rangeGroups: RangeGroup[] = ["braking", "drum", "hydraulics", "clutch", "driveline", "cooling"];

const copy = {
  en: {
    eyebrow: "OUR RANGE", first: "From the pedal", second: "to the wheel.", lede: "Choose a product to see the range, then find the exact part for your vehicle.", all: "All", view: "View range", find: "Find parts", make: "Make", model: "Model", chooseMake: "Choose a make", chooseModel: "Choose a model", axle: "Axle", any: "Any", search: "Find parts", ask: "Ask about this range", facts: "Key facts", catalogue: "Catalogue", catalogueLead: "Browse Bravero product references and applications.", catalogueButton: "View catalogue", related: "More in", back: "All ranges", unavailable: "This range is not yet searchable online. Contact our team for the right reference.", groups: { braking: "Disc brakes", drum: "Drum brakes", hydraulics: "Brake hydraulics", clutch: "Clutch", driveline: "Driveline & wheel", cooling: "Engine cooling" },
  },
  fr: {
    eyebrow: "NOTRE GAMME", first: "De la pédale", second: "à la roue.", lede: "Choisissez une gamme, puis trouvez la pièce adaptée à votre véhicule.", all: "Toutes", view: "Voir la gamme", find: "Trouver des pièces", make: "Marque", model: "Modèle", chooseMake: "Choisir une marque", chooseModel: "Choisir un modèle", axle: "Essieu", any: "Tous", search: "Trouver des pièces", ask: "Demander cette gamme", facts: "Caractéristiques", catalogue: "Catalogue", catalogueLead: "Consultez les références et applications Bravero.", catalogueButton: "Voir le catalogue", related: "Autres produits :", back: "Toutes les gammes", unavailable: "Cette gamme n’est pas encore consultable en ligne. Contactez notre équipe pour trouver la bonne référence.", groups: { braking: "Freins à disque", drum: "Freins à tambour", hydraulics: "Hydraulique de freinage", clutch: "Embrayage", driveline: "Transmission et roues", cooling: "Refroidissement moteur" },
  },
  it: {
    eyebrow: "LA NOSTRA GAMMA", first: "Dal pedale", second: "alla ruota.", lede: "Scegli una gamma, poi trova il ricambio esatto per il tuo veicolo.", all: "Tutte", view: "Scopri la gamma", find: "Trova i ricambi", make: "Marca", model: "Modello", chooseMake: "Scegli una marca", chooseModel: "Scegli un modello", axle: "Asse", any: "Qualsiasi", search: "Trova i ricambi", ask: "Chiedi informazioni su questa gamma", facts: "Dati principali", catalogue: "Catalogo", catalogueLead: "Consulta le referenze Bravero e le loro applicazioni.", catalogueButton: "Consulta il catalogo", related: "Altri prodotti:", back: "Tutte le gamme", unavailable: "Questa gamma non è ancora ricercabile online. Contatta il nostro team per trovare la referenza giusta.", groups: { braking: "Freni a disco", drum: "Freni a tamburo", hydraulics: "Idraulica freni", clutch: "Frizione", driveline: "Trasmissione e ruote", cooling: "Raffreddamento motore" },
  },
  ar: {
    eyebrow: "مجموعتنا", first: "من الدواسة", second: "إلى العجلة.", lede: "اختر فئة المنتجات ثم اعثر على القطعة المناسبة لسيارتك.", all: "الكل", view: "عرض المجموعة", find: "ابحث عن القطع", make: "الشركة", model: "الطراز", chooseMake: "اختر الشركة", chooseModel: "اختر الطراز", axle: "المحور", any: "الكل", search: "ابحث عن القطع", ask: "استفسر عن هذه المجموعة", facts: "المواصفات الرئيسية", catalogue: "الكتالوج", catalogueLead: "تصفح مراجع وتطبيقات منتجات برافيرو.", catalogueButton: "عرض الكتالوج", related: "المزيد من", back: "جميع المجموعات", unavailable: "هذه المجموعة غير متاحة للبحث عبر الموقع بعد. تواصل مع فريقنا للعثور على المرجع المناسب.", groups: { braking: "الفرامل القرصية", drum: "الفرامل الأسطوانية", hydraulics: "هيدروليك الفرامل", clutch: "القابض", driveline: "ناقل الحركة والعجلات", cooling: "تبريد المحرك" },
  },
} as const;

export const rangeCopy = (lang: Lang) => copy[lang];
export const localizedRangeProducts = (lang: Lang) => lang === "it" ? rangeProducts.map(italianRangeProduct) : rangeProducts;
export const rangeProduct = (slug: string, lang?: Lang) => localizedRangeProducts(lang ?? "en").find((product) => product.slug === slug);
