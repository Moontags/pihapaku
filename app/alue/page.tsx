import type { Metadata } from "next";
import { AreaLinks, SiteFooter, SiteHeader } from "../site-chrome";
import { CONTACT, SERVICE_AREA_TEXT } from "../site-config";

export const metadata: Metadata = {
  title: "Palvelualue – lumityöt ja pihatyöt Uudellamaalla, Kanta-Hämeessä ja Päijät-Hämeessä | PihaPaku",
  description: `PihaPaku tekee lumi-, piha- ja talkkarityöt sekä poisviennit: ${SERVICE_AREA_TEXT}.`,
  alternates: { canonical: "/alue" },
  openGraph: { url: "/alue", type: "website", locale: "fi_FI", siteName: "PihaPaku", images: ["/og.jpg"] },
};

export default function AreasPage() {
  return (
    <div className="site">
      <SiteHeader />
      <main>
        <section className="hero page-hero">
          <div className="wrap" style={{ paddingBlock: "clamp(32px, 6vw, 64px)" }}>
            <p className="breadcrumb"><a href="/">PihaPaku</a> › Palvelualue</p>
            <h1>Palvelualue</h1>
            <p className="intro">
              Teemme lumityöt, pihatyöt ja poisviennit Uudellamaalla, Kanta-Hämeessä ja Päijät-Hämeessä. Valitse paikkakuntasi, tai
              soita <a className="nowrap" href={CONTACT.phoneHref} style={{ color: "var(--accent)" }}>{CONTACT.phone}</a>,
              jos kohteesi on näiden ulkopuolella.
            </p>
          </div>
        </section>
        <div className="wrap content">
          <section className="panel">
            <h2>Paikkakunnat</h2>
            <AreaLinks />
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
