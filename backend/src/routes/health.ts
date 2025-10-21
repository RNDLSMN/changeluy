import { FastifyInstance } from "fastify";
import { PrismaClient } from "@prisma/client";
import { ExchangeService } from "../services/exchange";

export async function healthRoutes(fastify: FastifyInstance) {
  const prisma = new PrismaClient();
  const exchangeService = new ExchangeService();

  fastify.get("/health", async (request, reply) => {
    try {
      // Check database connection
      await prisma.$queryRaw`SELECT 1`;
      const dbStatus = "ok";

      // Get exchange service info
      const cbState = exchangeService.getCircuitBreakerState();
      const cacheInfo = exchangeService.getCacheInfo();

      const provider = cbState.isOpen
        ? exchangeService.getCircuitBreakerState().state
        : "exchangerate_host";
      const mode = cacheInfo.hasCache && cbState.isOpen ? "offline" : "online";

      return reply.send({
        status: "ok",
        db: dbStatus,
        provider,
        mode,
        cache_age_sec: cacheInfo.cacheAgeSec,
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(503).send({
        status: "error",
        db: "error",
        provider: "unknown",
        mode: "offline",
        cache_age_sec: null,
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  });

  fastify.get("/status/rates", async (request, reply) => {
    try {
      const cbState = exchangeService.getCircuitBreakerState();
      const cacheInfo = exchangeService.getCacheInfo();

      return reply.send({
        base: "USD",
        provider: cbState.isOpen ? "circuit_breaker_open" : "exchangerate_host",
        mode: cacheInfo.hasCache && cbState.isOpen ? "offline" : "online",
        cache_age_sec: cacheInfo.cacheAgeSec,
        circuit_breaker: {
          state: cbState.state,
          failure_count: cbState.failureCount,
          is_open: cbState.isOpen,
        },
        supported_currencies: ["USD", "IDR", "KHR", "THB", "VND", "USDT"],
      });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({
        error: "Failed to get rates status",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  });
}
