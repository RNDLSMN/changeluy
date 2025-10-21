import { FastifyInstance } from "fastify";
import { ExchangeService } from "../services/exchange";
import { RatesQuerySchema } from "./schemas";

export async function ratesRoutes(fastify: FastifyInstance) {
  const exchangeService = new ExchangeService();

  fastify.get(
    "/rates",
    {
      schema: {
        querystring: RatesQuerySchema,
        response: {
          200: {
            type: "object",
            properties: {
              base: { type: "string" },
              timestamp: { type: "string" },
              rates: { type: "object" },
              source: { type: "string" },
              success: { type: "boolean" },
            },
          },
        },
      },
    },
    async (request, reply) => {
      const { base, symbols } = request.query as any;

      const symbolArray = symbols
        ? symbols.split(",")
        : ["IDR", "KHR", "THB", "VND", "USDT"];

      try {
        const result = await exchangeService.getExchangeRates(
          base,
          symbolArray
        );
        return reply.send(result);
      } catch (error) {
        fastify.log.error(error);
        return reply.status(503).send({
          error: "Exchange rates unavailable",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  );
}
