import { AREAS, CONTACT } from "./site-config";

/** Yläpalkki. Etusivulla ankkurit ovat samalla sivulla, muilla sivuilla ne vievät etusivulle. */
export function SiteHeader({ onHome = false }: { onHome?: boolean }) {
  const base = onHome ? "" : "/";
  return (
    <header className="topbar">
      <div className="wrap topbar-inner">
        <a href={onHome ? "#" : "/"} className="brand">Piha<span>Paku</span></a>
        <nav aria-label="Päävalikko">
          <a href={`${base}#palvelut`}>Palvelut</a>
          <a href={`${base}#hinta`}>Hinnat</a>
          <a className="nav-phone" href={CONTACT.phoneHref} aria-label={`Soita ${CONTACT.phone}`}>
            <span className="phone-full">{CONTACT.phone}</span><span className="phone-short">Soita</span>
          </a>
          <a className="nav-quote" href={`${base}#tarjous`}>Pyydä tarjous</a>
        </nav>
      </div>
    </header>
  );
}

/** Kuntalinkit, esim. palvelualueosiossa ja alatunnisteessa. */
export function AreaLinks({ exclude }: { exclude?: string }) {
  return (
    <ul className="area-links">
      {AREAS.filter((a) => a.slug !== exclude).map((a) => (
        <li key={a.slug}><a href={`/alue/${a.slug}`}>{a.name}</a></li>
      ))}
    </ul>
  );
}

export function SiteFooter() {
  return (
    <footer>
      <div className="wrap footer-grid">
        <div className="footer-brand">
          <a href="/" className="brand">Piha<span>Paku</span></a>
          <p>Kotitalkkari- ja pihatyöt, lumityöt sekä tavaroiden poisvienti samalla käynnillä.</p>
        </div>
        <div>
          <h2 className="footer-title">Yhteystiedot</h2>
          <ul className="footer-list">
            <li><a href={CONTACT.phoneHref}>{CONTACT.phone}</a></li>
            <li><a className="nowrap" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
            <li><a href={CONTACT.whatsapp} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
          </ul>
        </div>
        <div>
          <h2 className="footer-title">Palvelualue</h2>
          <AreaLinks />
          <p className="footer-more"><a href="https://www.pakuvie.fi/">Kuljetukset ja muutot: Pakuvie</a></p>
        </div>
      </div>
      <div className="wrap footer-note">
        <span>© {new Date().getFullYear()} PihaPaku · <a href="/sopimusehdot">Sopimusehdot</a></span>
        <span>Hinnat sis. ALV 25,5&nbsp;%.</span>
      </div>
    </footer>
  );
}
