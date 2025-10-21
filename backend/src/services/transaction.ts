import { PrismaClient } from "@prisma/client";
import {
  ConversionResult,
  ConversionRequest,
  TransactionRecord,
} from "../types/exchange";

export class TransactionService {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async createTransaction(
    request: ConversionRequest,
    result: ConversionResult,
    status: "success" | "failed" = "success",
    notes?: string
  ): Promise<TransactionRecord> {
    const transaction = await this.prisma.transaction.create({
      data: {
        fromCurrency: request.fromCurrency,
        toCurrency: request.toCurrency,
        amountFrom: request.amountFrom,
        rateUsed: result.rateUsed,
        markupPercent: request.options?.markupPercent || 0,
        feeFlat: request.options?.feeFlat || 0,
        feePercent: request.options?.feePercent || 0,
        grossTo: result.grossTo,
        feeTotal: result.feeTotal,
        finalAmountTo: result.finalAmountTo,
        provider: result.provider,
        mode: result.mode,
        providerSnapshot: {
          rateUsed: result.rateUsed,
          effectiveRate: result.effectiveRate,
          timestamp: result.timestamp,
        },
        status,
        notes,
      },
    });

    return this.mapTransactionToRecord(transaction);
  }

  async getTransactions(
    page: number = 1,
    limit: number = 50,
    filters?: {
      fromCurrency?: string;
      toCurrency?: string;
      fromDate?: Date;
      toDate?: Date;
      status?: string;
    }
  ): Promise<{
    transactions: TransactionRecord[];
    total: number;
    page: number;
    limit: number;
  }> {
    const skip = (page - 1) * limit;

    const where: any = {};

    if (filters?.fromCurrency) {
      where.fromCurrency = filters.fromCurrency;
    }

    if (filters?.toCurrency) {
      where.toCurrency = filters.toCurrency;
    }

    if (filters?.fromDate || filters?.toDate) {
      where.timestamp = {};
      if (filters.fromDate) {
        where.timestamp.gte = filters.fromDate;
      }
      if (filters.toDate) {
        where.timestamp.lte = filters.toDate;
      }
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        skip,
        take: limit,
        orderBy: { timestamp: "desc" },
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return {
      transactions: transactions.map(this.mapTransactionToRecord),
      total,
      page,
      limit,
    };
  }

  async getTransactionById(id: string): Promise<TransactionRecord | null> {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id },
    });

    return transaction ? this.mapTransactionToRecord(transaction) : null;
  }

  async getTransactionSummary(
    fromDate?: Date,
    toDate?: Date,
    currencyPair?: string
  ): Promise<{
    totalTransactions: number;
    totalVolume: Record<string, number>;
    totalFees: number;
    averageRates: Record<string, number>;
  }> {
    const where: any = {};

    if (fromDate || toDate) {
      where.timestamp = {};
      if (fromDate) where.timestamp.gte = fromDate;
      if (toDate) where.timestamp.lte = toDate;
    }

    if (currencyPair) {
      const [from, to] = currencyPair.split("_");
      where.fromCurrency = from;
      where.toCurrency = to;
    }

    const transactions = await this.prisma.transaction.findMany({
      where,
      select: {
        fromCurrency: true,
        toCurrency: true,
        amountFrom: true,
        finalAmountTo: true,
        feeTotal: true,
        rateUsed: true,
      },
    });

    const summary = {
      totalTransactions: transactions.length,
      totalVolume: {} as Record<string, number>,
      totalFees: 0,
      averageRates: {} as Record<string, number>,
    };

    const rateCounts: Record<string, { sum: number; count: number }> = {};

    for (const tx of transactions) {
      // Total volume by currency
      summary.totalVolume[tx.fromCurrency] =
        (summary.totalVolume[tx.fromCurrency] || 0) + Number(tx.amountFrom);
      summary.totalVolume[tx.toCurrency] =
        (summary.totalVolume[tx.toCurrency] || 0) + Number(tx.finalAmountTo);

      // Total fees
      summary.totalFees += Number(tx.feeTotal);

      // Average rates
      const pair = `${tx.fromCurrency}_${tx.toCurrency}`;
      if (!rateCounts[pair]) {
        rateCounts[pair] = { sum: 0, count: 0 };
      }
      rateCounts[pair].sum += Number(tx.rateUsed);
      rateCounts[pair].count += 1;
    }

    // Calculate average rates
    for (const [pair, data] of Object.entries(rateCounts)) {
      summary.averageRates[pair] = data.sum / data.count;
    }

    return summary;
  }

  private mapTransactionToRecord(transaction: any): TransactionRecord {
    return {
      id: transaction.id,
      timestamp: transaction.timestamp,
      fromCurrency: transaction.fromCurrency,
      toCurrency: transaction.toCurrency,
      amountFrom: Number(transaction.amountFrom),
      rateUsed: Number(transaction.rateUsed),
      markupPercent: Number(transaction.markupPercent),
      feeFlat: Number(transaction.feeFlat),
      feePercent: Number(transaction.feePercent),
      grossTo: Number(transaction.grossTo),
      feeTotal: Number(transaction.feeTotal),
      finalAmountTo: Number(transaction.finalAmountTo),
      provider: transaction.provider,
      mode: transaction.mode,
      providerSnapshot: transaction.providerSnapshot,
      status: transaction.status,
      notes: transaction.notes,
    };
  }
}
