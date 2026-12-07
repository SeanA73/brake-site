import type { RangeProduct } from "./range";

const names: Record<string, [string, string, string]> = {
  "brake-pads": ["PASTIGLIE", "FRENO", "Pastiglie freno senza rame, a basso contenuto metallico, con sistema antirumore multistrato."],
  "brake-discs": ["DISCHI", "FRENO", "Ogni disco viene misurato prima di lasciare lo stabilimento."],
  "wear-indicators": ["INDICATORI", "DI USURA", "Indicatori di usura per pastiglie freno."],
  "brake-drums": ["TAMBURI", "FRENO", "Tamburi per veicoli con freni a tamburo."],
  "brake-shoe-sets": ["GANASCE", "FRENO", "Kit di ganasce per freni a tamburo."],
  "easy-kits": ["KIT", "EASY", "Kit completi per freni a tamburo."],
  "brake-cables": ["CAVI", "FRENO", "Cavi del freno."],
  "master-cylinders": ["POMPE", "FRENO", "Pompe freno principali."],
  "wheel-cylinders": ["CILINDRETTI", "RUOTA", "Cilindretti per freni a tamburo."],
  "pressure-regulators": ["REGOLATORI", "DI PRESSIONE", "Regolatori della pressione frenante."],
  "brake-hoses": ["TUBI", "FRENO", "Tubi flessibili dei freni."],
  "clutch-master-cylinders": ["POMPE", "FRIZIONE", "Pompe principali della frizione."],
  "clutch-slave-cylinders": ["CILINDRI", "FRIZIONE", "Cilindri secondari della frizione."],
  "cv-joints": ["GIUNTI", "OMOCINETICI", "Giunti omocinetici."],
  "driveshafts": ["SEMIASSI", "TRASMISSIONE", "Semiassi di trasmissione."],
  "wheel-bearings": ["CUSCINETTI", "RUOTA", "Cuscinetti ruota."],
  "water-pumps": ["POMPE", "ACQUA", "Pompe dell'acqua."],
};

const facts: Record<string, [string, string][]> = {
  "brake-pads": [["Materiale d'attrito", "A basso contenuto metallico"], ["Rame", "Meno dello 0,5% (livello N)"], ["Antirumore", "Smussi, scanalature, sottostrato e lamierino multistrato"], ["Piastra di supporto", "Verniciata a polvere"]],
  "brake-discs": [["Variazione di spessore", "max 0,015 mm"], ["Oscillazione laterale", "max 0,05 mm"], ["Planarità", "max 0,05 mm"], ["Parallelismo", "max 0,1 mm"], ["Foro centrale", "Tolleranza H9"], ["Equilibratura", "max 100 g·cm"]],
};

export function italianRangeProduct(product: RangeProduct): RangeProduct {
  const [line1, line2, lead] = names[product.slug];
  return { ...product, line1, line2, lead, facts: facts[product.slug] ?? product.facts };
}
