import FrontPage from "./front-page";
import { AREAS, CONTACT, HOURLY_RATES, SITE_URL } from "./site-config";

// Yritystiedot konekielellä (schema.org), jotta Google ymmärtää palvelun, alueen ja yhteystiedot.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "HomeAndConstructionBusiness",
  "@id": `${SITE_URL}/#yritys`,
  name: "PihaPaku",
  description: "Kotitalkkari-, piha- ja lumityöt sekä tavaroiden poisvienti.",
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/og.jpg`,
  telephone: CONTACT.phoneIntl,
  email: CONTACT.email,
  priceRange: "€€",
  currenciesAccepted: "EUR",
  areaServed: AREAS.map((a) => ({ "@type": "City", name: a.name })),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Palvelut",
    itemListElement: [
      { name: "Lumityöt ja hiekoitus" },
      { name: "Piha- ja talkkarityöt", price: HOURLY_RATES.yard },
      { name: "Kotiapu ja siivous", price: HOURLY_RATES.home },
      { name: "Puu- ja polttopuutyöt", price: HOURLY_RATES.wood },
      { name: "Tyhjennys ja poisvienti" },
    ].map(({ name, price }) => ({
      "@type": "Offer",
      itemOffered: { "@type": "Service", name },
      ...(price
        ? { priceSpecification: { "@type": "UnitPriceSpecification", price, priceCurrency: "EUR", unitText: "tunti", valueAddedTaxIncluded: true } }
        : {}),
    })),
  },
};

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <FrontPage />
    </>
  );
}
