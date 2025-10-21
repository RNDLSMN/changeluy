import { describe, it, expect, vi, beforeEach } from "vitest";
import { ExchangeService } from "../exchange";
import { ExchangeRateHostProvider } from "../../adapters/exchangeProviders/exchangerate_host";

// Mock the providers
vi.mock("../../adapters/exchangeProviders", () => ({
  ExchangeProviderManager: class MockExchangeProviderManager {
    getPrimaryProvider() {
      return {
        name: "exchangerate_host",
        fetchRates: vi.fn().mockResolvedValue({
          base: "USD",
          timestamp: new Date().toISOString(),
          rates: { IDR: 15700.12, THB: 37.61 },
          source: "exchangerate_host",
          success: true,
        }),
      };
    }
    getFallbackProviders() {
      return [];
    }
  },
}));

// Mock cache service
vi.mock("../cache", () => ({
  CacheService: class MockCacheService {
    async writeCache() {}
    async readCache() {
      return {
        version: 1,
        base: "USD",
        timestamp: new Date().toISOString(),
        ttl_sec: 300,
        rates: { IDR: 15700.12, THB: 37.61 },
        source: "exchangerate_host",
        checksum: "test-checksum",
      };
    }
    getCacheAge() {
      return 120000; // 2 minutes ago
    }
  },
}));

// Mock circuit breaker
vi.mock("../circuitBreaker", () => ({
  CircuitBreaker: class MockCircuitBreaker {
    async execute(operation: () => Promise<any>) {
      return operation();
    }
    getState() {
      return "CLOSED";
    }
    getFailureCount() {
      return 0;
    }
    isOpen() {
      return false;
    }
  },
}));

describe("ExchangeService", () => {
  let exchangeService: ExchangeService;

  beforeEach(() => {
    exchangeService = new ExchangeService();
  });

  describe("getExchangeRates", () => {
    it("should return exchange rates for given base and symbols", async () => {
      const result = await exchangeService.getExchangeRates("USD", [
        "IDR",
        "THB",
      ]);

      expect(result.success).toBe(true);
      expect(result.base).toBe("USD");
      expect(result.rates).toHaveProperty("IDR");
      expect(result.rates).toHaveProperty("THB");
      expect(result.rates.IDR).toBe(15700.12);
      expect(result.rates.THB).toBe(37.61);
    });

    it("should include USDT when base is USD", async () => {
      const result = await exchangeService.getExchangeRates("USD", ["IDR"]);

      expect(result.rates).toHaveProperty("USDT");
      expect(result.rates.USDT).toBe(1.0);
    });
  });

  describe("convertCurrency", () => {
    it("should perform currency conversion with fees", async () => {
      const request = {
        fromCurrency: "USD",
        toCurrency: "IDR",
        amountFrom: 100,
        options: {
          feeFlat: 5,
          feePercent: 0.5,
          markupPercent: 0.2,
        },
      };

      const result = await exchangeService.convertCurrency(request);

      expect(result.rateUsed).toBe(15700.12);
      expect(result.effectiveRate).toBe(15700.12 * 1.002); // With markup
      expect(result.grossTo).toBe(100 * result.effectiveRate);
      expect(result.feeTotal).toBe(5 + result.grossTo * 0.005);
      expect(result.finalAmountTo).toBe(result.grossTo - result.feeTotal);
      expect(result.mode).toBe("online");
    });

    it("should handle conversion without fees", async () => {
      const request = {
        fromCurrency: "USD",
        toCurrency: "IDR",
        amountFrom: 100,
      };

      const result = await exchangeService.convertCurrency(request);

      expect(result.feeTotal).toBe(0);
      expect(result.finalAmountTo).toBe(result.grossTo);
    });
  });

  describe("getCircuitBreakerState", () => {
    it("should return circuit breaker state", () => {
      const state = exchangeService.getCircuitBreakerState();

      expect(state).toHaveProperty("state");
      expect(state).toHaveProperty("failureCount");
      expect(state).toHaveProperty("isOpen");
    });
  });

  describe("getCacheInfo", () => {
    it("should return cache information", () => {
      const cacheInfo = exchangeService.getCacheInfo("USD");

      expect(cacheInfo).toHaveProperty("hasCache");
      expect(cacheInfo).toHaveProperty("cacheAgeSec");
    });
  });
});
