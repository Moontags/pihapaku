#!/usr/bin/env bash
# Lisää Supabasen salaisen avaimen Verceliin ja julkaisee uudelleen.
set -euo pipefail
cd "$(dirname "$0")/.."
REF=$(cat .julkaisu/ref)
TMP=$(mktemp); chmod 600 "$TMP"; trap 'rm -f "$TMP"' EXIT

echo "Haetaan avain Supabasesta…"
npx -y supabase@2.122.1 projects api-keys --project-ref "$REF" --reveal -o json 2>/dev/null \
  | python3 -c "
import sys,json
keys=json.load(sys.stdin)
pick=[k for k in keys if k.get('name')=='service_role'] or [k for k in keys if k.get('type')=='secret']
print(pick[0]['api_key'], end='')" > "$TMP"
[ -s "$TMP" ] || { echo "Avaimen haku epäonnistui"; exit 1; }
echo "Avain haettu ($(wc -c < "$TMP" | tr -d ' ') merkkiä)."

npx -y vercel@latest env rm SUPABASE_SERVICE_ROLE_KEY production --yes >/dev/null 2>&1 || true
npx -y vercel@latest env add SUPABASE_SERVICE_ROLE_KEY production --type secret < "$TMP"
npx -y vercel@latest env ls
npx -y vercel@latest deploy --prod
echo "Valmis: avain lisätty ja sivu julkaistu uudelleen."
