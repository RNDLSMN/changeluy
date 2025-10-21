import { ExchangeProvider, ExchangeRateResponse } from "../../types/exchange";

export class FawazMirrorProvider implements ExchangeProvider {
  name = "fawaz_mirror";
  private baseUrl: string;

  constructor(
    baseUrl: string = process.env.RATE_API_BASE_FAWAZ ||
      "https://cdn.jsdelivr.net/gh/fawazahmed0/currency-api@1/latest/currencies"
  ) {
    this.baseUrl = baseUrl;
  }

  async fetchRates(
    base: string,
    symbols: string[]
  ): Promise<ExchangeRateResponse> {
    try {
      const url = `${this.baseUrl}/${base.toLowerCase()}.json`;

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);

      const response = await fetch(url, {
        signal: controller.signal,
        headers: {
          Accept: "application/json",
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();

      // Filter rates to only include requested symbols
      const rates: Record<string, number> = {};
      for (const [symbol, rate] of Object.entries(
        data[base.toLowerCase()] || {}
      )) {
        const upperSymbol = symbol.toUpperCase();
        if (symbols.includes(upperSymbol)) {
          rates[upperSymbol] = Number(rate);
        }
      }

      return {
        base: base.toUpperCase(),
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
