import { ExchangeProvider, ExchangeRateResponse } from "../../types/exchange";

export class ExchangeRateHostProvider implements ExchangeProvider {
  name = "exchangerate_host";
  private baseUrl: string;

  constructor(
    baseUrl: string = process.env.RATE_API_BASE_EXHOST ||
      "https://api.exchangerate.host"
  ) {
    this.baseUrl = baseUrl;
  }

  async fetchRates(
    base: string,
    symbols: string[]
  ): Promise<ExchangeRateResponse> {
    try {
      const symbolsParam = symbols.join(",");
      const url = `${this.baseUrl}/latest?base=${base}&symbols=${symbolsParam}`;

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

      if (!data.success && data.error) {
        throw new Error(`API Error: ${data.error.info || data.error}`);
      }

      // Transform the response to our standard format
      const rates: Record<string, number> = {};
      for (const [symbol, rate] of Object.entries(data.rates || {})) {
        if (symbols.includes(symbol)) {
          rates[symbol] = Number(rate);
        }
      }

      return {
        base: data.base || base,
        timestamp: data.date
          ? new Date(data.date).toISOString()
          : new Date().toISOString(),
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
