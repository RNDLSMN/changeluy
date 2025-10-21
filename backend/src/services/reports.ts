import { PrismaClient } from "@prisma/client";

export interface ReportFilters {
  fromDate?: Date;
  toDate?: Date;
  fromCurrency?: string;
  toCurrency?: string;
  status?: string;
}

export interface DailyReport {
  date: string;
  transactionCount: number;
  totalVolume: number;
  totalFees: number;
}

export interface CurrencyReport {
  currency: string;
  totalVolume: number;
  transactionCount: number;
  percentage: number;
}

export class ReportsService {
  private prisma: PrismaClient;

  constructor(prisma: PrismaClient) {
    this.prisma = prisma;
  }

  async getDailyReport(filters: ReportFilters = {}): Promise<DailyReport[]> {
    const where = this.buildWhereClause(filters);

    const transactions = await this.prisma.transaction.findMany({
      where,
      select: {
        timestamp: true,
        amountFrom: true,
        finalAmountTo: true,
        feeTotal: true,
      },
      orderBy: { timestamp: "asc" },
    });

    // Group by date
    const dailyData = new Map<
      string,
      {
        transactionCount: number;
        totalVolume: number;
        totalFees: number;
      }
    >();

    for (const tx of transactions) {
      const date = tx.timestamp.toISOString().split("T")[0];

      if (!dailyData.has(date)) {
        dailyData.set(date, {
          transactionCount: 0,
          totalVolume: 0,
          totalFees: 0,
        });
      }

      const dayData = dailyData.get(date)!;
      dayData.transactionCount += 1;
      dayData.totalVolume += Number(tx.amountFrom) + Number(tx.finalAmountTo);
      dayData.totalFees += Number(tx.feeTotal);
    }

    // Convert to array and sort by date
    return Array.from(dailyData.entries())
      .map(([date, data]) => ({
        date,
        transactionCount: data.transactionCount,
        totalVolume: data.totalVolume,
        totalFees: data.totalFees,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  async getCurrencyReport(
    filters: ReportFilters = {}
  ): Promise<CurrencyReport[]> {
    const where = this.buildWhereClause(filters);

    const transactions = await this.prisma.transaction.findMany({
      where,
      select: {
        fromCurrency: true,
        toCurrency: true,
        amountFrom: true,
        finalAmountTo: true,
      },
    });

    // Aggregate by currency
    const currencyData = new Map<
      string,
      {
        totalVolume: number;
        transactionCount: number;
      }
    >();

    for (const tx of transactions) {
      // Add from currency
      if (!currencyData.has(tx.fromCurrency)) {
        currencyData.set(tx.fromCurrency, {
          totalVolume: 0,
          transactionCount: 0,
        });
      }
      const fromData = currencyData.get(tx.fromCurrency)!;
      fromData.totalVolume += Number(tx.amountFrom);
      fromData.transactionCount += 1;

      // Add to currency
      if (!currencyData.has(tx.toCurrency)) {
        currencyData.set(tx.toCurrency, {
          totalVolume: 0,
          transactionCount: 0,
        });
      }
      const toData = currencyData.get(tx.toCurrency)!;
      toData.totalVolume += Number(tx.finalAmountTo);
      toData.transactionCount += 1;
    }

    const totalVolume = Array.from(currencyData.values()).reduce(
      (sum, data) => sum + data.totalVolume,
      0
    );

    return Array.from(currencyData.entries())
      .map(([currency, data]) => ({
        currency,
        totalVolume: data.totalVolume,
        transactionCount: data.transactionCount,
        percentage:
          totalVolume > 0 ? (data.totalVolume / totalVolume) * 100 : 0,
      }))
      .sort((a, b) => b.totalVolume - a.totalVolume);
  }

  async exportTransactionsCSV(filters: ReportFilters = {}): Promise<string> {
    const where = this.buildWhereClause(filters);

    const transactions = await this.prisma.transaction.findMany({
      where,
      orderBy: { timestamp: "desc" },
    });

    // CSV header
    const headers = [
      "ID",
      "Timestamp",
      "From Currency",
      "To Currency",
      "Amount From",
      "Rate Used",
      "Markup %",
      "Fee Flat",
      "Fee %",
      "Gross To",
      "Fee Total",
      "Final Amount To",
      "Provider",
      "Mode",
      "Status",
      "Notes",
    ];

    // CSV rows
    const rows = transactions.map((tx) => [
      tx.id,
      tx.timestamp.toISOString(),
      tx.fromCurrency,
      tx.toCurrency,
      tx.amountFrom.toString(),
      tx.rateUsed.toString(),
      tx.markupPercent.toString(),
      tx.feeFlat.toString(),
      tx.feePercent.toString(),
      tx.grossTo.toString(),
      tx.feeTotal.toString(),
      tx.finalAmountTo.toString(),
      tx.provider,
      tx.mode,
      tx.status,
      tx.notes || "",
    ]);

    // Combine headers and rows
    const csvContent = [headers, ...rows]
      .map((row) => row.map((field) => `"${field}"`).join(","))
      .join("\n");

    return csvContent;
  }

  private buildWhereClause(filters: ReportFilters): any {
    const where: any = {};

    if (filters.fromCurrency) {
      where.fromCurrency = filters.fromCurrency;
    }

    if (filters.toCurrency) {
      where.toCurrency = filters.toCurrency;
    }

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.fromDate || filters.toDate) {
      where.timestamp = {};
      if (filters.fromDate) {
        where.timestamp.gte = filters.fromDate;
      }
      if (filters.toDate) {
        where.timestamp.lte = filters.toDate;
      }
    }

    return where;
  }
}
