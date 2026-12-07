import type { Lang } from "./i18n";

const copy = {
  en: {
    made: "MADE IN ITALY", catalogueNav: "Catalogue", catalogueEyebrow: "CATALOGUES 2026–2027",
    catalogueTitle: "Every reference. Two catalogues.", catalogueLead: "Brake pads, brake discs and vehicle applications, organised by vehicle range.",
    passengerRange: "CARS · SUVS · VANS", passengerTitle: "Passenger Cars & Light Commercial Vehicles",
    commercialRange: "TRUCKS · BUSES · TRAILERS", commercialTitle: "Commercial Vehicles",
    catalogueBrowse: "View catalogue", cataloguePdf: "Download PDF", cataloguePending: "PDF coming soon",
    padsDescription: "Advanced friction compounds for strong, consistent stopping and reduced wear.",
    discsDescription: "Precision-manufactured discs for optimal heat management and long service life.",
    partnerEyebrow: "PARTNER WITH BRAVERO", partnerFirst: "Grow", partnerSecond: "Together",
    partnerLead: "Join the BRAVERO global distribution network and unlock new opportunities with premium Italian-made braking solutions.",
    partnerButton: "Partner with us",
  },
  fr: {
    made: "FABRIQUÉ EN ITALIE", catalogueNav: "Catalogues", catalogueEyebrow: "CATALOGUES 2026–2027",
    catalogueTitle: "Toutes les références. Deux catalogues.", catalogueLead: "Plaquettes, disques de frein et applications automobiles, classés par type de véhicule.",
    passengerRange: "VOITURES · SUV · UTILITAIRES", passengerTitle: "Voitures et utilitaires légers",
    commercialRange: "CAMIONS · BUS · REMORQUES", commercialTitle: "Véhicules utilitaires",
    catalogueBrowse: "Voir le catalogue", cataloguePdf: "Télécharger le PDF", cataloguePending: "PDF bientôt disponible",
    padsDescription: "Des matériaux de friction avancés pour un freinage puissant et régulier et une usure réduite.",
    discsDescription: "Des disques fabriqués avec précision pour une gestion optimale de la chaleur et une longue durée de vie.",
    partnerEyebrow: "DEVENEZ PARTENAIRE BRAVERO", partnerFirst: "Grandissons", partnerSecond: "ensemble",
    partnerLead: "Rejoignez le réseau mondial de distribution BRAVERO et découvrez de nouvelles opportunités grâce à des solutions de freinage premium fabriquées en Italie.",
    partnerButton: "Devenir partenaire",
  },
  it: {
    made: "PRODOTTO IN ITALIA", catalogueNav: "Cataloghi", catalogueEyebrow: "CATALOGHI 2026–2027",
    catalogueTitle: "Tutte le referenze. Due cataloghi.", catalogueLead: "Pastiglie e dischi freno con applicazioni suddivise per categoria di veicolo.",
    passengerRange: "AUTO · SUV · FURGONI", passengerTitle: "Autovetture e veicoli commerciali leggeri",
    commercialRange: "CAMION · AUTOBUS · RIMORCHI", commercialTitle: "Veicoli commerciali",
    catalogueBrowse: "Consulta il catalogo", cataloguePdf: "Scarica il PDF", cataloguePending: "PDF disponibile a breve",
    padsDescription: "Materiali d'attrito avanzati per una frenata potente e costante e una minore usura.",
    discsDescription: "Dischi realizzati con precisione per gestire il calore e durare a lungo.",
    partnerEyebrow: "DIVENTA PARTNER BRAVERO", partnerFirst: "Cresciamo", partnerSecond: "insieme",
    partnerLead: "Entra nella rete di distribuzione internazionale BRAVERO e scopri nuove opportunità con soluzioni frenanti di qualità prodotte in Italia.",
    partnerButton: "Diventa partner",
  },
  ar: {
    made: "صُنعت في إيطاليا", catalogueNav: "الكتالوجات", catalogueEyebrow: "كتالوجات ٢٠٢٦–٢٠٢٧",
    catalogueTitle: "كل القطع. كتالوجان.", catalogueLead: "فحمات وأقراص الفرامل وتوافقها مع المركبات، مرتبة حسب فئة المركبة.",
    passengerRange: "سيارات · دفع رباعي · شاحنات صغيرة", passengerTitle: "سيارات الركاب والمركبات التجارية الخفيفة",
    commercialRange: "شاحنات · حافلات · مقطورات", commercialTitle: "المركبات التجارية",
    catalogueBrowse: "عرض الكتالوج", cataloguePdf: "تنزيل PDF", cataloguePending: "ملف PDF قريباً",
    padsDescription: "مواد احتكاك متقدمة لفرملة قوية وثابتة وتآكل أقل.",
    discsDescription: "أقراص مصنّعة بدقة لإدارة الحرارة على نحو مثالي وعمر خدمة طويل.",
    partnerEyebrow: "شارك برافيرو", partnerFirst: "لننمو", partnerSecond: "معاً",
    partnerLead: "انضم إلى شبكة توزيع BRAVERO العالمية واكتشف فرصاً جديدة مع حلول فرملة إيطالية الصنع عالية الجودة.",
    partnerButton: "كن شريكاً لنا",
  },
} as const;

export const homeCopy = (lang: Lang) => copy[lang];
