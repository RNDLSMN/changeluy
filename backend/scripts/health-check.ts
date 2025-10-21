#!/usr/bin/env tsx

import { PrismaClient } from "@prisma/client";
import { ExchangeService } from "../src/services/exchange";
import { CacheService } from "../src/services/cache";

const prisma = new PrismaClient();

interface HealthStatus {
  database: boolean;
  exchangeService: boolean;
  cache: boolean;
  overall: boolean;
  timestamp: string;
}

async function checkHealth(): Promise<HealthStatus> {
  const status: HealthStatus = {
    database: false,
    exchangeService: false,
    cache: false,
    overall: false,
    timestamp: new Date().toISOString(),
  };

  try {
    // Check database connection
    console.log("Checking database connection...");
    await prisma.$queryRaw`SELECT 1`;
    status.database = true;
    console.log("✓ Database connection: OK");
  } catch (error) {
    console.log("✗ Database connection: FAILED");
    console.error(error);
  }

  try {
    // Check exchange service
    console.log("Checking exchange service...");
    const exchangeService = new ExchangeService();
    await exchangeService.getRates(["USD", "IDR"]);
    status.exchangeService = true;
    console.log("✓ Exchange service: OK");
  } catch (error) {
    console.log("✗ Exchange service: FAILED");
    console.error(error);
  }

  try {
    // Check cache service
    console.log("Checking cache service...");
    const cacheService = new CacheService();
    const cache = await cacheService.getCache();
    status.cache = true;
    console.log("✓ Cache service: OK");
    if (cache) {
      console.log(`  Cache age: ${cache.age}ms`);
      console.log(`  Cache stale: ${cache.isStale}`);
    }
  } catch (error) {
    console.log("✗ Cache service: FAILED");
    console.error(error);
  }

  status.overall = status.database && status.exchangeService && status.cache;

  return status;
}

async function main() {
  try {
    console.log("=== CurrencyRatePro Health Check ===\n");

    const status = await checkHealth();

    console.log("\n=== Health Summary ===");
    console.log(`Database: ${status.database ? "✓ OK" : "✗ FAILED"}`);
    console.log(
      `Exchange Service: ${status.exchangeService ? "✓ OK" : "✗ FAILED"}`
    );
    console.log(`Cache Service: ${status.cache ? "✓ OK" : "✗ FAILED"}`);
    console.log(
      `Overall Status: ${status.overall ? "✓ HEALTHY" : "✗ UNHEALTHY"}`
    );

    if (!status.overall) {
      console.log(
        "\n⚠️  System is not healthy. Please check the errors above."
      );
      process.exit(1);
    } else {
      console.log("\n🎉 All systems are healthy!");
      process.exit(0);
    }
  } catch (error) {
    console.error("Health check failed:", error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Run health check if called directly
if (require.main === module) {
  main();
}

export { checkHealth };
