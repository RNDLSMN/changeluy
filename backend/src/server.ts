import Fastify from "fastify";
import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import { PrismaClient } from "@prisma/client";

// Import routes
import { ratesRoutes } from "./routes/rates";
import { convertRoutes } from "./routes/convert";
import { transactionsRoutes } from "./routes/transactions";
import { reportsRoutes } from "./routes/reports";
import { healthRoutes } from "./routes/health";

const fastify = Fastify({
  logger: {
    level: process.env.LOG_LEVEL || "info",
    transport:
      process.env.NODE_ENV === "development"
        ? {
            target: "pino-pretty",
            options: {
              colorize: true,
              translateTime: "HH:MM:ss Z",
              ignore: "pid,hostname",
            },
          }
        : undefined,
  },
});

const prisma = new PrismaClient();

async function build() {
  // Register plugins
  await fastify.register(cors, {
    origin: process.env.CORS_ORIGIN?.split(",") || ["http://localhost:5173"],
    credentials: true,
  });

  await fastify.register(rateLimit, {
    max: 60,
    timeWindow: "1 minute",
  });

  // Register routes
  await fastify.register(ratesRoutes);
  await fastify.register(convertRoutes);
  await fastify.register(transactionsRoutes);
  await fastify.register(reportsRoutes);
  await fastify.register(healthRoutes);

  // Add database to fastify instance
  fastify.decorate("prisma", prisma);

  // Graceful shutdown
  fastify.addHook("onClose", async () => {
    await prisma.$disconnect();
  });
}

async function start() {
  try {
    await build();

    const port = parseInt(process.env.PORT || "8080");
    const host = "0.0.0.0";

    await fastify.listen({ port, host });

    console.log(`🚀 Server running on http://${host}:${port}`);
    console.log(`📊 Health check: http://${host}:${port}/health`);
    console.log(`💱 Exchange rates: http://${host}:${port}/rates`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error("Unhandled Promise Rejection:", err);
  process.exit(1);
});

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
  process.exit(1);
});

// Start server if this file is run directly
if (require.main === module) {
  start();
}

export { fastify, prisma };
