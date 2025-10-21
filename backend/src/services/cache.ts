import { createHash } from "crypto";
import { promises as fs } from "fs";
import { join } from "path";
import { CacheEntry, ExchangeRateResponse } from "../types/exchange";

export class CacheService {
  private cacheDir: string;
  private cacheFile: string;
  private cacheFileTemp: string;
  private inMemoryCache: Map<string, { data: CacheEntry; expiry: number }> =
    new Map();
  private ttl: number;

  constructor(cacheDir: string = "data", ttl: number = 300) {
    this.cacheDir = cacheDir;
    this.cacheFile = join(cacheDir, "rates-cache.json");
    this.cacheFileTemp = join(cacheDir, "rates-cache.tmp");
    this.ttl = ttl;
  }

  private generateChecksum(data: any): string {
    const jsonString = JSON.stringify(data, Object.keys(data).sort());
    return createHash("sha256").update(jsonString).digest("hex");
  }

  private validateChecksum(entry: CacheEntry): boolean {
    const { checksum, ...dataWithoutChecksum } = entry;
    const expectedChecksum = this.generateChecksum(dataWithoutChecksum);
    return checksum === expectedChecksum;
  }

  async writeCache(response: ExchangeRateResponse): Promise<void> {
    const cacheEntry: CacheEntry = {
      version: 1,
      base: response.base,
      timestamp: response.timestamp,
      ttl_sec: this.ttl,
      rates: response.rates,
      source: response.source,
      checksum: "",
    };

    // Generate checksum after setting all fields
    cacheEntry.checksum = this.generateChecksum(cacheEntry);

    // Ensure cache directory exists
    await fs.mkdir(this.cacheDir, { recursive: true });

    // Atomic write: write to temp file first, then rename
    await fs.writeFile(this.cacheFileTemp, JSON.stringify(cacheEntry, null, 2));
    await fs.rename(this.cacheFileTemp, this.cacheFile);

    // Update in-memory cache
    this.inMemoryCache.set(response.base, {
      data: cacheEntry,
      expiry: Date.now() + this.ttl * 1000,
    });
  }

  async readCache(base: string): Promise<CacheEntry | null> {
    // Check in-memory cache first
    const inMemoryEntry = this.inMemoryCache.get(base);
    if (inMemoryEntry && Date.now() < inMemoryEntry.expiry) {
      return inMemoryEntry.data;
    }

    try {
      const data = await fs.readFile(this.cacheFile, "utf-8");
      const entry: CacheEntry = JSON.parse(data);

      // Validate checksum
      if (!this.validateChecksum(entry)) {
        console.warn("Cache file checksum validation failed, ignoring cache");
        return null;
      }

      // Check if cache is still valid
      const cacheAge = Date.now() - new Date(entry.timestamp).getTime();
      const maxAge = this.getMaxCacheAge();

      if (cacheAge > maxAge) {
        console.warn(
          `Cache is too old (${cacheAge}ms > ${maxAge}ms), ignoring cache`
        );
        return null;
      }

      // Update in-memory cache
      this.inMemoryCache.set(base, {
        data: entry,
        expiry: Date.now() + this.ttl * 1000,
      });

      return entry;
    } catch (error) {
      console.warn("Failed to read cache file:", error);
      return null;
    }
  }

  private getMaxCacheAge(): number {
    const maxAgeHours = parseInt(process.env.FALLBACK_MAX_AGE_HOURS || "24");
    const allowStale = process.env.ALLOW_STALE === "true";

    if (allowStale) {
      return Math.max(maxAgeHours * 60 * 60 * 1000, 72 * 60 * 60 * 1000); // Up to 72 hours if stale allowed
    }

    return maxAgeHours * 60 * 60 * 1000; // Default 24 hours
  }

  getCacheAge(base: string): number | null {
    const inMemoryEntry = this.inMemoryCache.get(base);
    if (inMemoryEntry) {
      return Date.now() - new Date(inMemoryEntry.data.timestamp).getTime();
    }

    try {
      const stats = require("fs").statSync(this.cacheFile);
      return Date.now() - stats.mtime.getTime();
    } catch {
      return null;
    }
  }

  async clearCache(): Promise<void> {
    try {
      await fs.unlink(this.cacheFile);
    } catch {
      // File doesn't exist, that's fine
    }
    this.inMemoryCache.clear();
  }
}
