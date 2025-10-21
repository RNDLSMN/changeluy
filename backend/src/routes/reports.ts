import { FastifyInstance } from "fastify";
import { ReportsService } from "../services/reports";
import { PrismaClient } from "@prisma/client";
import { ReportsQuerySchema } from "./schemas";

export async function reportsRoutes(fastify: FastifyInstance) {
  const prisma = new PrismaClient();
  const reportsService = new ReportsService(prisma);

  fastify.get(
    "/reports/summary",
    {
      schema: {
        querystring: ReportsQuerySchema,
        response: {
          200: {
            type: "object",
            properties: {
              totalTransactions: { type: "number" },
              totalVolume: { type: "object" },
              totalFees: { type: "number" },
              averageRates: { type: "object" },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const query = request.query as any;
        const summary = await reportsService.getTransactionSummary(
          query.fromDate,
          query.toDate,
          query.fromCurrency && query.toCurrency
            ? `${query.fromCurrency}_${query.toCurrency}`
            : undefined
        );

        return reply.send(summary);
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({
          error: "Failed to generate summary report",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  );

  fastify.get(
    "/reports/daily",
    {
      schema: {
        querystring: ReportsQuerySchema,
        response: {
          200: {
            type: "array",
            items: {
              type: "object",
              properties: {
                date: { type: "string" },
                transactionCount: { type: "number" },
                totalVolume: { type: "number" },
                totalFees: { type: "number" },
              },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const query = request.query as any;
        const dailyReport = await reportsService.getDailyReport({
          fromDate: query.fromDate,
          toDate: query.toDate,
          fromCurrency: query.fromCurrency,
          toCurrency: query.toCurrency,
          status: query.status,
        });

        return reply.send(dailyReport);
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({
          error: "Failed to generate daily report",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  );

  fastify.get(
    "/reports/currencies",
    {
      schema: {
        querystring: ReportsQuerySchema,
        response: {
          200: {
            type: "array",
            items: {
              type: "object",
              properties: {
                currency: { type: "string" },
                totalVolume: { type: "number" },
                transactionCount: { type: "number" },
                percentage: { type: "number" },
              },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const query = request.query as any;
        const currencyReport = await reportsService.getCurrencyReport({
          fromDate: query.fromDate,
          toDate: query.toDate,
          fromCurrency: query.fromCurrency,
          toCurrency: query.toCurrency,
          status: query.status,
        });

        return reply.send(currencyReport);
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({
          error: "Failed to generate currency report",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  );

  fastify.get(
    "/reports/export",
    {
      schema: {
        querystring: ReportsQuerySchema,
      },
    },
    async (request, reply) => {
      try {
        const query = request.query as any;
        const csvContent = await reportsService.exportTransactionsCSV({
          fromDate: query.fromDate,
          toDate: query.toDate,
          fromCurrency: query.fromCurrency,
          toCurrency: query.toCurrency,
          status: query.status,
        });

        const filename = `transactions_${
          new Date().toISOString().split("T")[0]
        }.csv`;

        reply.header("Content-Type", "text/csv");
        reply.header(
          "Content-Disposition",
          `attachment; filename="${filename}"`
        );

        return reply.send(csvContent);
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({
          error: "Failed to export transactions",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  );
}
