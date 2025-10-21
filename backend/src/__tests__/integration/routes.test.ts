import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import buildServer from "../server";

const prisma = new PrismaClient();

describe("API Routes Integration Tests", () => {
  let server: FastifyInstance;

  beforeAll(async () => {
    server = buildServer();
    await server.ready();
  });

  afterAll(async () => {
    await server.close();
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Clean up test data
    await prisma.transaction.deleteMany();
  });

  describe("Health Endpoints", () => {
    it("should return health status", async () => {
      const response = await server.inject({
        method: "GET",
        url: "/health",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty("status", "healthy");
      expect(body).toHaveProperty("timestamp");
    });

    it("should return rates status", async () => {
      const response = await server.inject({
        method: "GET",
        url: "/status/rates",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty("cache");
      expect(body).toHaveProperty("providers");
    });
  });

  describe("Rates Endpoint", () => {
    it("should return exchange rates", async () => {
      const response = await server.inject({
        method: "GET",
        url: "/rates",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty("rates");
      expect(body).toHaveProperty("base");
      expect(body).toHaveProperty("timestamp");
    });

    it("should return rates for specific currencies", async () => {
      const response = await server.inject({
        method: "GET",
        url: "/rates?currencies=USD,IDR",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty("rates");
      expect(body.rates).toHaveProperty("USD");
      expect(body.rates).toHaveProperty("IDR");
    });
  });

  describe("Convert Endpoint", () => {
    it("should convert currency", async () => {
      const response = await server.inject({
        method: "POST",
        url: "/convert",
        payload: {
          fromCurrency: "USD",
          toCurrency: "IDR",
          amount: 100,
        },
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty("result");
      expect(body.result).toHaveProperty("finalAmountTo");
      expect(body.result).toHaveProperty("rateUsed");
    });

    it("should save transaction to database", async () => {
      const response = await server.inject({
        method: "POST",
        url: "/convert",
        payload: {
          fromCurrency: "USD",
          toCurrency: "IDR",
          amount: 100,
        },
      });

      expect(response.statusCode).toBe(200);

      // Check if transaction was saved
      const transactions = await prisma.transaction.findMany();
      expect(transactions).toHaveLength(1);
      expect(transactions[0].fromCurrency).toBe("USD");
      expect(transactions[0].toCurrency).toBe("IDR");
      expect(transactions[0].amountFrom).toBe(100);
    });
  });

  describe("Transactions Endpoint", () => {
    beforeEach(async () => {
      // Create test transactions
      await prisma.transaction.createMany({
        data: [
          {
            fromCurrency: "USD",
            toCurrency: "IDR",
            amountFrom: 100,
            rateUsed: 15000,
            feeTotal: 0,
            finalAmountTo: 1500000,
            provider: "exchangerate.host",
            mode: "online",
            status: "completed",
            providerSnapshot: JSON.stringify({ rates: { IDR: 15000 } }),
          },
          {
            fromCurrency: "IDR",
            toCurrency: "USD",
            amountFrom: 1500000,
            rateUsed: 0.000067,
            feeTotal: 0,
            finalAmountTo: 100,
            provider: "exchangerate.host",
            mode: "online",
            status: "completed",
            providerSnapshot: JSON.stringify({ rates: { USD: 0.000067 } }),
          },
        ],
      });
    });

    it("should return transactions list", async () => {
      const response = await server.inject({
        method: "GET",
        url: "/transactions",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty("transactions");
      expect(body).toHaveProperty("pagination");
      expect(body.transactions).toHaveLength(2);
    });

    it("should return specific transaction", async () => {
      const transactions = await prisma.transaction.findMany();
      const transactionId = transactions[0].id;

      const response = await server.inject({
        method: "GET",
        url: `/transactions/${transactionId}`,
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty("id", transactionId);
      expect(body).toHaveProperty("fromCurrency", "USD");
    });
  });

  describe("Reports Endpoint", () => {
    beforeEach(async () => {
      // Create test transactions for reports
      await prisma.transaction.createMany({
        data: [
          {
            fromCurrency: "USD",
            toCurrency: "IDR",
            amountFrom: 100,
            rateUsed: 15000,
            feeTotal: 5,
            finalAmountTo: 1500000,
            provider: "exchangerate.host",
            mode: "online",
            status: "completed",
            providerSnapshot: JSON.stringify({ rates: { IDR: 15000 } }),
          },
          {
            fromCurrency: "IDR",
            toCurrency: "USD",
            amountFrom: 1500000,
            rateUsed: 0.000067,
            feeTotal: 2.5,
            finalAmountTo: 100,
            provider: "exchangerate.host",
            mode: "online",
            status: "completed",
            providerSnapshot: JSON.stringify({ rates: { USD: 0.000067 } }),
          },
        ],
      });
    });

    it("should return summary report", async () => {
      const response = await server.inject({
        method: "GET",
        url: "/reports/summary",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty("totalTransactions");
      expect(body).toHaveProperty("totalVolume");
      expect(body).toHaveProperty("totalFees");
      expect(body.totalTransactions).toBe(2);
    });

    it("should return daily report", async () => {
      const response = await server.inject({
        method: "GET",
        url: "/reports/daily",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty("daily");
      expect(Array.isArray(body.daily)).toBe(true);
    });

    it("should return currency report", async () => {
      const response = await server.inject({
        method: "GET",
        url: "/reports/currencies",
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty("currencies");
      expect(Array.isArray(body.currencies)).toBe(true);
    });

    it("should export transactions as CSV", async () => {
      const response = await server.inject({
        method: "GET",
        url: "/reports/export",
      });

      expect(response.statusCode).toBe(200);
      expect(response.headers["content-type"]).toContain("text/csv");
      expect(response.body).toContain("id,timestamp,fromCurrency,toCurrency");
    });
  });
});
