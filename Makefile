# Cibles standard de l'agence (rules/tests.md), variante statique : ni PHP, ni base de données.
.DEFAULT_GOAL := help
# nginx sert en HTTP en développement : le socle Playwright vise https://localhost par défaut.
export BASE_URL ?= http://localhost
.PHONY: help up down ci check test-ui test-ui-cible controle-leger avant-merge merger avant-pr hooks

help: ## Liste les cibles
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | sed 's/:.*## /\t/'

up: ## Démarre le stack et attend qu'il soit sain
	docker compose up -d --wait

down: ## Arrête le stack
	docker compose down --remove-orphans

ci: ## Rejoue les portes de la CI (HTML, liens, compose)
	outils/ci-local.sh

check: ci ## Tout ce que la CI vérifie

test-ui: up ## Tous les parcours Playwright
	outils/e2e.sh $(E2E_ARGS)

test-ui-cible: up ## @smoke + parcours modifiés depuis la branche de base
	outils/e2e.sh --cible

controle-leger: ci ## Contrôle léger du push

avant-merge: check test-ui ## Complet avant fusion dans develop/main, puis empreinte lue par pre-push
	outils/controles.sh marquer complet

merger: ## Fusionne BRANCHE=<branche> dans develop/main, contrôle complet avant le commit de fusion
	@test -n "$(BRANCHE)" || { echo "Usage : make merger BRANCHE=<branche>"; exit 2; }
	outils/controles.sh merger $(BRANCHE)

avant-pr: check ## Avant d'ouvrir une PR : portes de la CI, puis @smoke
	$(MAKE) up
	outils/e2e.sh --smoke

hooks: ## Active les hooks pre-push et pre-merge-commit (une fois par clone)
	git config core.hooksPath .githooks
