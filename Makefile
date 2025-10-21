.PHONY: help dev build test lint docker-build docker-up docker-down refresh seed clean install

help: ## Show this help message
	@echo 'Usage: make [target]'
	@echo ''
	@echo 'Targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  %-15s %s\n", $$1, $$2}' $(MAKEFILE_LIST)

install: ## Install all dependencies
	npm install
	cd backend && npm install
	cd frontend && npm install

dev: ## Start development servers
	npm run dev

build: ## Build all applications
	npm run build

test: ## Run all tests
	npm run test

test-unit: ## Run unit tests only
	npm run test:backend
	npm run test:frontend

test-e2e: ## Run end-to-end tests
	npm run test:e2e

test-e2e-ui: ## Run end-to-end tests with UI
	npm run test:e2e:ui

lint: ## Run linting
	npm run lint

lint-fix: ## Fix linting issues
	npm run lint:backend -- --fix
	npm run lint:frontend -- --fix

refresh: ## Refresh exchange rates from API
	npm run refresh

seed: ## Seed database with sample data
	npm run seed

backup: ## Backup database
	npm run backup

restore: ## Restore database from backup (usage: make restore backup-file=filename.json)
	npm run restore $(backup-file)

health-check: ## Check system health
	npm run health-check

docker-build: ## Build Docker images
	docker-compose build

docker-up: ## Start Docker services
	docker-compose up -d

docker-down: ## Stop Docker services
	docker-compose down

clean: ## Clean build artifacts
	rm -rf backend/dist
	rm -rf frontend/dist
	rm -rf node_modules
	rm -rf backend/node_modules
	rm -rf frontend/node_modules
	rm -rf e2e/test-results
	rm -rf e2e/playwright-report

clean-cache: ## Clean exchange rate cache
	rm -f data/rates-cache.json

reset-db: ## Reset database (WARNING: This will delete all data)
	cd backend && npx prisma migrate reset --force

logs: ## Show Docker logs
	docker-compose logs -f

status: ## Show system status
	@echo "=== Docker Services Status ==="
	docker-compose ps
	@echo ""
	@echo "=== Backend Health ==="
	curl -s http://localhost:3001/health | jq . || echo "Backend not responding"
	@echo ""
	@echo "=== Frontend Status ==="
	curl -s -o /dev/null -w "%{http_code}" http://localhost:3000 || echo "Frontend not responding"

setup: install ## Initial setup
	@echo "Setting up project..."
	mkdir -p data
	cp env.example .env
	cd backend && npx prisma generate
	@echo "Setup complete! Run 'make dev' to start development servers."
