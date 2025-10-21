import axios from "axios";

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8080";

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error("API Error:", error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export interface ExchangeRateResponse {
  base: string;
  timestamp: string;
  rates: Record<string, number>;
  source: string;
  success: boolean;
  error?: string;
}

export interface ConversionRequest {
  fromCurrency: string;
  toCurrency: string;
  amountFrom: number;
  options?: {
    feeFlat?: number;
    feePercent?: number;
    markupPercent?: number;
  };
}

export interface ConversionResult {
  rateUsed: number;
  effectiveRate: number;
  grossTo: number;
  feeTotal: number;
  finalAmountTo: number;
  provider: string;
  mode: "online" | "offline";
  timestamp: string;
}

export interface Transaction {
  id: string;
  timestamp: string;
  fromCurrency: string;
  toCurrency: string;
  amountFrom: number;
  rateUsed: number;
  markupPercent: number;
  feeFlat: number;
  feePercent: number;
  grossTo: number;
  feeTotal: number;
  finalAmountTo: number;
  provider: string;
  mode: string;
  status: string;
  notes?: string;
}

export interface TransactionListResponse {
  transactions: Transaction[];
  total: number;
  page: number;
  limit: number;
}

export interface ReportSummary {
  totalTransactions: number;
  totalVolume: Record<string, number>;
  totalFees: number;
  averageRates: Record<string, number>;
}

export interface DailyReport {
  date: string;
  transactionCount: number;
  totalVolume: number;
  totalFees: number;
}

export interface CurrencyReport {
  currency: string;
  totalVolume: number;
  transactionCount: number;
  percentage: number;
}

export interface HealthStatus {
  status: string;
  db: string;
  provider: string;
  mode: string;
  cache_age_sec: number | null;
}

export interface RatesStatus {
  base: string;
  provider: string;
  mode: string;
  cache_age_sec: number | null;
  circuit_breaker: {
    state: string;
    failure_count: number;
    is_open: boolean;
  };
  supported_currencies: string[];
}

export const apiClient = {
  // Exchange rates
  getRates: (
    base: string = "USD",
    symbols?: string[]
  ): Promise<ExchangeRateResponse> => {
    const symbolsParam = symbols ? symbols.join(",") : "IDR,KHR,THB,VND,USDT";
    return api
      .get(`/rates?base=${base}&symbols=${symbolsParam}`)
      .then((res) => res.data);
  },

  // Currency conversion
  convert: (
    request: ConversionRequest
  ): Promise<{
    conversion: ConversionResult;
    transaction: {
      id: string;
      timestamp: string;
      status: string;
    };
  }> => {
    return api.post("/convert", request).then((res) => res.data);
  },

  // Transactions
  getTransactions: (params?: {
    page?: number;
    limit?: number;
    fromCurrency?: string;
    toCurrency?: string;
    fromDate?: string;
    toDate?: string;
    status?: string;
  }): Promise<TransactionListResponse> => {
    return api.get("/transactions", { params }).then((res) => res.data);
  },

  getTransaction: (id: string): Promise<Transaction> => {
    return api.get(`/transactions/${id}`).then((res) => res.data);
  },

  // Reports
  getReportSummary: (params?: {
    fromDate?: string;
    toDate?: string;
    fromCurrency?: string;
    toCurrency?: string;
    status?: string;
  }): Promise<ReportSummary> => {
    return api.get("/reports/summary", { params }).then((res) => res.data);
  },

  getDailyReport: (params?: {
    fromDate?: string;
    toDate?: string;
    fromCurrency?: string;
    toCurrency?: string;
    status?: string;
  }): Promise<DailyReport[]> => {
    return api.get("/reports/daily", { params }).then((res) => res.data);
  },

  getCurrencyReport: (params?: {
    fromDate?: string;
    toDate?: string;
    fromCurrency?: string;
    toCurrency?: string;
    status?: string;
  }): Promise<CurrencyReport[]> => {
    return api.get("/reports/currencies", { params }).then((res) => res.data);
  },

  exportTransactions: (params?: {
    fromDate?: string;
    toDate?: string;
    fromCurrency?: string;
    toCurrency?: string;
    status?: string;
  }): Promise<Blob> => {
    return api
      .get("/reports/export", {
        params,
        responseType: "blob",
      })
      .then((res) => res.data);
  },

  // Health and status
  getHealth: (): Promise<HealthStatus> => {
    return api.get("/health").then((res) => res.data);
  },

  getRatesStatus: (): Promise<RatesStatus> => {
    return api.get("/status/rates").then((res) => res.data);
  },
};

export default api;
