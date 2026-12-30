#!/usr/bin/env sh
# generer-og — produit site/assets/img/og-image.png (1200 × 630), l'image affichée
# quand le site est partagé, depuis outils/og/og-image.html.
#
#   Usage : sh outils/generer-og.sh
#
# LinkedIn et Slack gardent l'image en cache par URL : après un changement,
# incrémenter le `?v=` des balises og:image et twitter:image des pages.
set -eu

racine="$(cd "$(dirname "$0")/.." && pwd)"
chrome="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
[ -x "$chrome" ] || { echo "generer-og: Chrome introuvable ($chrome), voir la variable CHROME" >&2; exit 2; }

sortie="$racine/site/assets/img/og-image.png"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

"$chrome" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 \
  --user-data-dir="$tmp/profil" --window-size=1200,630 --virtual-time-budget=5000 \
  --screenshot="$tmp/og.png" "file://$racine/outils/og/og-image.html" >"$tmp/chrome.log" 2>&1 \
  || { tail -n 20 "$tmp/chrome.log" >&2; exit 1; }

[ -s "$tmp/og.png" ] || { echo "generer-og: image vide" >&2; exit 1; }
cp "$tmp/og.png" "$sortie"
echo "generer-og: $sortie ($(wc -c <"$sortie" | tr -d ' ') octets)"
