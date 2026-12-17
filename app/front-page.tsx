"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CONTACT, SERVICE_AREA_TEXT, householdDeductionRules, seasonForDate } from "./site-config";

const seasons = {
  winter: {
    label: "Talvi",
    icon: "❄",
    image: "/piha-winter.webp",
    subtitle: "Lumityöt, hiekoitus ja pihan talviapu. Tarvittaessa paku vie tavarat kierrätykseen samalla käynnillä.",
    alt: "Kuvitettu luminen piha, jossa talkkari puhdistaa kulkuväylää ja paku odottaa talon vieressä.",
    heading: "Talven palvelut",
    cards: [
      ["❄", "Lumityöt", "Käsilumityöt ja hiekoitus pihoille, portaille ja kulkuväylille.", "snow"],
      ["♨", "Polttopuutyöt", "Apua polttopuiden pilkkomiseen ja pinoamiseen.", "wood"],
      ["↗", "Tyhjennys ja poisvienti", "Varastojen ja asuntojen tyhjennykset sekä tavaroiden kierrätysvienti.", "clear"],
    ],
  },
  summer: {
    label: "Kesä",
    icon: "✿",
    image: "/piha-spring.webp",
    subtitle: "Ruohonleikkuu, haravointi ja pihan siistiminen keväästä syksyyn. Keräämme ja viemme risut tarvittaessa samalla käynnillä.",
    alt: "Kuvitettu kesäpiha, jossa talkkari leikkaa nurmikkoa punaisen talon ja pakettiauton vieressä.",
    heading: "Kesän palvelut",
    cards: [
      ["✿", "Ruohonleikkuu", "Nurmen leikkuu kertakäyntinä tai sovituin välein.", "yard"],
      ["❧", "Haravointi ja pihan siistiminen", "Lehdet, neulaset ja pihalle jääneet oksat kasaan.", "yard"],
      ["↗", "Risujen poisvienti", "Pihatyöt ja risujen kuljetus samalla käynnillä.", "clear"],
    ],
  },
} as const;

const services = {
  yard: { name: "Piha- ja talkkarityöt", rate: 49, deductible: true },
  home: { name: "Kotiapu ja siivous", rate: 45, deductible: true },
  wood: { name: "Puu- ja polttopuutyöt", rate: 59, deductible: true },
  snow: { name: "Lumityöt", rate: null, deductible: true },
  clear: { name: "Tyhjennys ja poisvienti", rate: null, deductible: false },
} as const;

type Service = keyof typeof services;
type Season = keyof typeof seasons;
type SendState = { status: "idle" | "sending" | "sent" | "fallback" | "error"; message?: string };

const travelBands = [
  { label: "Enintään 15 km", fee: 0, minimum: 2 },
  { label: "Yli 15–30 km", fee: 19, minimum: 2 },
  { label: "Yli 30–50 km", fee: 35, minimum: 3 },
  { label: "Yli 50–80 km", fee: 55, minimum: 4 },
  { label: "Yli 80 km", fee: null, minimum: 2 },
];

const euros = new Intl.NumberFormat("fi-FI", { style: "currency", currency: "EUR", maximumFractionDigits: 2 });
const wholeEuros = new Intl.NumberFormat("fi-FI", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });

export default function FrontPage() {
  const [season, setSeason] = useState<Season>("winter");
  const [service, setService] = useState<Service>("snow");
  const [bandIndex, setBandIndex] = useState(0);
  const [hoursText, setHoursText] = useState("2");
  const [extras, setExtras] = useState(false);
  const [send, setSend] = useState<SendState>({ status: "idle" });

  // Vuodenaika valitaan automaattisesti kävijän päivämäärän mukaan.
  useEffect(() => {
    const auto = seasonForDate();
    setSeason(auto);
    setService(auto === "winter" ? "snow" : "yard");
  }, []);

  const theme = seasons[season];
  const band = travelBands[bandIndex];
  const typedHours = Number(hoursText.replace(",", "."));
  const bookedHours = Math.min(100, Math.max(Number.isFinite(typedHours) ? typedHours : 0, band.minimum));
  const rate = services[service].rate;
  const work = rate === null ? null : rate * bookedHours;
  const estimate = work === null || band.fee === null ? null : work + band.fee;
  const deduction = householdDeductionRules();
  const deductionAmount = work !== null && services[service].deductible ? Math.min(deduction.max, work * deduction.rate) : 0;

  function pickSeason(key: Season) {
    setSeason(key);
    setService(key === "winter" ? "snow" : "yard");
  }

  function mailtoHref(fields: FormData) {
    const body = [
      "Hei, pyydän tarjousta PihaPakulta.",
      "",
      `Palvelu: ${services[service].name}`,
      `Postinumero: ${fields.get("postinumero")}`,
      fields.get("osoite") ? `Osoite: ${fields.get("osoite")}` : "",
      fields.get("ajankohta") ? `Toivottu ajankohta: ${fields.get("ajankohta")}` : "",
      `Työn kuvaus: ${fields.get("kuvaus")}`,
      extras ? "Tarvitsen myös poisviennin tai toisen tekijän." : "",
      "",
      `Nimi: ${fields.get("nimi")}`,
      `Puhelin: ${fields.get("puhelin")}`,
    ].filter((line) => line !== "").join("\n");
    return `mailto:${CONTACT.email}?subject=${encodeURIComponent("PihaPaku – tarjouspyyntö")}&body=${encodeURIComponent(body)}`;
  }

  async function submitQuote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    setSend({ status: "sending" });
    try {
      const response = await fetch("/api/tarjous", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          palvelu: service,
          nimi: fields.get("nimi"),
          puhelin: fields.get("puhelin"),
          sahkoposti: fields.get("sahkoposti"),
          postinumero: fields.get("postinumero"),
          osoite: fields.get("osoite"),
          ajankohta: fields.get("ajankohta"),
          kuvaus: fields.get("kuvaus"),
          lisapalvelu: extras,
          arvio: estimate === null ? null : { tunnit: bookedHours, matka: band.label, hinta: estimate },
          website: fields.get("website"),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (response.ok) {
        form.reset();
        setSend({ status: "sent" });
      } else if (response.status === 503) {
        setSend({ status: "fallback" });
        window.location.href = mailtoHref(fields);
      } else {
        setSend({ status: "error", message: result.error ?? "Lähetys epäonnistui." });
      }
    } catch {
      setSend({ status: "fallback" });
      window.location.href = mailtoHref(fields);
    }
  }

  return (
    <div className="site" data-season={season}>
      <header className="topbar">
        <div className="wrap topbar-inner">
          <a href="#" className="brand">Piha<span>Paku</span></a>
          <nav aria-label="Päävalikko">
            <a href="#palvelut">Palvelut</a>
            <a href="#hinta">Hinnat</a>
            <a className="nav-phone" href={CONTACT.phoneHref} aria-label={`Soita ${CONTACT.phone}`}><span aria-hidden="true">☎</span> <span className="phone-full">{CONTACT.phone}</span><span className="phone-short">Soita</span></a>
            <a className="nav-quote" href="#tarjous">Pyydä tarjous</a>
          </nav>
        </div>
      </header>
      <main>
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <div className="season-picker" role="group" aria-label="Vuodenaika">
                {(Object.keys(seasons) as Season[]).map((key) => (
                  <button key={key} type="button" aria-pressed={season === key} onClick={() => pickSeason(key)}>
                    <span aria-hidden="true">{seasons[key].icon}</span> {seasons[key].label}
                  </button>
                ))}
              </div>
              <h1>Kotitalkkari ja<br className="desktop-break" /> pihatyöt</h1>
              <p className="intro">{theme.subtitle}</p>
              <div className="actions">
                <a className="button primary" href="#hinta">Laske hinta <span aria-hidden="true">↗</span></a>
                <a className="button secondary" href="#tarjous">Pyydä tarjous</a>
              </div>
              <p className="hero-phone">
                {season === "winter" ? "Kiire lumitöiden kanssa?" : "Kysy vapaita aikoja:"} Soita <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>
              </p>
            </div>
            <div className="hero-art" key={season}>
              <img src={theme.image} alt={theme.alt} width={1440} height={960} fetchPriority="high" />
            </div>
          </div>
        </section>

        <section className="wrap service-section" id="palvelut">
          <h2>{theme.heading}</h2>
          <div className="service-grid">
            {theme.cards.map(([icon, title, description, key]) => (
              <article className="service-card" key={title}>
                <span className="service-icon" aria-hidden="true">{icon}</span>
                <h3>{title}</h3>
                <p>{description}</p>
                <a href={services[key].rate === null ? "#tarjous" : "#hinta"} onClick={() => setService(key)}>
                  {services[key].rate === null ? "Pyydä tarjous" : "Laske hinta"} →
                </a>
              </article>
            ))}
          </div>
          <p className="area" id="alue"><strong>Palvelualue:</strong> {SERVICE_AREA_TEXT}.</p>
        </section>

        <section className="wrap tools" aria-label="Hinnat ja tarjouspyyntö">
          <div className="panel" id="hinta">
            <h2>Laske hinta</h2>
            <p className="muted">Näet arvion työstä ja matkalisästä. Hinnat sisältävät ALV:n 25,5&nbsp;%.</p>
            <label>Palvelu
              <select value={service} onChange={(event) => setService(event.target.value as Service)}>
                {(Object.keys(services) as Service[]).map((key) => <option key={key} value={key}>{services[key].name}</option>)}
              </select>
            </label>
            <label>Ajomatka lähtöpaikastamme
              <select value={bandIndex} onChange={(event) => setBandIndex(Number(event.target.value))}>
                {travelBands.map(({ label }, index) => <option key={label} value={index}>{label}</option>)}
              </select>
            </label>
            {estimate !== null && (
              <label>Työaika (h), vähintään {band.minimum} h
                <input type="number" min={band.minimum} step="0.5" max="100" inputMode="decimal" value={hoursText}
                  onChange={(event) => setHoursText(event.target.value)}
                  onBlur={() => setHoursText(String(bookedHours))} />
              </label>
            )}
            <label className="check"><input type="checkbox" checked={extras} onChange={(event) => setExtras(event.target.checked)} /> Tarvitsen myös poisviennin tai toisen tekijän</label>
            <div className="estimate" aria-live="polite">
              {estimate === null ? <>
                <strong>Hinta tarjouksen mukaan</strong>
                {services[service].deductible && <small>Työn osuus on kotitalousvähennyskelpoinen.</small>}
              </> : <>
                <span>{extras ? "Työ ja matka ilman lisäpalveluita" : "Hinta-arvio"}</span>
                <strong>{euros.format(estimate)}</strong>
                <small>Työ {euros.format(work ?? 0)} · Matkalisä {euros.format(band.fee ?? 0)}</small>
                {deductionAmount > 0 && <div className="deduction">
                  <span>Kotitalousvähennys enintään <b>−{euros.format(deductionAmount)}</b></span>
                  <span>Hinta vähennyksen jälkeen n. <b>{euros.format(estimate - deductionAmount)}</b></span>
                </div>}
              </>}
            </div>
            <p className="fineprint">
              {services[service].deductible
                ? `Kotitalousvähennys ${deduction.year}: ${Math.round(deduction.rate * 100)}\u00a0% työn osuudesta, enintään ${wholeEuros.format(deduction.max)} henkilöä kohden vuodessa. Omavastuu ${wholeEuros.format(deduction.selfShare)} vähennetään kerran vuodessa. Matkalisä ei ole vähennyskelpoinen. `
                : "Kuljetus ja jätteiden poisvienti eivät ole kotitalousvähennyskelpoisia. "}
              <a href="https://www.vero.fi/henkiloasiakkaat/vahennykset/kotitalousvahennys/kotitalousvahennyslaskuri/" target="_blank" rel="noopener noreferrer">Verohallinnon laskuri ↗</a>
            </p>
          </div>
          <div className="panel" id="tarjous">
            <h2>Pyydä tarjous</h2>
            <p className="muted">
              Kerro mitä tarvitset, niin palaamme asiaan pian. Voit myös soittaa <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>,
              lähettää sähköpostia <a className="nowrap" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a> tai <a href={CONTACT.messenger} target="_blank" rel="noopener noreferrer">viestin Messengerissä</a>.
            </p>
            {send.status === "sent" ? (
              <div className="sent" role="status">
                <strong>Kiitos, tarjouspyyntö on lähetetty!</strong>
                <p>Otamme yhteyttä mahdollisimman pian. Kiireellisissä asioissa soita <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>.</p>
                <button type="button" className="button secondary" onClick={() => setSend({ status: "idle" })}>Lähetä uusi pyyntö</button>
              </div>
            ) : (
              <form onSubmit={submitQuote}>
                <label>Palvelu
                  <select value={service} onChange={(event) => setService(event.target.value as Service)}>
                    {(Object.keys(services) as Service[]).map((key) => <option key={key} value={key}>{services[key].name}</option>)}
                  </select>
                </label>
                <label>Nimi<input name="nimi" autoComplete="name" maxLength={120} required /></label>
                <div className="field-row">
                  <label>Puhelin<input name="puhelin" type="tel" autoComplete="tel" maxLength={30} pattern="[+0-9][0-9 \-]{5,25}" title="Anna puhelinnumero" required /></label>
                  <label><span>Sähköposti <span className="optional">(valinnainen)</span></span><input name="sahkoposti" type="email" autoComplete="email" maxLength={160} /></label>
                </div>
                <div className="field-row">
                  <label>Kohteen postinumero<input name="postinumero" autoComplete="postal-code" inputMode="numeric" pattern="[0-9]{5}" title="Anna viisinumeroinen postinumero" required /></label>
                  <label><span>Toivottu ajankohta <span className="optional">(valinnainen)</span></span><input name="ajankohta" maxLength={120} placeholder="esim. ensi viikolla" /></label>
                </div>
                <label><span>Kohteen osoite <span className="optional">(valinnainen)</span></span><input name="osoite" autoComplete="street-address" maxLength={200} /></label>
                <label>Työn kuvaus<textarea name="kuvaus" rows={4} maxLength={2000} required /></label>
                <label className="hp" aria-hidden="true">Jätä tyhjäksi<input name="website" tabIndex={-1} autoComplete="off" /></label>
                <p className="fineprint">Tietoja käytetään vain tarjouksen tekemiseen ja yhteydenottoon.</p>
                {send.status === "error" && <p className="form-error" role="alert">{send.message} Voit myös soittaa {CONTACT.phone}.</p>}
                {send.status === "fallback" && <p className="form-error" role="status">Lähetys ei onnistunut suoraan, joten avasimme sähköpostiluonnoksen. Voit myös soittaa {CONTACT.phone}.</p>}
                <button className="button primary" type="submit" disabled={send.status === "sending"}>
                  {send.status === "sending" ? "Lähetetään…" : "Lähetä tarjouspyyntö"}
                </button>
              </form>
            )}
          </div>
        </section>
      </main>
      <footer>
        <div className="wrap footer-grid">
          <div className="footer-brand">
            <span className="brand">Piha<span>Paku</span></span>
            <p>Kotitalkkari- ja pihatyöt, lumityöt sekä tavaroiden poisvienti samalla käynnillä.</p>
          </div>
          <div>
            <h2 className="footer-title">Yhteystiedot</h2>
            <ul className="footer-list">
              <li><a href={CONTACT.phoneHref}>{CONTACT.phone}</a></li>
              <li><a className="nowrap" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a></li>
              <li><a href={CONTACT.messenger} target="_blank" rel="noopener noreferrer">Messenger ↗</a></li>
            </ul>
          </div>
          <div>
            <h2 className="footer-title">Palvelualue</h2>
            <p>{SERVICE_AREA_TEXT.charAt(0).toUpperCase() + SERVICE_AREA_TEXT.slice(1)}.</p>
            <p><a href="https://www.pakuvie.fi/">Kuljetukset ja muutot · Pakuvie ↗</a></p>
          </div>
        </div>
        <div className="wrap footer-note">
          <span>© {new Date().getFullYear()} PihaPaku</span>
          <span>Hinnat sis. ALV 25,5&nbsp;%.</span>
        </div>
      </footer>
    </div>
  );
}
