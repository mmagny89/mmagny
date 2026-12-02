#!/usr/bin/env bash
# tester-equipage — scénarios F05 vérifiables sans navigateur.
#   F05-S06  la page n'est liée nulle part, ni dans le sitemap, ni en Disallow
#   F05-S02  officiers et éléments présents dans le HTML source (sans JavaScript)
#   F05-S04  aucune référence à un hôte externe dans la page, son CSS et son JS
#   F05-S03  (avec BASE_URL, ex. http://localhost) 200 sur la page, 404 sur une URL voisine
# Usage : bash outils/tester-equipage.sh   |   BASE_URL=http://localhost bash outils/tester-equipage.sh
set -uo pipefail
cd "$(dirname "$0")/.."
echec=0
ok()  { printf 'ok   %s\n' "$1"; }
ko()  { printf 'ECHEC %s\n' "$1"; echec=1; }

# F05-S06
liens="$(grep -rlE 'equipage' site --include='*.html' --include='*.xml' --include='*.txt' | grep -v '^site/equipage.html$' || true)"
[ -z "$liens" ] && ok "F05-S06 aucun fichier du site ne cite equipage (hors la page)" || ko "F05-S06 cité dans : $liens"
grep -qi 'disallow' site/robots.txt && ko "F05-S06 robots.txt contient Disallow" || ok "F05-S06 robots.txt sans Disallow"
grep -q '<meta name="robots" content="noindex, nofollow">' site/equipage.html && ok "F05 noindex, nofollow présent" || ko "F05 noindex absent"

# F05-S02 : un officier de chaque série n'apparaît que dans le JSON ; ceux de la série par défaut sont dans le HTML.
page="$(cat site/equipage.html)"
hors_json="$(printf '%s' "$page" | sed -E 's#<script type="application/json".*</script>##')"
manque=0
for nom in Janeway Chakotay Tuvok Torres 'Seven of Nine' 'Le Docteur' Neelix Paris 'Harry Kim' Kes; do
  printf '%s' "$hors_json" | grep -q "<h2 class=\"name\">$nom</h2>" || { ko "F05-S02 officier absent du HTML : $nom"; manque=1; }
done
for el in specifier realiser security-audit symfony-docker phpstan-analysis auditeur-site rgpd-conformite release html-css-standards seo-geo-standards; do
  printf '%s' "$hors_json" | grep -q "<code>$el</code>" || { ko "F05-S02 élément absent du HTML : $el"; manque=1; }
done
[ "$manque" = 0 ] && ok "F05-S02 10 officiers et leurs éléments dans le HTML source"
printf '%s' "$hors_json" | grep -q 'Hommage non officiel' && ok "F05 mention d'hommage non officiel" || ko "F05 mention d'hommage absente"

# F05-S04
externes="$(grep -nE 'https?://|//[a-z0-9.-]+\.[a-z]{2,}/' site/equipage.html site/assets/css/equipage.css site/assets/js/equipage.js | grep -v 'www.w3.org/2000/svg' || true)"
[ -z "$externes" ] && ok "F05-S04 aucune référence à un hôte externe" || ko "F05-S04 hôte externe : $externes"

# F05-S03
if [ -n "${BASE_URL:-}" ]; then
  code() { curl -s -o /dev/null -w '%{http_code}' "$BASE_URL$1"; }
  [ "$(code /equipage)" = 200 ] && ok "F05 /equipage répond 200" || ko "F05 /equipage ne répond pas 200"
  [ "$(code /equipage.html)" = 200 ] && ok "F05 /equipage.html répond 200" || ko "F05 /equipage.html ne répond pas 200"
  for u in /equipages /equipage/ /equipage.htm /equipe; do
    [ "$(code "$u")" = 404 ] && ok "F05-S03 $u répond 404" || ko "F05-S03 $u ne répond pas 404 ($(code "$u"))"
  done
  cookies="$(curl -s -D - -o /dev/null "$BASE_URL/equipage" | grep -ci '^set-cookie' || true)"
  [ "$cookies" = 0 ] && ok "F05-S04 aucun cookie posé" || ko "F05-S04 cookie posé"
else
  echo "non lancé  F05-S03 (BASE_URL absent : nécessite le site servi par nginx)"
fi
exit "$echec"
