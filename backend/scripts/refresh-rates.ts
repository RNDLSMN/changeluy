#!/usr/bin/env tsx

import { ExchangeService } from "../src/services/exchange";
import { promises as fs } from "fs";
import { join } from "path";

async function refreshRates() {
  try {
    console.log("🔄 Refreshing exchange rates...");

    const exchangeService = new ExchangeService();

    // Get fresh rates from online providers
    const result = await exchangeService.getExchangeRates("USD", [
      "IDR",
      "KHR",
      "THB",
      "VND",
      "USDT",
    ]);

    if (!result.success) {
      throw new Error(`Failed to fetch rates: ${result.error}`);
    }

    console.log("✅ Successfully refreshed rates:");
    console.log(`   Base: ${result.base}`);
    console.log(`   Provider: ${result.source}`);
    console.log(`   Timestamp: ${result.timestamp}`);
    console.log("   Rates:");
    for (const [currency, rate] of Object.entries(result.rates)) {
      console.log(`     ${currency}: ${rate}`);
    }

    console.log("💾 Cache updated successfully");
    process.exit(0);
  } catch (error) {
    console.error(
      "❌ Failed to refresh rates:",
      error instanceof Error ? error.message : error
    );
    process.exit(1);
  }
}

// Run if this file is executed directly
if (require.main === module) {
  refreshRates();
}
