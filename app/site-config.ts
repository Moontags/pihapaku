// Yhteiset yhteystiedot (samat kuin pakuvie.fi:ssä).
export const SITE_URL = "https://pihapaku.pakuvie.fi";

export const CONTACT = {
  email: "kuljetus@pakuvie.fi",
  phone: "050\u00a0354\u00a07763", // sitovat välilyönnit: numero ei katkea rivinvaihdossa
  phoneHref: "tel:+358503547763",
  phoneIntl: "+358503547763",
  whatsapp: `https://wa.me/358503547763?text=${encodeURIComponent("Hei, kysyisin PihaPakun palveluista.")}`,
} as const;

export type Area = {
  slug: string;
  name: string;
  /** Missä? -muoto, esim. "Hyvinkäällä" */
  inForm: string;
  /** Tunnettuja taajamia tai alueita, näytetään kuntasivulla */
  places?: string[];
};

// Palvelualue lähimmästä kauimpaan. Jokaisesta kunnasta tehdään oma sivu /alue/<slug>.
export const AREAS: Area[] = [
  { slug: "riihimaki", name: "Riihimäki", inForm: "Riihimäellä" },
  { slug: "hausjarvi", name: "Hausjärvi", inForm: "Hausjärvellä", places: ["Oitti", "Ryttylä", "Monni"] },
  { slug: "hyvinkaa", name: "Hyvinkää", inForm: "Hyvinkäällä", places: ["Kytäjä", "Ridasjärvi"] },
  { slug: "loppi", name: "Loppi", inForm: "Lopella", places: ["Läyliäinen", "Launonen"] },
  { slug: "karkola", name: "Kärkölä", inForm: "Kärkölässä", places: ["Järvelä"] },
  { slug: "janakkala", name: "Janakkala", inForm: "Janakkalassa", places: ["Turenki", "Tervakoski"] },
  { slug: "hameenlinna", name: "Hämeenlinna", inForm: "Hämeenlinnassa", places: ["Hauho", "Kalvola", "Tuulos"] },
  { slug: "hattula", name: "Hattula", inForm: "Hattulassa", places: ["Parola"] },
  { slug: "lammi", name: "Lammi", inForm: "Lammilla" },
  { slug: "hollola", name: "Hollola", inForm: "Hollolassa", places: ["Salpakangas", "Hämeenkoski"] },
  { slug: "lahti", name: "Lahti", inForm: "Lahdessa", places: ["Nastola"] },
  { slug: "orimattila", name: "Orimattila", inForm: "Orimattilassa", places: ["Artjärvi"] },
  { slug: "nurmijarvi", name: "Nurmijärvi", inForm: "Nurmijärvellä", places: ["Klaukkala", "Rajamäki", "Röykkä"] },
  { slug: "jarvenpaa", name: "Järvenpää", inForm: "Järvenpäässä" },
  { slug: "tuusula", name: "Tuusula", inForm: "Tuusulassa", places: ["Hyrylä", "Jokela", "Kellokoski"] },
  { slug: "kerava", name: "Kerava", inForm: "Keravalla" },
  { slug: "mantsala", name: "Mäntsälä", inForm: "Mäntsälässä", places: ["Sälinkää", "Hirvihaara"] },
  { slug: "pornainen", name: "Pornainen", inForm: "Pornaisissa" },
  { slug: "vihti", name: "Vihti", inForm: "Vihdissä", places: ["Nummela"] },
  { slug: "vantaa", name: "Vantaa", inForm: "Vantaalla", places: ["Tikkurila", "Myyrmäki", "Korso"] },
  { slug: "sipoo", name: "Sipoo", inForm: "Sipoossa", places: ["Nikkilä", "Söderkulla"] },
  { slug: "helsinki", name: "Helsinki", inForm: "Helsingissä" },
  { slug: "espoo", name: "Espoo", inForm: "Espoossa", places: ["Leppävaara", "Tapiola", "Espoon keskus"] },
  { slug: "kauniainen", name: "Kauniainen", inForm: "Kauniaisissa" },
];

export function areaBySlug(slug: string) {
  return AREAS.find((a) => a.slug === slug);
}

export const SERVICE_AREA_TEXT = `${AREAS.slice(0, -1).map((a) => a.name).join(", ")} ja ${AREAS.at(-1)!.name}`;

// Tuntihinnat (sis. ALV 25,5 %). Käytetään laskurissa ja kuntasivuilla.
export const HOURLY_RATES = { yard: 49, home: 45, wood: 59 } as const;

// Kotitalousvähennys yritykseltä ostetusta työstä. Korotetut määrät koskevat vuosia 2026–2027.
// Tarkista luvut vero.fi:stä vuodenvaihteessa ja lisää tänne uusi vuosi.
const HOUSEHOLD_DEDUCTION_BY_YEAR: Record<number, { rate: number; max: number; selfShare: number }> = {
  2026: { rate: 0.4, max: 2100, selfShare: 150 },
  2027: { rate: 0.4, max: 2100, selfShare: 150 },
};

export function householdDeductionRules(year = new Date().getFullYear()) {
  const known = Object.keys(HOUSEHOLD_DEDUCTION_BY_YEAR).map(Number).sort((a, b) => a - b);
  const useYear = known.filter((y) => y <= year).at(-1) ?? known[0];
  return { year: useYear, ...HOUSEHOLD_DEDUCTION_BY_YEAR[useYear] };
}

// Talvi marraskuusta maaliskuuhun, muulloin kesä.
export function seasonForDate(date = new Date()): "winter" | "summer" {
  const month = date.getMonth() + 1;
  return month >= 11 || month <= 3 ? "winter" : "summer";
}
