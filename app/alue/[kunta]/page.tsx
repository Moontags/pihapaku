import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AreaLinks, SiteFooter, SiteHeader } from "../../site-chrome";
import { AREAS, CONTACT, HOURLY_RATES, SITE_URL, areaBySlug, householdDeductionRules } from "../../site-config";

export const dynamicParams = false;

export function generateStaticParams() {
  return AREAS.map((a) => ({ kunta: a.slug }));
}

type Props = { params: Promise<{ kunta: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const area = areaBySlug((await params).kunta);
  if (!area) return {};
  const title = `Lumityöt ja pihatyöt ${area.name} | PihaPaku`;
  const description = `Käsilumityöt, hiekoitus, ruohonleikkuu, haravointi, polttopuutyöt ja tavaroiden poisvienti ${area.inForm}. Kotitalousvähennys työn osuudesta. Pyydä tarjous: 050 354 7763.`;
  return {
    title,
    description,
    alternates: { canonical: `/alue/${area.slug}` },
    openGraph: { title, description, url: `/alue/${area.slug}`, type: "website", locale: "fi_FI", siteName: "PihaPaku", images: ["/og.jpg"] },
  };
}

const euro = (n: number) => `${n}\u00a0€/h`;

export default async function AreaPage({ params }: Props) {
  const area = areaBySlug((await params).kunta);
  if (!area) notFound();
  const deduction = householdDeductionRules();
  const places = area.places?.length
    ? ` Palvelualueeseen ${area.places.length > 1 ? "kuuluvat" : "kuuluu"} myös esimerkiksi ${area.places.slice(0, -1).join(", ")}${area.places.length > 1 ? " ja " : ""}${area.places.at(-1)}.`
    : "";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: `Lumityöt ja pihatyöt ${area.name}`,
    serviceType: "Kotitalkkari-, piha- ja lumityöt",
    url: `${SITE_URL}/alue/${area.slug}`,
    areaServed: { "@type": "City", name: area.name },
    provider: { "@id": `${SITE_URL}/#yritys` },
  };

  return (
    <div className="site">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />
      <main>
        <section className="hero page-hero">
          <div className="wrap" style={{ paddingBlock: "clamp(32px, 6vw, 64px)" }}>
            <p className="breadcrumb"><a href="/">PihaPaku</a> › <a href="/alue">Palvelualue</a> › {area.name}</p>
            <h1>Lumityöt ja pihatyöt {area.inForm}</h1>
            <p className="intro">
              PihaPaku hoitaa käsilumityöt, hiekoitukset ja pihan kausityöt {area.inForm}. Samalla käynnillä paku vie
              tarvittaessa risut, roskat ja ylimääräiset tavarat kierrätykseen.
            </p>
            <div className="actions">
              <a className="button primary" href="/#hinta">Laske hinta</a>
              <a className="button secondary" href="/#tarjous">Pyydä tarjous</a>
            </div>
            <p className="hero-phone">Soita <a href={CONTACT.phoneHref}>{CONTACT.phone}</a></p>
          </div>
        </section>

        <div className="wrap content">
          <div className="content-grid">
            <section className="panel">
              <h2>Talvella {area.inForm}</h2>
              <ul>
                <li>Käsilumityöt pihoille, portaille ja kulkuväylille</li>
                <li>Hiekoitus ja liukkaudentorjunta</li>
                <li>Polttopuiden pilkkominen ja pinoaminen</li>
                <li>Varastojen tyhjennys ja kierrätysvienti</li>
              </ul>
            </section>
            <section className="panel">
              <h2>Keväästä syksyyn {area.inForm}</h2>
              <ul>
                <li>Ruohonleikkuu kertakäyntinä tai sovituin välein</li>
                <li>Haravointi ja pihan kevät- ja syyssiivous</li>
                <li>Pienten puiden kaato ja pilkkominen polttopuiksi</li>
                <li>Risujen ja puutarhajätteen poisvienti</li>
              </ul>
            </section>
          </div>

          <section className="panel">
            <h2>Hinnat ja kotitalousvähennys</h2>
            <p>
              Piha- ja talkkarityöt {euro(HOURLY_RATES.yard)}, kotiapu ja siivous {euro(HOURLY_RATES.home)} sekä puu- ja
              polttopuutyöt {euro(HOURLY_RATES.wood)}. Hinnat sisältävät ALV:n 25,5&nbsp;%. Lumityöt ja tyhjennykset
              hinnoitellaan tarjouksella. Ajomatkan mukainen matkalisä näkyy <a href="/#hinta">hintalaskurissa</a>.
            </p>
            <p>
              Työn osuudesta saat kotitalousvähennystä {Math.round(deduction.rate * 100)}&nbsp;% (enintään{" "}
              {deduction.max.toLocaleString("fi-FI")}&nbsp;€ henkilöä kohden vuodessa, omavastuu {deduction.selfShare}&nbsp;€).
              Kuljetus ja jätteiden poisvienti eivät ole vähennyskelpoisia.
            </p>
            <p>
              Tulen {area.inForm} sovittuna aikana, ja kiireelliset lumityöt hoidan mahdollisimman nopeasti.{places}
            </p>
            <div className="cta-row">
              <a className="button primary" href={CONTACT.phoneHref}>Soita {CONTACT.phone}</a>
              <a className="button whatsapp" href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              <a className="button secondary" href="/#tarjous">Tarjouspyyntö</a>
            </div>
          </section>

          <section className="panel">
            <h2>Palvelemme myös lähikunnissa</h2>
            <AreaLinks exclude={area.slug} />
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
