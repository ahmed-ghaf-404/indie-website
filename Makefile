COMPOSE ?= docker compose
PYTHON ?= python3

.PHONY: up build down logs test check-config
up:
	$(COMPOSE) up -d --wait
build:
	$(COMPOSE) up -d --build --wait
down:
	$(COMPOSE) down
logs:
	$(COMPOSE) logs -f --tail=100
test:
	cd react-frontend && npm test && npm run build
	cd admin-portal && npm run build
	$(PYTHON) -m unittest discover -s fastapi/tests -v
check-config:
	$(COMPOSE) config --quiet
