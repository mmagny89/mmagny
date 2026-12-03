#!/usr/bin/env sh
# importer-equipage — copie la vue publique de l'équipage dans site/equipage/index.html.
#
#   Usage : sh outils/importer-equipage.sh [chemin/de/index.html]
#
# La page est générée dans la bibliothèque partagée (claude/subagent, script
# generer-equipage-pages.sh) : elle y reste la source, on ne la modifie pas ici.
# Cet import ajoute le lien « Retour à l'accueil » (absent de la page d'origine,
# qui s'ouvre aussi seule) et les balises description, canonical et partage social. La page est déjà autonome (aucune ressource
# externe) et porte « noindex » : elle n'entre ni dans le sitemap ni dans l'index.
set -eu

racine="$(cd "$(dirname "$0")/.." && pwd)"
source_defaut="$HOME/Desktop/www/claude/subagent/resources/equipage/public/index.html"
source="${1:-$source_defaut}"
sortie="$racine/site/equipage/index.html"

[ -f "$source" ] || { echo "importer-equipage : source introuvable : $source" >&2; exit 1; }
grep -q '^<div class="wrap">$' "$source" || { echo "importer-equipage : repère <div class=\"wrap\"> absent de $source" >&2; exit 1; }
grep -q '^</style>$' "$source" || { echo "importer-equipage : repère </style> absent de $source" >&2; exit 1; }

mkdir -p "$(dirname "$sortie")"
tmp="$(mktemp)"
trap 'rm -f "$tmp"' EXIT

# Un seul passage : la feuille de style du lien avant </style>, le lien après <div class="wrap">.
awk '
  /^<\/style>$/ && !css {
    print ".retour { margin: 0; }"
    print ".retour a { display: inline-flex; align-items: center; min-height: 44px; color: var(--c4); font: 500 .9rem var(--mono); text-decoration: none; }"
    print ".retour a:hover { text-decoration: underline; }"
    print ".retour a:focus-visible { outline: 3px solid var(--fg); outline-offset: 3px; }"
    css = 1
  }
  { print }
  /^<meta name="robots"/ && !meta {
    print "<meta name=\"description\" content=\"Les skills, agents et audits de mon quotidien de développeuse : l&#39;équipage de mon espace de travail Claude Code.\">"
    print "<link rel=\"canonical\" href=\"https://mmagny.fr/equipage/\">"
    print "<meta property=\"og:type\" content=\"website\">"
    print "<meta property=\"og:locale\" content=\"fr_FR\">"
    print "<meta property=\"og:url\" content=\"https://mmagny.fr/equipage/\">"
    print "<meta property=\"og:title\" content=\"L&#39;équipage : skills, agents et audits\">"
    print "<meta property=\"og:description\" content=\"Les skills, agents et audits de mon quotidien de développeuse : l&#39;équipage de mon espace de travail Claude Code.\">"
    print "<meta property=\"og:image\" content=\"https://mmagny.fr/assets/img/og-image.png\">"
    print "<meta name=\"twitter:card\" content=\"summary_large_image\">"
    meta = 1
  }
  /^<div class="wrap">$/ && !lien {
    print "  <nav class=\"retour\" aria-label=\"Retour au site\"><a href=\"/\">← Retour à l'"'"'accueil</a></nav>"
    lien = 1
  }
' "$source" > "$tmp"

cp "$tmp" "$sortie"
echo "importer-equipage : $sortie écrit."
