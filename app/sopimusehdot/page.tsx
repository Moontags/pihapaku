import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "../site-chrome";
import { CONTACT, HOURLY_RATES } from "../site-config";

export const metadata: Metadata = {
  title: "Sopimusehdot | PihaPaku",
  description: "PihaPakun lumi-, piha- ja talkkaritöiden sekä poisvientien sopimusehdot kuluttaja-asiakkaille.",
  alternates: { canonical: "/sopimusehdot" },
};

// Päivitä päivämäärä aina, kun ehtoja muutetaan.
const UPDATED = "18.12.2026";

export default function TermsPage() {
  return (
    <div className="site">
      <SiteHeader />
      <main>
        <section className="hero page-hero">
          <div className="wrap" style={{ paddingBlock: "clamp(28px, 5vw, 52px)" }}>
            <p className="breadcrumb"><a href="/">PihaPaku</a> › Sopimusehdot</p>
            <h1>Sopimusehdot</h1>
            <p className="intro">Voimassa {UPDATED} alkaen tehtäviin tilauksiin.</p>
          </div>
        </section>

        <div className="wrap content terms">
          <section className="panel">
            <h2>1. Palveluntarjoaja ja soveltaminen</h2>
            <p>
              Palvelun tarjoaa Mediasata (Y-tunnus 3163260-9), Riihimäki, markkinointinimellä PihaPaku. Yhteystiedot:{" "}
              <a href={CONTACT.phoneHref}>{CONTACT.phone}</a>,{" "}
              <a className="nowrap" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
            </p>
            <p>
              Näitä ehtoja sovelletaan lumi-, piha- ja talkkaritöihin, kotiapuun ja siivoukseen, polttopuutöihin sekä
              tyhjennyksiin ja poisvienteihin. Kuluttaja-asiakkaisiin sovelletaan lisäksi kuluttajansuojalakia. Ehdot eivät
              rajoita kuluttajan lakisääteisiä oikeuksia.
            </p>
          </section>

          <section className="panel">
            <h2>2. Tilaus ja sopimuksen syntyminen</h2>
            <p>
              Sopimus syntyy, kun työstä, ajankohdasta ja hinnoitteluperusteesta on sovittu puhelimessa, sähköpostitse,
              viestillä tai tarjouspyyntölomakkeen kautta. Vahvistamme sovitun työn kirjallisesti, esimerkiksi tekstiviestillä
              tai sähköpostilla.
            </p>
          </section>

          <section className="panel">
            <h2>3. Hinnat</h2>
            <ul>
              <li>
                Hinnat sisältävät arvonlisäveron 25,5&nbsp;%. Tuntihinnat: piha- ja talkkarityöt {HOURLY_RATES.yard}&nbsp;€/h,
                kotiapu ja siivous {HOURLY_RATES.home}&nbsp;€/h sekä puu- ja polttopuutyöt {HOURLY_RATES.wood}&nbsp;€/h.
              </li>
              <li>Lumityöt, tyhjennykset ja poisviennit hinnoitellaan tarjouksen tai erikseen sovitun tuntihinnan mukaan.</li>
              <li>
                Vähimmäisveloitus ja matkalisä määräytyvät ajomatkan mukaan sivuston hintalaskurin porrastuksella. Yli 80
                km:n kohteista sovitaan erikseen.
              </li>
              <li>
                Hintaan sisältyvät työvälineet: moottorisahat, raivaussahat, haravat ja lumikolat. Hiekoitushiekka,
                jätemaksut ja muut tarvikkeet laskutetaan erikseen todellisten kulujen mukaan.
              </li>
              <li>
                Sivuston hintalaskuri antaa suuntaa-antavan arvion. Jos annamme kohteesta erillisen hinta-arvion, lopullinen
                hinta voi ylittää sen enintään 15&nbsp;%, ellei suuremmasta ylityksestä ole sovittu.
              </li>
              <li>Teemme lisätöitä vain asiakkaan kanssa sovittaessa.</li>
            </ul>
          </section>

          <section className="panel">
            <h2>4. Asiakkaan tehtävät</h2>
            <ul>
              <li>Asiakas huolehtii, että työkohteeseen pääsee sovittuna aikana.</li>
              <li>
                Asiakas kertoo etukäteen lumen alle jäävistä esteistä, kuten reunakivistä, kasteluletkuista, valaisimista,
                istutuksista ja kaivonkansista, ja merkitsee ne tarvittaessa. Emme vastaa vahingosta, joka johtuu esteestä,
                josta ei ole kerrottu ja jota ei voinut huolellisesti työskennellen havaita.
              </li>
              <li>Poisvietävät tavarat ja jätteet asiakas osoittaa itse. Viemme vain sovitut tavarat.</li>
            </ul>
          </section>

          <section className="panel">
            <h2>5. Ajankohta ja sää</h2>
            <p>
              Teemme työn sovittuna aikana. Lumityöt riippuvat lumitilanteesta, joten kovan lumisateen aikana ajankohta voi
              siirtyä. Ilmoitamme muutoksesta asiakkaalle mahdollisimman pian. Jos työ viivästyy meistä johtuvasta syystä,
              asiakkaalla on kuluttajansuojalain mukaiset oikeudet.
            </p>
          </section>

          <section className="panel">
            <h2>6. Peruutukset</h2>
            <p>
              Kun sopimus tehdään puhelimessa, sähköpostitse tai verkossa, kuluttajalla on oikeus peruuttaa se 14 päivän
              kuluessa sopimuksen tekemisestä ilmoittamalla siitä meille yksiselitteisesti, esimerkiksi sähköpostilla
              osoitteeseen <a className="nowrap" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
            </p>
            <p>
              Jos asiakas pyytää työn aloittamista ennen peruuttamisajan päättymistä ja peruuttaa sopimuksen sen jälkeen, hän
              maksaa kohtuullisen korvauksen siihen mennessä tehdystä työstä. Peruuttamisoikeutta ei ole, kun työ on asiakkaan
              pyynnöstä tehty kokonaan ennen peruuttamisajan päättymistä.
            </p>
            <p>
              Sovitun käynnin voi muuten perua maksutta viimeistään edellisenä päivänä. Jos käynti perutaan vasta, kun olemme
              jo matkalla tai paikalla, voimme laskuttaa matkalisän.
            </p>
          </section>

          <section className="panel">
            <h2>7. Maksaminen ja kotitalousvähennys</h2>
            <ul>
              <li>Laskutamme työn jälkeen. Maksuaika on 14 päivää, ellei muuta sovita.</li>
              <li>Viivästyneestä maksusta peritään korkolain mukainen viivästyskorko ja perintälain mukaiset kulut.</li>
              <li>
                Laskussa työn osuus on eritelty, jotta asiakas voi hakea kotitalousvähennystä. Matkalisä, tarvikkeet,
                kuljetus ja jätemaksut eivät ole vähennyskelpoisia. Vähennyksen myöntää Verohallinto.
              </li>
            </ul>
          </section>

          <section className="panel">
            <h2>8. Virheet ja vahingot</h2>
            <p>
              Jos työssä on virhe, ilmoita siitä meille kohtuullisessa ajassa sen havaitsemisesta, mieluiten saman tien,
              niin korjaamme asian. Vastaamme työssä huolimattomuudella aiheuttamistamme vahingoista.
            </p>
          </section>

          <section className="panel">
            <h2>9. Erimielisyydet</h2>
            <p>
              Pyrimme sopimaan erimielisyydet ensin suoraan asiakkaan kanssa. Kuluttaja-asiakas voi pyytää apua
              kuluttajaneuvonnasta ja viedä asian kuluttajariitalautakunnan käsiteltäväksi.
            </p>
          </section>

          <section className="panel">
            <h2>10. Henkilötiedot</h2>
            <p>
              Käytämme tarjouspyynnössä annettuja tietoja (nimi, yhteystiedot, kohteen tiedot) vain tarjouksen tekemiseen,
              työn sopimiseen ja laskutukseen. Tietoja ei luovuteta ulkopuolisille markkinointiin. Voit pyytää omien
              tietojesi tarkastamista tai poistamista osoitteesta{" "}
              <a className="nowrap" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
