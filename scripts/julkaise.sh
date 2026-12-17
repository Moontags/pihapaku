#!/usr/bin/env bash
# PihaPaku: luo Supabase-projektin ja taulun, siirtää avaimet Verceliin ja julkaisee sivun.
# Aja projektin juuressa:  bash scripts/julkaise.sh
set -euo pipefail
cd "$(dirname "$0")/.."

SUPABASE="npx -y supabase@2.122.1"   # versio lukittu: komentojen liput testattu tällä
VERCEL="npx -y vercel@latest"
STATE=".julkaisu"          # paikallinen tila (gitignoressa), mm. tietokannan salasana
mkdir -p "$STATE"

step() { printf '\n\033[1;34m== %s\033[0m\n' "$1"; }

step "1/6 Kirjaudu Supabaseen (selain aukeaa, liitä tarvittaessa vahvistuskoodi tähän)"
$SUPABASE login

if [ -f "$STATE/ref" ]; then
  REF=$(cat "$STATE/ref")
  echo "Käytetään aiemmin luotua projektia: $REF"
else
  step "2/6 Luodaan Supabase-projekti pihapaku (Tukholma)"
  ORG=$($SUPABASE orgs list -o json | python3 -c "import sys,json; o=json.load(sys.stdin); print(o[0]['id'])")
  openssl rand -base64 24 | tr -d '/+=' > "$STATE/db-password"
  chmod 600 "$STATE/db-password"
  $SUPABASE projects create pihapaku --org-id "$ORG" --region eu-north-1 \
    --db-password "$(cat "$STATE/db-password")" -o json > "$STATE/project.json"
  REF=$(python3 -c "import json; print(json.load(open('$STATE/project.json'))['id'])")
  echo "$REF" > "$STATE/ref"
  echo "Projekti luotu: $REF (tietokannan salasana tallessa: $STATE/db-password)"
fi
PW=$(cat "$STATE/db-password")

step "3/6 Odotetaan tietokantaa ja luodaan tarjouspyyntötaulu"
$SUPABASE link --project-ref "$REF" -p "$PW"
for i in $(seq 1 30); do
  if $SUPABASE db push --linked -p "$PW" --yes; then break; fi
  echo "Tietokanta käynnistyy vielä, yritetään uudelleen 20 s päästä ($i/30)…"; sleep 20
done

step "4/6 Kirjaudu Verceliin ja luo projekti pihapaku"
$VERCEL login
$VERCEL link --yes --project pihapaku

step "5/6 Siirretään Supabasen osoite ja avain Verceliin"
add_env() { # nimi, arvo stdinistä
  $VERCEL env rm "$1" production --yes >/dev/null 2>&1 || true
  $VERCEL env add "$1" production --type secret
}
printf 'https://%s.supabase.co' "$REF" | add_env SUPABASE_URL
$SUPABASE projects api-keys --project-ref "$REF" --reveal -o json \
  | python3 -c "
import sys,json
keys=json.load(sys.stdin)
pick=[k for k in keys if k.get('name')=='service_role'] or [k for k in keys if k.get('type')=='secret']
print(pick[0]['api_key'], end='')" \
  | add_env SUPABASE_SERVICE_ROLE_KEY

step "6/6 Julkaistaan tuotantoon"
$VERCEL deploy --prod

printf '\n\033[1;32mValmis!\033[0m Tarjouspyynnöt tallentuvat Supabaseen (Table Editor → pihapaku_quotes).\n'
echo "Sähköposti-ilmoitukset: lisää RESEND_API_KEY ja RESEND_FROM_EMAIL komennolla 'npx vercel env add …' ja julkaise uudelleen."
