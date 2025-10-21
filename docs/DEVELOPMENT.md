# Development Guide

This guide covers the development setup, architecture, and contributing guidelines for CurrencyRatePro.

## Table of Contents

- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Architecture Overview](#architecture-overview)
- [Development Workflow](#development-workflow)
- [Testing](#testing)
- [Code Style](#code-style)
- [Debugging](#debugging)
- [Contributing](#contributing)

## Development Setup

### Prerequisites

- Node.js 18+ and npm
- Git
- Docker and Docker Compose (optional)

### Initial Setup

1. Clone the repository:

```bash
git clone <repository-url>
cd currency-rate-pro
```

2. Install dependencies:

```bash
make install
```

3. Set up environment variables:

```bash
cp .env.example .env
# Edit .env with your development configuration
```

4. Initialize the database:

```bash
cd backend
npx prisma generate
npx prisma db push
```

5. Start development servers:

```bash
make dev
```

### Development Servers

- **Frontend**: http://localhost:3000 (Vite dev server with HMR)
- **Backend**: http://localhost:3001 (Fastify with hot reload)
- **Database**: SQLite file at `data/database.db`

### IDE Setup

#### VS Code Extensions

- TypeScript and JavaScript Language Features
- Prisma
- Tailwind CSS IntelliSense
- ESLint
- Prettier
- Auto Rename Tag
- Bracket Pair Colorizer

#### VS Code Settings

Create `.vscode/settings.json`:

```json
{
  "typescript.preferences.importModuleSpecifier": "relative",
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "tailwindCSS.includeLanguages": {
    "typescript": "typescript",
    "typescriptreact": "typescriptreact"
  }
}
```

## Project Structure

```
currency-rate-pro/
├── backend/                 # Backend API
│   ├── src/
│   │   ├── adapters/        # External service adapters
│   │   │   └── exchangeProviders/
│   │   ├── services/        # Business logic services
│   │   ├── routes/          # API route handlers
│   │   ├── db/             # Database schema and migrations
│   │   └── types/          # TypeScript type definitions
│   ├── scripts/            # CLI tools and utilities
│   └── tests/              # Backend tests
├── frontend/               # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── lib/           # Utility libraries
│   │   └── __tests__/     # Frontend tests
│   └── public/            # Static assets
├── docs/                  # Documentation
├── e2e/                   # End-to-end tests
├── data/                  # Persistent data (cache, database)
├── backups/               # Database backups
└── docker-compose.yml     # Docker configuration
```

## Architecture Overview

### Backend Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   API Routes    │    │    Services     │    │    Adapters     │
│                 │    │                 │    │                 │
│ • /convert      │───▶│ • Exchange      │───▶│ • Provider A    │
│ • /rates        │    │ • Cache         │    │ • Provider B    │
│ • /transactions │    │ • Transaction   │    │ • Provider C    │
│ • /reports      │    │ • Reports       │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Validation    │    │   Database      │    │   Circuit       │
│                 │    │                 │    │   Breaker       │
│ • Zod schemas   │    │ • Prisma ORM    │    │ • Resilience    │
│ • Request/Resp  │    │ • SQLite/Postgres│   │ • Fallback     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Frontend Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│     Pages       │    │   Components    │    │      Lib        │
│                 │    │                 │    │                 │
│ • HomePage      │───▶│ • CurrencyForm  │───▶│ • API Client    │
│ • Transactions  │    │ • DataTable     │    │ • Formatters    │
│ • Reports       │    │ • Charts        │    │ • Utils         │
│ • Settings      │    │ • Layout        │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         ▼                       ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   React Query   │    │   React Router  │    │   TailwindCSS   │
│                 │    │                 │    │                 │
│ • Data fetching │    │ • Navigation    │    │ • Styling       │
│ • Caching       │    │ • Route params  │    │ • Responsive    │
│ • State mgmt    │    │ • Guards        │    │ • Components    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Data Flow

1. **Exchange Rate Flow**:

   ```
   External API → Provider Adapter → Cache Service → Exchange Service → API Route → Frontend
   ```

2. **Conversion Flow**:

   ```
   Frontend Form → API Route → Exchange Service → Transaction Service → Database → Response
   ```

3. **Reporting Flow**:
   ```
   Frontend Request → API Route → Reports Service → Database Query → Aggregation → Response
   ```

## Development Workflow

### Feature Development

1. **Create a feature branch**:

```bash
git checkout -b feature/your-feature-name
```

2. **Make your changes**:

   - Backend: Add/modify services, routes, or types
   - Frontend: Add/modify components, pages, or utilities
   - Tests: Add tests for new functionality

3. **Run tests**:

```bash
make test
```

4. **Check linting**:

```bash
make lint
```

5. **Commit your changes**:

```bash
git add .
git commit -m "feat: add your feature description"
```

6. **Push and create PR**:

```bash
git push origin feature/your-feature-name
```

### Database Changes

1. **Modify Prisma schema** (`backend/src/db/schema.prisma`)
2. **Generate Prisma client**:

```bash
cd backend
npx prisma generate
```

3. **Create migration**:

```bash
npx prisma migrate dev --name your-migration-name
```

4. **Update seed data** if necessary

### API Changes

1. **Update types** (`backend/src/types/`)
2. **Modify services** (`backend/src/services/`)
3. **Update routes** (`backend/src/routes/`)
4. **Update validation schemas** (`backend/src/routes/schemas.ts`)
5. **Update frontend API client** (`frontend/src/lib/api.ts`)

## Testing

### Running Tests

```bash
# All tests
make test

# Unit tests only
make test-unit

# Backend tests
npm run test:backend

# Frontend tests
npm run test:frontend

# E2E tests
make test-e2e

# Test coverage
npm run test:coverage
```

### Writing Tests

#### Backend Tests

```typescript
// backend/src/services/__tests__/exchange.test.ts
import { describe, it, expect, vi, beforeEach } from "vitest";
import { ExchangeService } from "../exchange";

describe("ExchangeService", () => {
  let exchangeService: ExchangeService;

  beforeEach(() => {
    exchangeService = new ExchangeService();
  });

  it("should convert USD to IDR", async () => {
    const result = await exchangeService.convert({
      fromCurrency: "USD",
      toCurrency: "IDR",
      amount: 100,
    });

    expect(result.finalAmountTo).toBeGreaterThan(0);
    expect(result.rateUsed).toBeGreaterThan(0);
  });
});
```

#### Frontend Tests

```typescript
// frontend/src/__tests__/CurrencyForm.test.tsx
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { vi } from "vitest";
import CurrencyForm from "../components/CurrencyForm";

describe("CurrencyForm", () => {
  it("should convert currency when form is submitted", async () => {
    render(<CurrencyForm />);

    fireEvent.change(screen.getByLabelText("Amount"), {
      target: { value: "100" },
    });
    fireEvent.click(screen.getByText("Convert"));

    await waitFor(() => {
      expect(screen.getByText("Conversion Result")).toBeInTheDocument();
    });
  });
});
```

#### E2E Tests

```typescript
// e2e/tests/currency-conversion.spec.ts
import { test, expect } from "@playwright/test";

test("should perform currency conversion", async ({ page }) => {
  await page.goto("/");

  await page.getByLabel("From Currency").selectOption("USD");
  await page.getByLabel("To Currency").selectOption("IDR");
  await page.getByLabel("Amount").fill("100");

  await page.getByRole("button", { name: "Convert" }).click();

  await expect(page.getByText("Conversion Result")).toBeVisible();
});
```

## Code Style

### TypeScript

- Use strict type checking
- Prefer interfaces over types for object shapes
- Use proper generic constraints
- Avoid `any` type

```typescript
// Good
interface ConversionRequest {
  fromCurrency: string;
  toCurrency: string;
  amount: number;
}

// Bad
const convert = (data: any) => { ... }
```

### React Components

- Use functional components with hooks
- Prefer composition over inheritance
- Use proper prop types
- Keep components small and focused

```typescript
// Good
interface CurrencyFormProps {
  onSubmit: (data: ConversionRequest) => void;
  loading?: boolean;
}

export const CurrencyForm: React.FC<CurrencyFormProps> = ({
  onSubmit,
  loading = false,
}) => {
  // Component implementation
};

// Bad
export const CurrencyForm = (props: any) => {
  // Component implementation
};
```

### Error Handling

- Use proper error types
- Provide meaningful error messages
- Handle errors gracefully
- Log errors appropriately

```typescript
// Good
try {
  const result = await exchangeService.convert(request);
  return result;
} catch (error) {
  logger.error("Conversion failed", { error, request });
  throw new ConversionError("Failed to convert currency", error);
}

// Bad
try {
  const result = await exchangeService.convert(request);
  return result;
} catch (error) {
  console.log(error);
  throw error;
}
```

## Debugging

### Backend Debugging

1. **Enable debug logging**:

```bash
DEBUG=* npm run dev
```

2. **Use VS Code debugger**:

   - Set breakpoints in VS Code
   - Run "Debug: Start Debugging" with Node.js configuration

3. **Database debugging**:

```bash
# Connect to database
cd backend
npx prisma studio
```

### Frontend Debugging

1. **React Developer Tools**:

   - Install React Developer Tools browser extension
   - Use Profiler for performance debugging

2. **Network debugging**:

   - Use browser DevTools Network tab
   - Check API requests and responses

3. **State debugging**:
   - Use React Query DevTools
   - Log state changes with console.log

### Common Debugging Scenarios

#### Exchange Rate Issues

```bash
# Check cache status
curl http://localhost:3001/status/rates

# Refresh rates manually
npm run refresh:rates

# Check provider responses
curl "https://api.exchangerate.host/latest?base=USD&symbols=IDR"
```

#### Database Issues

```bash
# Check database connection
cd backend
npx prisma db push

# View database contents
npx prisma studio

# Reset database
npx prisma migrate reset
```

#### Frontend Issues

```bash
# Check build errors
npm run build

# Check for TypeScript errors
npx tsc --noEmit

# Check for linting errors
npm run lint
```

## Contributing

### Pull Request Process

1. **Fork the repository**
2. **Create a feature branch**
3. **Make your changes**
4. **Add tests for new functionality**
5. **Ensure all tests pass**
6. **Update documentation if needed**
7. **Submit a pull request**

### Commit Message Format

Use conventional commit format:

```
type(scope): description

feat: add new currency conversion feature
fix: resolve exchange rate caching issue
docs: update API documentation
test: add unit tests for exchange service
refactor: improve error handling in routes
```

### Code Review Checklist

- [ ] Code follows project style guidelines
- [ ] Tests are included and passing
- [ ] Documentation is updated
- [ ] No breaking changes (or properly documented)
- [ ] Performance implications considered
- [ ] Security implications considered

### Issue Reporting

When reporting issues, include:

- Description of the problem
- Steps to reproduce
- Expected behavior
- Actual behavior
- Environment details (OS, Node version, etc.)
- Screenshots or error logs if applicable

### Feature Requests

When requesting features, include:

- Description of the feature
- Use case and motivation
- Proposed implementation approach
- Potential alternatives considered
- Any breaking changes required
