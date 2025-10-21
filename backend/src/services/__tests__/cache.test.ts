import { describe, it, expect, vi, beforeEach } from "vitest";
import { CacheService } from "../cache";
import { promises as fs } from "fs";

// Mock fs
vi.mock("fs", () => ({
  promises: {
    mkdir: vi.fn(),
    writeFile: vi.fn(),
    rename: vi.fn(),
    readFile: vi.fn(),
    unlink: vi.fn(),
  },
}));

// Mock crypto
vi.mock("crypto", () => ({
  createHash: () => ({
    update: vi.fn().mockReturnThis(),
    digest: vi.fn().mockReturnValue("test-checksum"),
  }),
}));

describe("CacheService", () => {
  let cacheService: CacheService;
  const mockFs = fs as any;

  beforeEach(() => {
    cacheService = new CacheService();
    vi.clearAllMocks();
  });

  describe("writeCache", () => {
    it("should write cache to file atomically", async () => {
      const response = {
        base: "USD",
        timestamp: new Date().toISOString(),
        rates: { IDR: 15700.12, THB: 37.61 },
        source: "exchangerate_host",
        success: true,
      };

      await cacheService.writeCache(response);

      expect(mockFs.mkdir).toHaveBeenCalledWith("data", { recursive: true });
      expect(mockFs.writeFile).toHaveBeenCalled();
      expect(mockFs.rename).toHaveBeenCalled();
    });
  });

  describe("readCache", () => {
    it("should read valid cache from file", async () => {
      const mockCacheData = {
        version: 1,
        base: "USD",
        timestamp: new Date().toISOString(),
        ttl_sec: 300,
        rates: { IDR: 15700.12, THB: 37.61 },
        source: "exchangerate_host",
        checksum: "test-checksum",
      };

      mockFs.readFile.mockResolvedValue(JSON.stringify(mockCacheData));

      const result = await cacheService.readCache("USD");

      expect(result).toEqual(mockCacheData);
    });

    it("should return null for invalid checksum", async () => {
      const mockCacheData = {
        version: 1,
        base: "USD",
        timestamp: new Date().toISOString(),
        ttl_sec: 300,
        rates: { IDR: 15700.12, THB: 37.61 },
        source: "exchangerate_host",
        checksum: "invalid-checksum",
      };

      mockFs.readFile.mockResolvedValue(JSON.stringify(mockCacheData));

      const result = await cacheService.readCache("USD");

      expect(result).toBeNull();
    });

    it("should return null for expired cache", async () => {
      const expiredTimestamp = new Date(Date.now() - 25 * 60 * 60 * 1000); // 25 hours ago
      const mockCacheData = {
        version: 1,
        base: "USD",
        timestamp: expiredTimestamp.toISOString(),
        ttl_sec: 300,
        rates: { IDR: 15700.12, THB: 37.61 },
        source: "exchangerate_host",
        checksum: "test-checksum",
      };

      mockFs.readFile.mockResolvedValue(JSON.stringify(mockCacheData));

      const result = await cacheService.readCache("USD");

      expect(result).toBeNull();
    });

    it("should return null when file does not exist", async () => {
      mockFs.readFile.mockRejectedValue(new Error("ENOENT"));

      const result = await cacheService.readCache("USD");

      expect(result).toBeNull();
    });
  });

  describe("clearCache", () => {
    it("should clear cache file and in-memory cache", async () => {
      await cacheService.clearCache();

      expect(mockFs.unlink).toHaveBeenCalled();
    });
  });
});
