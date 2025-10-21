import { FastifyInstance } from "fastify";
import { ExchangeService } from "../services/exchange";
import { TransactionService } from "../services/transaction";
import { PrismaClient } from "@prisma/client";
import { ConversionRequestSchema } from "./schemas";

export async function convertRoutes(fastify: FastifyInstance) {
  const exchangeService = new ExchangeService();
  const prisma = new PrismaClient();
  const transactionService = new TransactionService(prisma);

  fastify.post(
    "/convert",
    {
      schema: {
        body: ConversionRequestSchema,
        response: {
          200: {
            type: "object",
            properties: {
              conversion: {
                type: "object",
                properties: {
                  rateUsed: { type: "number" },
                  effectiveRate: { type: "number" },
                  grossTo: { type: "number" },
                  feeTotal: { type: "number" },
                  finalAmountTo: { type: "number" },
                  provider: { type: "string" },
                  mode: { type: "string" },
                  timestamp: { type: "string" },
                },
              },
              transaction: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  timestamp: { type: "string" },
                  status: { type: "string" },
                },
              },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const conversionRequest = request.body as any;

        // Perform conversion
        const conversionResult = await exchangeService.convertCurrency(
          conversionRequest
        );

        // Save transaction
        const transaction = await transactionService.createTransaction(
          conversionRequest,
          conversionResult,
          "success"
        );

        return reply.send({
          conversion: conversionResult,
          transaction: {
            id: transaction.id,
            timestamp: transaction.timestamp.toISOString(),
            status: transaction.status,
          },
        });
      } catch (error) {
        fastify.log.error(error);

        // Try to save failed transaction if we have the request
        try {
          if (request.body) {
            const conversionRequest = request.body as any;
            await transactionService.createTransaction(
              conversionRequest,
              {
                rateUsed: 0,
                effectiveRate: 0,
                grossTo: 0,
                feeTotal: 0,
                finalAmountTo: 0,
                provider: "unknown",
                mode: "offline",
                timestamp: new Date().toISOString(),
              },
              "failed",
              error instanceof Error ? error.message : "Unknown error"
            );
          }
        } catch (saveError) {
          fastify.log.error("Failed to save failed transaction:", saveError);
        }

        return reply.status(400).send({
          error: "Conversion failed",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  );
}
