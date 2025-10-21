import { format, formatDistanceToNow } from "date-fns";

export const formatCurrency = (amount: number, currency: string): string => {
  const symbols: Record<string, string> = {
    USD: "$",
    IDR: "Rp",
    KHR: "៛",
    THB: "฿",
    VND: "₫",
    USDT: "USDT",
  };

  const symbol = symbols[currency] || currency;

  // Format with appropriate decimal places
  const decimalPlaces = currency === "JPY" || currency === "KRW" ? 0 : 2;
  const formattedAmount = amount.toLocaleString("en-US", {
    minimumFractionDigits: decimalPlaces,
    maximumFractionDigits: decimalPlaces,
  });

  return `${symbol} ${formattedAmount}`;
};

export const formatNumber = (num: number, decimals: number = 2): string => {
  return num.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
};

export const formatPercentage = (num: number, decimals: number = 2): string => {
  return `${num.toFixed(decimals)}%`;
};

export const formatDate = (date: string | Date): string => {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return format(dateObj, "MMM dd, yyyy");
};

export const formatDateTime = (date: string | Date): string => {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return format(dateObj, "MMM dd, yyyy HH:mm");
};

export const formatRelativeTime = (date: string | Date): string => {
  const dateObj = typeof date === "string" ? new Date(date) : date;
  return formatDistanceToNow(dateObj, { addSuffix: true });
};

export const formatCurrencyPair = (from: string, to: string): string => {
  return `${from}/${to}`;
};

export const parseCurrencyAmount = (input: string): number => {
  // Remove currency symbols and commas
  const cleaned = input.replace(/[^\d.-]/g, "");
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
};

export const validateCurrencyAmount = (amount: number): boolean => {
  return amount > 0 && amount < 1e12; // Reasonable upper limit
};

export const getCurrencyName = (code: string): string => {
  const names: Record<string, string> = {
    USD: "US Dollar",
    IDR: "Indonesian Rupiah",
    KHR: "Cambodian Riel",
    THB: "Thai Baht",
    VND: "Vietnamese Dong",
    USDT: "Tether USD",
  };

  return names[code] || code;
};
