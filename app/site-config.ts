// Yhteiset yhteystiedot ja palvelualue (samat kuin pakuvie.fi:ssä).
export const CONTACT = {
  email: "kuljetus@pakuvie.fi",
  phone: "050\u00a0354\u00a07763", // sitovat välilyönnit: numero ei katkea rivinvaihdossa
  phoneHref: "tel:+358503547763",
  messenger: "https://m.me/1387347754452590",
} as const;

export const SERVICE_AREA = {
  capitalRegion: ["Helsinki", "Espoo", "Vantaa"],
  other: ["Riihimäki", "Hyvinkää", "Järvenpää", "Tuusula", "Hämeenlinna"],
} as const;

export const SERVICE_AREA_TEXT = `pääkaupunkiseutu (${SERVICE_AREA.capitalRegion.join(", ")}) sekä ${SERVICE_AREA.other
  .slice(0, -1)
  .join(", ")} ja ${SERVICE_AREA.other.at(-1)}`;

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
