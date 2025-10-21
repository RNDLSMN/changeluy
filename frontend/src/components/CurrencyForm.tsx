import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Calculator, ArrowRightLeft, Loader2 } from "lucide-react";
import { apiClient, ConversionRequest } from "../lib/api";
import { formatCurrency, formatNumber, getCurrencyName } from "../lib/format";
import FeeBreakdown from "./FeeBreakdown";

const CURRENCIES = ["USD", "IDR", "KHR", "THB", "VND", "USDT"];

export default function CurrencyForm() {
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [toCurrency, setToCurrency] = useState("IDR");
  const [amount, setAmount] = useState("");
  const [feeFlat, setFeeFlat] = useState("");
  const [feePercent, setFeePercent] = useState("");
  const [markupPercent, setMarkupPercent] = useState("");

  const { data: rates } = useQuery({
    queryKey: ["rates", fromCurrency],
    queryFn: () => apiClient.getRates(fromCurrency, [toCurrency]),
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const conversionMutation = useMutation({
    mutationFn: (request: ConversionRequest) => apiClient.convert(request),
    onSuccess: () => {
      // Reset form after successful conversion
      setAmount("");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || parseFloat(amount) <= 0) {
      return;
    }

    const request: ConversionRequest = {
      fromCurrency,
      toCurrency,
      amountFrom: parseFloat(amount),
      options: {
        feeFlat: feeFlat ? parseFloat(feeFlat) : undefined,
        feePercent: feePercent ? parseFloat(feePercent) : undefined,
        markupPercent: markupPercent ? parseFloat(markupPercent) : undefined,
      },
    };

    conversionMutation.mutate(request);
  };

  const swapCurrencies = () => {
    setFromCurrency(toCurrency);
    setToCurrency(fromCurrency);
    setAmount("");
  };

  const currentRate = rates?.rates[toCurrency] || 0;

  return (
    <div className="card">
      <div className="flex items-center mb-6">
        <Calculator className="h-6 w-6 text-primary-600 mr-2" />
        <h2 className="text-xl font-semibold">Currency Converter</h2>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Currency Selection */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              From Currency
            </label>
            <select
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
              className="input"
            >
              {CURRENCIES.map((currency) => (
                <option key={currency} value={currency}>
                  {currency} - {getCurrencyName(currency)}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-center">
            <button
              type="button"
              onClick={swapCurrencies}
              className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              <ArrowRightLeft className="h-5 w-5 text-gray-600" />
            </button>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              To Currency
            </label>
            <select
              value={toCurrency}
              onChange={(e) => setToCurrency(e.target.value)}
              className="input"
            >
              {CURRENCIES.map((currency) => (
                <option key={currency} value={currency}>
                  {currency} - {getCurrencyName(currency)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Amount Input */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Amount
          </label>
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount"
            step="0.01"
            min="0"
            className="input"
            required
          />
        </div>

        {/* Current Rate Display */}
        {currentRate > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              Current Rate: 1 {fromCurrency} = {formatNumber(currentRate, 4)}{" "}
              {toCurrency}
            </p>
            {rates?.source && (
              <p className="text-xs text-blue-600 mt-1">
                Source: {rates.source} | Mode:{" "}
                {rates.success ? "online" : "offline"}
              </p>
            )}
          </div>
        )}

        {/* Fee Options */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Flat Fee ({fromCurrency})
            </label>
            <input
              type="number"
              value={feeFlat}
              onChange={(e) => setFeeFlat(e.target.value)}
              placeholder="0.00"
              step="0.01"
              min="0"
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Fee Percentage (%)
            </label>
            <input
              type="number"
              value={feePercent}
              onChange={(e) => setFeePercent(e.target.value)}
              placeholder="0.0"
              step="0.1"
              min="0"
              max="100"
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Markup Percentage (%)
            </label>
            <input
              type="number"
              value={markupPercent}
              onChange={(e) => setMarkupPercent(e.target.value)}
              placeholder="0.0"
              step="0.1"
              min="0"
              max="100"
              className="input"
            />
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={
            conversionMutation.isPending || !amount || parseFloat(amount) <= 0
          }
          className="w-full btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {conversionMutation.isPending ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Converting...
            </>
          ) : (
            "Convert Currency"
          )}
        </button>
      </form>

      {/* Conversion Result */}
      {conversionMutation.isSuccess && conversionMutation.data && (
        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <h3 className="text-lg font-semibold text-green-800 mb-2">
            Conversion Successful!
          </h3>
          <FeeBreakdown
            conversion={conversionMutation.data.conversion}
            fromCurrency={fromCurrency}
            toCurrency={toCurrency}
            amountFrom={parseFloat(amount)}
          />
          <p className="text-sm text-green-600 mt-2">
            Transaction ID: {conversionMutation.data.transaction.id}
          </p>
        </div>
      )}

      {/* Error Display */}
      {conversionMutation.isError && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg">
          <h3 className="text-lg font-semibold text-red-800 mb-2">
            Conversion Failed
          </h3>
          <p className="text-red-600">
            {conversionMutation.error instanceof Error
              ? conversionMutation.error.message
              : "An unexpected error occurred"}
          </p>
        </div>
      )}
    </div>
  );
}
