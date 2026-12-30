#!/usr/bin/env sh
# generer-cv — produit les quatre PDF du CV depuis outils/cv/ :
#   cv.html      → site/assets/cv/mylene-magny-cv.pdf   (publié sur le site)
#   cv-ats.html  → outils/cv/mylene-magny-cv-ats.pdf    (CVthèques, non publié)
#   cv-competences.html      → outils/cv/mylene-magny-cv-competences.pdf      (par compétences, non publié)
#   cv-competences-ats.html  → outils/cv/mylene-magny-cv-competences-ats.pdf  (idem, CVthèques, non publié)
#
#   Usage : sh outils/generer-cv.sh
#
# La source du CV est un fichier HTML versionné, à la charte du site (mêmes
# couleurs, mêmes polices, même logo). Chrome en mode headless l'imprime en
# PDF balisé, liens cliquables compris. Les polices viennent de Google Fonts au
# moment de l'impression : une connexion est nécessaire, le PDF les embarque.
#
# Le CV porte un numéro de téléphone et une adresse personnelle : il n'est donc
# jamais copié dans site/ sous forme de HTML, seul le PDF y est publié.
set -eu

racine="$(cd "$(dirname "$0")/.." && pwd)"
chrome="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
[ -x "$chrome" ] || { echo "generer-cv: Chrome introuvable ($chrome), voir la variable CHROME" >&2; exit 2; }

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

# imprimer <source HTML> <PDF de sortie>
imprimer() {
  rm -f "$tmp/cv.pdf"
  "$chrome" --headless=new --disable-gpu --no-pdf-header-footer \
    --user-data-dir="$tmp/profil" --virtual-time-budget=20000 \
    --print-to-pdf="$tmp/cv.pdf" "file://$1" >"$tmp/chrome.log" 2>&1 \
    || { tail -n 20 "$tmp/chrome.log" >&2; exit 1; }

  [ -s "$tmp/cv.pdf" ] || { echo "generer-cv: PDF vide ($1)" >&2; exit 1; }
  cp "$tmp/cv.pdf" "$2"
  echo "generer-cv: $2 ($(wc -c <"$2" | tr -d ' ') octets)"
}

imprimer "$racine/outils/cv/cv.html" "$racine/site/assets/cv/mylene-magny-cv.pdf"
imprimer "$racine/outils/cv/cv-ats.html" "$racine/outils/cv/mylene-magny-cv-ats.pdf"
imprimer "$racine/outils/cv/cv-competences.html" "$racine/outils/cv/mylene-magny-cv-competences.pdf"
imprimer "$racine/outils/cv/cv-competences-ats.html" "$racine/outils/cv/mylene-magny-cv-competences-ats.pdf"
