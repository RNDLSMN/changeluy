import { FastifyInstance } from "fastify";
import { TransactionService } from "../services/transaction";
import { PrismaClient } from "@prisma/client";
import { TransactionsQuerySchema } from "./schemas";

export async function transactionsRoutes(fastify: FastifyInstance) {
  const prisma = new PrismaClient();
  const transactionService = new TransactionService(prisma);

  fastify.get(
    "/transactions",
    {
      schema: {
        querystring: TransactionsQuerySchema,
        response: {
          200: {
            type: "object",
            properties: {
              transactions: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    id: { type: "string" },
                    timestamp: { type: "string" },
                    fromCurrency: { type: "string" },
                    toCurrency: { type: "string" },
                    amountFrom: { type: "number" },
                    rateUsed: { type: "number" },
                    markupPercent: { type: "number" },
                    feeFlat: { type: "number" },
                    feePercent: { type: "number" },
                    grossTo: { type: "number" },
                    feeTotal: { type: "number" },
                    finalAmountTo: { type: "number" },
                    provider: { type: "string" },
                    mode: { type: "string" },
                    status: { type: "string" },
                    notes: { type: "string" },
                  },
                },
              },
              total: { type: "number" },
              page: { type: "number" },
              limit: { type: "number" },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const query = request.query as any;
        const result = await transactionService.getTransactions(
          query.page,
          query.limit,
          {
            fromCurrency: query.fromCurrency,
            toCurrency: query.toCurrency,
            fromDate: query.fromDate,
            toDate: query.toDate,
            status: query.status,
          }
        );

        return reply.send(result);
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({
          error: "Failed to fetch transactions",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  );

  fastify.get(
    "/transactions/:id",
    {
      schema: {
        params: {
          type: "object",
          properties: {
            id: { type: "string" },
          },
          required: ["id"],
        },
        response: {
          200: {
            type: "object",
            properties: {
              id: { type: "string" },
              timestamp: { type: "string" },
              fromCurrency: { type: "string" },
              toCurrency: { type: "string" },
              amountFrom: { type: "number" },
              rateUsed: { type: "number" },
              markupPercent: { type: "number" },
              feeFlat: { type: "number" },
              feePercent: { type: "number" },
              grossTo: { type: "number" },
              feeTotal: { type: "number" },
              finalAmountTo: { type: "number" },
              provider: { type: "string" },
              mode: { type: "string" },
              status: { type: "string" },
              notes: { type: "string" },
            },
          },
        },
      },
    },
    async (request, reply) => {
      try {
        const { id } = request.params as any;
        const transaction = await transactionService.getTransactionById(id);

        if (!transaction) {
          return reply.status(404).send({
            error: "Transaction not found",
          });
        }

        return reply.send(transaction);
      } catch (error) {
        fastify.log.error(error);
        return reply.status(500).send({
          error: "Failed to fetch transaction",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  );
}
