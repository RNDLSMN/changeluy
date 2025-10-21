import { ExchangeProvider } from "../../types/exchange";
import { ExchangeRateHostProvider } from "./exchangerate_host";
import { ExchangeRateApiProvider } from "./exchangerate_api";
import { FawazMirrorProvider } from "./fawaz_mirror";

export class ExchangeProviderManager {
  private providers: Map<string, ExchangeProvider> = new Map();
  private primaryProvider: string;
  private fallbackProviders: string[];

  constructor() {
    this.primaryProvider = process.env.PROVIDER_PRIMARY || "exchangerate_host";
    this.fallbackProviders = [
      process.env.PROVIDER_FALLBACK_1 || "exchangerate_api",
      process.env.PROVIDER_FALLBACK_2 || "fawaz_mirror",
    ];

    // Initialize providers
    this.providers.set("exchangerate_host", new ExchangeRateHostProvider());
    this.providers.set("exchangerate_api", new ExchangeRateApiProvider());
    this.providers.set("fawaz_mirror", new FawazMirrorProvider());
  }

  getProvider(name: string): ExchangeProvider | undefined {
    return this.providers.get(name);
  }

  getPrimaryProvider(): ExchangeProvider | undefined {
    return this.providers.get(this.primaryProvider);
  }

  getFallbackProviders(): ExchangeProvider[] {
    return this.fallbackProviders
      .map((name) => this.providers.get(name))
      .filter(
        (provider): provider is ExchangeProvider => provider !== undefined
      );
  }

  getAllProviders(): ExchangeProvider[] {
    return Array.from(this.providers.values());
  }
}

export {
  ExchangeRateHostProvider,
  ExchangeRateApiProvider,
  FawazMirrorProvider,
};
