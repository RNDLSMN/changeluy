# CurrencyRatePro

A full-stack web application for currency conversion and transaction tracking with real-time exchange rates and comprehensive reporting.

## Features

- **Real-time Currency Conversion**: Convert between USD, IDR, KHR, THB, USDT, and VND
- **Multiple Exchange Rate Providers**: Built-in support for multiple free APIs with automatic fallback
- **Offline Support**: Local cache system that works even when external APIs are unavailable
- **Transaction Tracking**: Complete history of all currency conversions with detailed records
- **Comprehensive Reporting**: Daily summaries, volume analysis, and currency distribution charts
- **Export Capabilities**: Export transaction data to CSV format
- **Responsive UI**: Modern, mobile-friendly interface built with React and TailwindCSS
- **Docker Support**: Easy deployment with Docker Compose
- **Comprehensive Testing**: Unit, integration, and end-to-end tests

## Technology Stack

### Backend

- **Node.js** with **Fastify** framework
- **TypeScript** for type safety
- **Prisma ORM** with SQLite (development) / PostgreSQL (production)
- **Zod** for schema validation
- **Pino** for logging

### Frontend

- **React 18** with **Vite** for fast development
- **TypeScript** for type safety
- **TailwindCSS** for styling
- **React Query** for data fetching and caching
- **Recharts** for data visualization
- **React Router** for navigation

### Testing

- **Vitest** for unit and integration tests
- **Playwright** for end-to-end testing
- **Testing Library** for React component testing

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- Docker and Docker Compose (optional)

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
cd currency-rate-pro
```

2. Install dependencies:

```bash
make install
# or
npm install
```

3. Set up environment variables:

```bash
cp .env.example .env
# Edit .env with your configuration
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
# or
npm run dev
```

The application will be available at:

- Frontend: http://localhost:3000
- Backend API: http://localhost:3001

## Docker Deployment

1. Build and start all services:

```bash
make docker-build
make docker-up
# or
docker-compose up -d
```

2. Check service status:

```bash
make status
# or
docker-compose ps
```

3. View logs:

```bash
make logs
# or
docker-compose logs -f
```

## Available Commands

### Development

- `make dev` - Start development servers
- `make build` - Build all applications
- `make test` - Run all tests
- `make test-unit` - Run unit tests only
- `make test-e2e` - Run end-to-end tests
- `make lint` - Run linting
- `make lint-fix` - Fix linting issues

### Database

- `make seed` - Seed database with sample data
- `make backup` - Backup database
- `make restore backup-file=filename.json` - Restore database from backup
- `make reset-db` - Reset database (WARNING: deletes all data)

### System

- `make refresh` - Refresh exchange rates from API
- `make health-check` - Check system health
- `make status` - Show system status
- `make clean` - Clean build artifacts
- `make clean-cache` - Clean exchange rate cache

### Docker

- `make docker-build` - Build Docker images
- `make docker-up` - Start Docker services
- `make docker-down` - Stop Docker services

## API Endpoints

### Health & Status

- `GET /health` - System health check
- `GET /status/rates` - Exchange rate service status

### Exchange Rates

- `GET /rates` - Get current exchange rates
- `GET /rates?currencies=USD,IDR` - Get rates for specific currencies

### Currency Conversion

- `POST /convert` - Convert currency
  ```json
  {
    "fromCurrency": "USD",
    "toCurrency": "IDR",
    "amount": 100,
    "fee": 2.5,
    "markup": 0.02
  }
  ```

### Transactions

- `GET /transactions` - List transactions with pagination
- `GET /transactions/:id` - Get specific transaction

### Reports

- `GET /reports/summary` - Transaction summary
- `GET /reports/daily` - Daily transaction reports
- `GET /reports/currencies` - Currency distribution report
- `GET /reports/export` - Export transactions as CSV

## Configuration

### Environment Variables

#### Backend (.env)

```env
# Server Configuration
PORT=3001
HOST=0.0.0.0
NODE_ENV=development

# Database
DATABASE_URL="file:./data/database.db"

# Exchange Rate Providers
PRIMARY_PROVIDER=exchangerate.host
FALLBACK_PROVIDERS=exchangerate-api.com,fawaz-mirror
EXCHANGERATE_API_KEY=your_api_key_here

# Cache Configuration
CACHE_TTL_HOURS=1
ALLOW_STALE=true
STALE_TTL_HOURS=72

# Circuit Breaker
CIRCUIT_BREAKER_FAILURE_THRESHOLD=5
CIRCUIT_BREAKER_RESET_TIMEOUT_MS=60000

# CORS
CORS_ORIGIN=http://localhost:3000
```

#### Frontend (.env)

```env
VITE_API_BASE_URL=http://localhost:3001
VITE_APP_TITLE=CurrencyRatePro
```

## Architecture

### Exchange Rate Providers

The system supports multiple exchange rate providers with automatic failover:

1. **exchangerate.host** - Primary provider (free, no API key required)
2. **exchangerate-api.com** - Fallback provider (requires API key)
3. **fawaz-mirror** - Mirror of Fawaz Ahmed's currency API

### Caching Strategy

- **In-memory cache** for fast access during application lifecycle
- **File-based cache** (`data/rates-cache.json`) for persistence across restarts
- **TTL-based expiration** with configurable stale data allowance
- **Checksum validation** to ensure cache integrity

### Circuit Breaker Pattern

Implements circuit breaker pattern for provider resilience:

- **CLOSED**: Normal operation
- **OPEN**: Provider marked as failing, requests rejected
- **HALF_OPEN**: Testing provider recovery

### Database Schema

```sql
Transaction {
  id: String (Primary Key)
  timestamp: DateTime
  fromCurrency: String
  toCurrency: String
  amountFrom: Decimal
  rateUsed: Decimal
  feeTotal: Decimal
  finalAmountTo: Decimal
  provider: String
  mode: String (online/offline)
  status: String
  providerSnapshot: Json
}
```

## Testing

### Unit Tests

```bash
make test-unit
```

### Integration Tests

```bash
make test
```

### End-to-End Tests

```bash
make test-e2e
```

### Test Coverage

```bash
npm run test:coverage
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Ensure all tests pass
6. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.
