import { ExchangeProvider, ExchangeRateResponse } from "../../types/exchange";

export class ExchangeRateApiProvider implements ExchangeProvider {
  name = "exchangerate_api";
  private baseUrl: string;
  private apiKey?: string;

  constructor(
    baseUrl: string = process.env.RATE_API_BASE_EXAPI ||
      "https://api.exchangerate-api.com/v4"
  ) {
    this.baseUrl = baseUrl;
    this.apiKey = process.env.RATE_API_KEY_EXAPI;
  }

  async fetchRates(
    base: string,
    symbols: string[]
  ): Promise<ExchangeRateResponse> {
    try {
      const url = `${this.baseUrl}/latest/${base}`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);

      const headers: Record<string, string> = {
        Accept: "application/json",
      };

      if (this.apiKey) {
        headers["Authorization"] = `Bearer ${this.apiKey}`;
      }

      const response = await fetch(url, {
        signal: controller.signal,
        headers,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      // Filter rates to only include requested symbols
      const rates: Record<string, number> = {};
      for (const [symbol, rate] of Object.entries(data.rates || {})) {
        if (symbols.includes(symbol)) {
          rates[symbol] = Number(rate);
        }
      }

      return {
        base: data.base || base,
        timestamp: new Date().toISOString(),
        rates,
        source: this.name,
        success: true,
      };
    } catch (error) {
      return {
        base,
        timestamp: new Date().toISOString(),
        rates: {},
        source: this.name,
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }
}
