# CurrencyRatePro API Documentation

## Base URL

- Development: `http://localhost:3001`
- Production: `https://your-domain.com/api`

## Authentication

Currently, the API does not require authentication. Rate limiting is applied to prevent abuse.

## Rate Limiting

- **Limit**: 100 requests per minute per IP
- **Headers**:
  - `X-RateLimit-Limit`: Request limit
  - `X-RateLimit-Remaining`: Remaining requests
  - `X-RateLimit-Reset`: Reset time

## Error Responses

All errors follow this format:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable error message",
    "details": "Additional error details (optional)"
  }
}
```

Common HTTP status codes:

- `200` - Success
- `400` - Bad Request (validation error)
- `404` - Not Found
- `429` - Too Many Requests (rate limit exceeded)
- `500` - Internal Server Error

## Endpoints

### Health & Status

#### GET /health

Check system health status.

**Response:**

```json
{
  "status": "healthy",
  "timestamp": "2023-12-01T10:00:00.000Z",
  "uptime": 3600,
  "version": "1.0.0"
}
```

#### GET /status/rates

Get exchange rate service status.

**Response:**

```json
{
  "cache": {
    "age": 1800000,
    "isStale": false,
    "lastUpdated": "2023-12-01T09:30:00.000Z"
  },
  "providers": {
    "primary": {
      "name": "exchangerate.host",
      "status": "healthy",
      "lastSuccess": "2023-12-01T09:30:00.000Z"
    },
    "fallback": [
      {
        "name": "exchangerate-api.com",
        "status": "healthy",
        "lastSuccess": "2023-12-01T09:25:00.000Z"
      }
    ]
  },
  "circuitBreaker": {
    "state": "CLOSED",
    "failures": 0,
    "threshold": 5
  }
}
```

### Exchange Rates

#### GET /rates

Get current exchange rates.

**Query Parameters:**

- `currencies` (optional): Comma-separated list of currency codes
- `base` (optional): Base currency (default: USD)

**Example Request:**

```
GET /rates?currencies=USD,IDR,KHR&base=USD
```

**Response:**

```json
{
  "base": "USD",
  "rates": {
    "USD": 1,
    "IDR": 15000,
    "KHR": 4000,
    "THB": 35,
    "USDT": 1,
    "VND": 24000
  },
  "timestamp": "2023-12-01T10:00:00.000Z",
  "provider": "exchangerate.host",
  "mode": "online"
}
```

### Currency Conversion

#### USD to IDR

Convert USD to IDR.

**Request Body:**

```json
{
  "fromCurrency": "USD",
  "toCurrency": "IDR",
  "amount": 100,
  "fee": 2.5,
  "markup": 0.02
}
```

**Response:**

```json
{
  "result": {
    "fromCurrency": "USD",
    "toCurrency": "IDR",
    "amountFrom": 100,
    "rateUsed": 15000,
    "feeTotal": 2.5,
    "markupTotal": 2,
    "finalAmountTo": 1500000,
    "effectiveRate": 15000,
    "provider": "exchangerate.host",
    "mode": "online",
    "timestamp": "2023-12-01T10:00:00.000Z"
  },
  "transactionId": "tx_123456789"
}
```

#### IDR to USD

Convert IDR to USD.

**Request Body:**

```json
{
  "fromCurrency": "IDR",
  "toCurrency": "USD",
  "amount": 1500000,
  "fee": 0,
  "markup": 0.01
}
```

**Response:**

```json
{
  "result": {
    "fromCurrency": "IDR",
    "toCurrency": "USD",
    "amountFrom": 1500000,
    "rateUsed": 0.000067,
    "feeTotal": 0,
    "markupTotal": 1.5,
    "finalAmountTo": 100,
    "effectiveRate": 0.000067,
    "provider": "exchangerate.host",
    "mode": "online",
    "timestamp": "2023-12-01T10:00:00.000Z"
  },
  "transactionId": "tx_123456790"
}
```

### Transactions

#### GET /transactions

List transactions with pagination.

**Query Parameters:**

- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)
- `fromCurrency` (optional): Filter by source currency
- `toCurrency` (optional): Filter by target currency
- `startDate` (optional): Filter by start date (ISO 8601)
- `endDate` (optional): Filter by end date (ISO 8601)

**Example Request:**

```
GET /transactions?page=1&limit=20&fromCurrency=USD
```

**Response:**

```json
{
  "transactions": [
    {
      "id": "tx_123456789",
      "timestamp": "2023-12-01T10:00:00.000Z",
      "fromCurrency": "USD",
      "toCurrency": "IDR",
      "amountFrom": 100,
      "rateUsed": 15000,
      "feeTotal": 2.5,
      "finalAmountTo": 1500000,
      "provider": "exchangerate.host",
      "mode": "online",
      "status": "completed"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 1,
    "totalPages": 1
  }
}
```

#### GET /transactions/:id

Get specific transaction by ID.

**Response:**

```json
{
  "id": "tx_123456789",
  "timestamp": "2023-12-01T10:00:00.000Z",
  "fromCurrency": "USD",
  "toCurrency": "IDR",
  "amountFrom": 100,
  "rateUsed": 15000,
  "feeTotal": 2.5,
  "finalAmountTo": 1500000,
  "provider": "exchangerate.host",
  "mode": "online",
  "status": "completed",
  "providerSnapshot": {
    "rates": {
      "IDR": 15000
    },
    "timestamp": "2023-12-01T09:30:00.000Z"
  }
}
```

### Reports

#### GET /reports/summary

Get transaction summary.

**Query Parameters:**

- `startDate` (optional): Start date (ISO 8601)
- `endDate` (optional): End date (ISO 8601)

**Response:**

```json
{
  "totalTransactions": 150,
  "totalVolume": 50000,
  "totalFees": 1250,
  "averageTransactionSize": 333.33,
  "averageFee": 8.33,
  "period": {
    "start": "2023-11-01T00:00:00.000Z",
    "end": "2023-12-01T00:00:00.000Z"
  }
}
```

#### GET /reports/daily

Get daily transaction reports.

**Query Parameters:**

- `startDate` (optional): Start date (ISO 8601)
- `endDate` (optional): End date (ISO 8601)

**Response:**

```json
{
  "daily": [
    {
      "date": "2023-12-01",
      "transactionCount": 25,
      "totalVolume": 8500,
      "totalFees": 212.5
    },
    {
      "date": "2023-12-02",
      "transactionCount": 30,
      "totalVolume": 10200,
      "totalFees": 255
    }
  ]
}
```

#### GET /reports/currencies

Get currency distribution report.

**Query Parameters:**

- `startDate` (optional): Start date (ISO 8601)
- `endDate` (optional): End date (ISO 8601)

**Response:**

```json
{
  "currencies": [
    {
      "currency": "USD",
      "transactionCount": 75,
      "totalVolume": 25000,
      "percentage": 50
    },
    {
      "currency": "IDR",
      "transactionCount": 45,
      "totalVolume": 15000,
      "percentage": 30
    },
    {
      "currency": "KHR",
      "transactionCount": 30,
      "totalVolume": 10000,
      "percentage": 20
    }
  ]
}
```

#### GET /reports/export

Export transactions as CSV.

**Query Parameters:**

- `startDate` (optional): Start date (ISO 8601)
- `endDate` (optional): End date (ISO 8601)
- `format` (optional): Export format (csv, json)

**Response:**

```
Content-Type: text/csv
Content-Disposition: attachment; filename="transactions-2023-12-01.csv"

id,timestamp,fromCurrency,toCurrency,amountFrom,rateUsed,feeTotal,finalAmountTo,provider,mode,status
tx_123456789,2023-12-01T10:00:00.000Z,USD,IDR,100,15000,2.5,1500000,exchangerate.host,online,completed
```

## WebSocket Events (Future Feature)

The API may support WebSocket connections in the future for real-time updates:

- `rates:updated` - Exchange rates updated
- `transaction:created` - New transaction created
- `system:status` - System status changed

## SDK Examples

### JavaScript/TypeScript

```typescript
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3001",
});

// Get exchange rates
const rates = await api.get("/rates");

// Convert currency
const conversion = await api.post("/convert", {
  fromCurrency: "USD",
  toCurrency: "IDR",
  amount: 100,
  fee: 2.5,
  markup: 0.02,
});

// Get transactions
const transactions = await api.get("/transactions", {
  params: { page: 1, limit: 20 },
});
```

### Python

```python
import requests

base_url = 'http://localhost:3001'

# Get exchange rates
rates = requests.get(f'{base_url}/rates').json()

# Convert currency
conversion = requests.post(f'{base_url}/convert', json={
    'fromCurrency': 'USD',
    'toCurrency': 'IDR',
    'amount': 100,
    'fee': 2.5,
    'markup': 0.02
}).json()

# Get transactions
transactions = requests.get(f'{base_url}/transactions', params={
    'page': 1,
    'limit': 20
}).json()
```

### cURL Examples

```bash
# Get exchange rates
curl -X GET "http://localhost:3001/rates?currencies=USD,IDR"

# Convert currency
curl -X POST "http://localhost:3001/convert" \
  -H "Content-Type: application/json" \
  -d '{
    "fromCurrency": "USD",
    "toCurrency": "IDR",
    "amount": 100,
    "fee": 2.5,
    "markup": 0.02
  }'

# Get transactions
curl -X GET "http://localhost:3001/transactions?page=1&limit=20"
```
