export interface ExchangeRateResponse {
  base: string;
  timestamp: string;
  rates: Record<string, number>;
  source: string;
  success: boolean;
  error?: string;
}

export interface ExchangeProvider {
  name: string;
  fetchRates(base: string, symbols: string[]): Promise<ExchangeRateResponse>;
}

export interface CacheEntry {
  version: number;
  base: string;
  timestamp: string;
  ttl_sec: number;
  rates: Record<string, number>;
  source: string;
  checksum: string;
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

export interface TransactionRecord {
  id: string;
  timestamp: Date;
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
  providerSnapshot?: any;
  status: string;
  notes?: string;
}
