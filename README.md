# PihaPaku

Responsiivinen Next.js 16 -sivusto: talvi- ja kesänäkymä (valitaan automaattisesti kuukauden mukaan), hintalaskuri kotitalousvähennyksellä ja tarjouspyyntölomake, joka tallentaa pyynnön Supabaseen ja lähettää sen sähköpostilla osoitteeseen kuljetus@pakuvie.fi.

Yhteystiedot ja palvelualue ovat tiedostossa `app/site-config.ts` (samat kuin pakuvie.fi:ssä). Sieltä löytyvät myös kotitalousvähennyksen vuosikohtaiset luvut. Tarkista ne vero.fi:stä vuodenvaihteessa.

## Paikallinen käyttö

```sh
npm ci
cp .env.example .env.local   # täytä avaimet
npm run dev                  # http://localhost:3001/
npm run build                # tuotantoversion tarkistus
```

Ilman avaimia lomake toimii varatilassa: palvelin vastaa 503 ja selain avaa sähköpostiluonnoksen.

## Tarjouspyynnöt (Supabase + Resend)

1. **Supabase**: aja `supabase/migrations/001_pihapaku_quotes.sql` SQL Editorissa. Taulu `pihapaku_quotes` on suojattu RLS:llä, joten vain palvelin (service role) pääsee siihen. Pyynnöt näkyvät Table Editorissa, ja niiden tilan voi päivittää status-sarakkeeseen.
2. **Resend**: vahvista lähettäjän domain (esim. pakuvie.fi) ja luo API-avain.
3. Lisää ympäristömuuttujat (`.env.example`) Verceliin: Project → Settings → Environment Variables.

Pyyntö menee perille, jos joko tallennus tai sähköposti onnistuu. Sähköpostin Reply-To on asiakkaan osoite. Asiakas saa vahvistusviestin, jos hän antoi sähköpostinsa (sen voi kytkeä pois: `QUOTE_CONFIRMATION=off`).

## Julkaisu Verceliin

Luo Verceliin oma PihaPaku-projekti, jonka lähdekansio on tämä kansio (Framework Preset: Next.js). Komentoriviltä:

```sh
vercel link --project pihapaku
vercel env add SUPABASE_URL production
vercel env add SUPABASE_SERVICE_ROLE_KEY production
vercel env add RESEND_API_KEY production
vercel env add RESEND_FROM_EMAIL production
vercel deploy --prod
```

## Hinnat

Laskurin tuntihinnat ja matkalisäportaat ovat liiketoimintasuunnitelman ehdotuksia. Lumityöt, tyhjennys ja lisäpalvelut hinnoitellaan tarjouksella. Kotitalousvähennys lasketaan vain työn osuudesta: matkalisä sekä kuljetus ja jätteiden poisvienti eivät ole vähennyskelpoisia.
