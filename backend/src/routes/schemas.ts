import { z } from "zod";

export const ConversionRequestSchema = z.object({
  fromCurrency: z.string().min(1).max(10),
  toCurrency: z.string().min(1).max(10),
  amountFrom: z.number().positive(),
  options: z
    .object({
      feeFlat: z.number().min(0).optional(),
      feePercent: z.number().min(0).max(100).optional(),
      markupPercent: z.number().min(0).max(100).optional(),
    })
    .optional(),
});

export const RatesQuerySchema = z.object({
  base: z.string().min(1).max(10).default("USD"),
  symbols: z.string().optional(),
});

export const TransactionsQuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(100).default(50),
  fromCurrency: z.string().optional(),
  toCurrency: z.string().optional(),
  fromDate: z.coerce.date().optional(),
  toDate: z.coerce.date().optional(),
  status: z.string().optional(),
});

export const ReportsQuerySchema = z.object({
  fromDate: z.coerce.date().optional(),
  toDate: z.coerce.date().optional(),
  fromCurrency: z.string().optional(),
  toCurrency: z.string().optional(),
  status: z.string().optional(),
});

export type ConversionRequestType = z.infer<typeof ConversionRequestSchema>;
export type RatesQueryType = z.infer<typeof RatesQuerySchema>;
export type TransactionsQueryType = z.infer<typeof TransactionsQuerySchema>;
export type ReportsQueryType = z.infer<typeof ReportsQuerySchema>;
