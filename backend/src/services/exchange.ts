import { ExchangeProviderManager } from "../adapters/exchangeProviders";
import { CircuitBreaker } from "./circuitBreaker";
import { CacheService } from "./cache";
import {
  ExchangeRateResponse,
  ConversionRequest,
  ConversionResult,
} from "../types/exchange";

export class ExchangeService {
  private providerManager: ExchangeProviderManager;
  private circuitBreaker: CircuitBreaker;
  private cacheService: CacheService;
  private retryDelays = [300, 600]; // Exponential backoff delays in ms

  constructor() {
    this.providerManager = new ExchangeProviderManager();
    this.circuitBreaker = new CircuitBreaker({
      failureThreshold: 3,
      timeout: 2000,
      resetTimeout: parseInt(process.env.CB_OPEN_SEC || "60") * 1000,
    });
    this.cacheService = new CacheService();
  }

  async getExchangeRates(
    base: string = "USD",
    symbols: string[] = ["IDR", "KHR", "THB", "VND", "USDT"]
  ): Promise<ExchangeRateResponse> {
    // Ensure USDT is always included and set to 1.0 for USD base
    if (base === "USD" && !symbols.includes("USDT")) {
      symbols.push("USDT");
    }

    // Try online providers first
    try {
      const onlineResult = await this.fetchFromOnlineProviders(base, symbols);
      if (onlineResult.success) {
        // Cache the successful result
        await this.cacheService.writeCache(onlineResult);
        return onlineResult;
      }
    } catch (error) {
      console.warn("All online providers failed:", error);
    }

    // Fallback to cache
    console.log("Falling back to cache...");
    return this.fetchFromCache(base, symbols);
  }

  private async fetchFromOnlineProviders(
    base: string,
    symbols: string[]
  ): Promise<ExchangeRateResponse> {
    const primaryProvider = this.providerManager.getPrimaryProvider();
    const fallbackProviders = this.providerManager.getFallbackProviders();

    // Try primary provider with retries
    if (primaryProvider) {
      const primaryResult = await this.tryProviderWithRetries(
        primaryProvider,
        base,
        symbols,
        2
      );
      if (primaryResult.success) {
        return primaryResult;
      }
    }

    // Try fallback providers
    for (const provider of fallbackProviders) {
      const result = await this.tryProviderWithRetries(
        provider,
        base,
        symbols,
        1
      );
      if (result.success) {
        return result;
      }
    }

    throw new Error("All online providers failed");
  }

  private async tryProviderWithRetries(
    provider: any,
    base: string,
    symbols: string[],
    maxRetries: number
  ): Promise<ExchangeRateResponse> {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await this.circuitBreaker.execute(() =>
          provider.fetchRates(base, symbols)
        );
      } catch (error) {
        if (attempt === maxRetries) {
          throw error;
        }

        const delay =
          this.retryDelays[Math.min(attempt, this.retryDelays.length - 1)];
        console.log(
          `Provider ${provider.name} failed, retrying in ${delay}ms...`
        );
        await new Promise((resolve) => setTimeout(resolve, delay));
      }
    }

    throw new Error("Max retries exceeded");
  }

  private async fetchFromCache(
    base: string,
    symbols: string[]
  ): Promise<ExchangeRateResponse> {
    const cacheEntry = await this.cacheService.readCache(base);

    if (!cacheEntry) {
      throw new Error(
        "No cached rates available and all online providers failed"
      );
    }

    // Filter rates to only include requested symbols
    const rates: Record<string, number> = {};
    for (const symbol of symbols) {
      if (symbol in cacheEntry.rates) {
        rates[symbol] = cacheEntry.rates[symbol];
      } else if (symbol === "USDT" && base === "USD") {
        rates[symbol] = 1.0; // Default USDT rate
      }
    }

    return {
      base: cacheEntry.base,
      timestamp: cacheEntry.timestamp,
      rates,
      source: cacheEntry.source,
      success: true,
    };
  }

  async convertCurrency(request: ConversionRequest): Promise<ConversionResult> {
    const { fromCurrency, toCurrency, amountFrom, options = {} } = request;

    // Get exchange rates
    const ratesResponse = await this.getExchangeRates(fromCurrency, [
      toCurrency,
    ]);

    if (!ratesResponse.success || !ratesResponse.rates[toCurrency]) {
      throw new Error(
        `Unable to get exchange rate for ${fromCurrency} to ${toCurrency}`
      );
    }

    const rateUsed = ratesResponse.rates[toCurrency];
    const markupPercent = options.markupPercent || 0;
    const feeFlat = options.feeFlat || 0;
    const feePercent = options.feePercent || 0;

    // Calculate conversion
    const effectiveRate = rateUsed * (1 + markupPercent / 100);
    const grossTo = amountFrom * effectiveRate;
    const feeTotal = feeFlat + (feePercent / 100) * grossTo;
    const finalAmountTo = grossTo - feeTotal;

    return {
      rateUsed,
      effectiveRate,
      grossTo,
      feeTotal,
      finalAmountTo,
      provider: ratesResponse.source,
      mode: ratesResponse.source === "cache" ? "offline" : "online",
      timestamp: new Date().toISOString(),
    };
  }

  getCircuitBreakerState() {
    return {
      state: this.circuitBreaker.getState(),
      failureCount: this.circuitBreaker.getFailureCount(),
      isOpen: this.circuitBreaker.isOpen(),
    };
  }

  getCacheInfo(base: string = "USD") {
    const age = this.cacheService.getCacheAge(base);
    return {
      hasCache: age !== null,
      cacheAgeSec: age ? Math.floor(age / 1000) : null,
    };
  }
}
