#!/usr/bin/env tsx

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const sampleTransactions = [
  {
    fromCurrency: "USD",
    toCurrency: "IDR",
    amountFrom: 100,
    rateUsed: 15700.12,
    markupPercent: 0.5,
    feeFlat: 0,
    feePercent: 0.4,
    grossTo: 1577506,
    feeTotal: 6310.024,
    finalAmountTo: 1571195.976,
    provider: "exchangerate_host",
    mode: "online",
    status: "success",
    notes: "Sample transaction 1",
  },
  {
    fromCurrency: "USD",
    toCurrency: "THB",
    amountFrom: 50,
    rateUsed: 37.61,
    markupPercent: 0.2,
    feeFlat: 5,
    feePercent: 0.3,
    grossTo: 1887.8,
    feeTotal: 10.6634,
    finalAmountTo: 1877.1366,
    provider: "exchangerate_host",
    mode: "online",
    status: "success",
    notes: "Sample transaction 2",
  },
  {
    fromCurrency: "IDR",
    toCurrency: "USD",
    amountFrom: 1000000,
    rateUsed: 0.0000637,
    markupPercent: 0.3,
    feeFlat: 0,
    feePercent: 0.5,
    grossTo: 63.7,
    feeTotal: 0.3185,
    finalAmountTo: 63.3815,
    provider: "exchangerate_host",
    mode: "online",
    status: "success",
    notes: "Sample transaction 3",
  },
  {
    fromCurrency: "USD",
    toCurrency: "VND",
    amountFrom: 200,
    rateUsed: 24050.3,
    markupPercent: 0.1,
    feeFlat: 2,
    feePercent: 0.2,
    grossTo: 4810060,
    feeTotal: 9620.12,
    finalAmountTo: 4800439.88,
    provider: "exchangerate_api",
    mode: "online",
    status: "success",
    notes: "Sample transaction 4",
  },
  {
    fromCurrency: "THB",
    toCurrency: "KHR",
    amountFrom: 500,
    rateUsed: 109.5,
    markupPercent: 0.4,
    feeFlat: 0,
    feePercent: 0.6,
    grossTo: 54750,
    feeTotal: 328.5,
    finalAmountTo: 54421.5,
    provider: "fawaz_mirror",
    mode: "online",
    status: "success",
    notes: "Sample transaction 5",
  },
];

async function seedDatabase() {
  try {
    console.log("🌱 Seeding database with sample transactions...");

    // Clear existing transactions
    await prisma.transaction.deleteMany({});
    console.log("🗑️  Cleared existing transactions");

    // Create sample transactions
    for (const tx of sampleTransactions) {
      await prisma.transaction.create({
        data: {
          ...tx,
          timestamp: new Date(
            Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000
          ), // Random time within last week
        },
      });
    }

    console.log(`✅ Created ${sampleTransactions.length} sample transactions`);

    // Display summary
    const count = await prisma.transaction.count();
    console.log(`📊 Total transactions in database: ${count}`);

    const summary = await prisma.transaction.groupBy({
      by: ["fromCurrency", "toCurrency"],
      _count: true,
      _sum: {
        amountFrom: true,
        finalAmountTo: true,
      },
    });

    console.log("📈 Transaction summary:");
    for (const group of summary) {
      console.log(
        `   ${group.fromCurrency} → ${group.toCurrency}: ${group._count} transactions`
      );
    }

    process.exit(0);
  } catch (error) {
    console.error(
      "❌ Failed to seed database:",
      error instanceof Error ? error.message : error
    );
    process.exit(1);
  }
}

// Run if this file is executed directly
if (require.main === module) {
  seedDatabase();
}
