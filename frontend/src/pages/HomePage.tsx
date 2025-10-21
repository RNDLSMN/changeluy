import { useQuery } from "@tanstack/react-query";
import { TrendingUp, TrendingDown, DollarSign, Activity } from "lucide-react";
import { apiClient } from "../lib/api";
import CurrencyForm from "../components/CurrencyForm";
import { formatCurrency, formatNumber } from "../lib/format";

export default function HomePage() {
  const { data: rates, isLoading: ratesLoading } = useQuery({
    queryKey: ["rates", "USD"],
    queryFn: () =>
      apiClient.getRates("USD", ["IDR", "KHR", "THB", "VND", "USDT"]),
    refetchInterval: 30000,
  });

  const { data: summary } = useQuery({
    queryKey: ["summary"],
    queryFn: () => apiClient.getReportSummary(),
  });

  const { data: health } = useQuery({
    queryKey: ["health"],
    queryFn: apiClient.getHealth,
    refetchInterval: 30000,
  });

  const currencies = [
    { code: "IDR", name: "Indonesian Rupiah" },
    { code: "KHR", name: "Cambodian Riel" },
    { code: "THB", name: "Thai Baht" },
    { code: "VND", name: "Vietnamese Dong" },
    { code: "USDT", name: "Tether USD" },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Welcome to CurrencyRatePro
        </h1>
        <p className="mt-2 text-gray-600">
          Real-time currency conversion with offline fallback and transaction
          tracking
        </p>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Activity className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">System Status</p>
              <p className="text-lg font-semibold text-gray-900">
                {health?.mode === "online" ? "Online" : "Offline"}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">
                Total Transactions
              </p>
              <p className="text-lg font-semibold text-gray-900">
                {summary?.totalTransactions?.toLocaleString() || "0"}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Volume</p>
              <p className="text-lg font-semibold text-gray-900">
                {summary?.totalVolume
                  ? formatCurrency(
                      Object.values(summary.totalVolume).reduce(
                        (a, b) => a + b,
                        0
                      ),
                      "USD"
                    )
                  : "$0"}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-orange-100 rounded-lg">
              <TrendingDown className="h-6 w-6 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Fees</p>
              <p className="text-lg font-semibold text-gray-900">
                {formatCurrency(summary?.totalFees || 0, "USD")}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Currency Converter */}
        <div>
          <CurrencyForm />
        </div>

        {/* Current Rates */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">
            Current Exchange Rates (USD Base)
          </h3>

          {ratesLoading ? (
            <div className="animate-pulse space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-gray-200 rounded"></div>
              ))}
            </div>
          ) : rates?.success ? (
            <div className="space-y-3">
              {currencies.map((currency) => {
                const rate = rates.rates[currency.code];
                return (
                  <div
                    key={currency.code}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <div className="font-medium">{currency.code}</div>
                      <div className="text-sm text-gray-600">
                        {currency.name}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-semibold">
                        {rate ? formatNumber(rate, 4) : "N/A"}
                      </div>
                      <div className="text-xs text-gray-500">
                        {rates.source} • {rates.success ? "online" : "offline"}
                      </div>
                    </div>
                  </div>
                );
              })}

              <div className="mt-4 pt-4 border-t border-gray-200">
                <div className="text-xs text-gray-500">
                  Last updated: {new Date(rates.timestamp).toLocaleString()}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500">Unable to load exchange rates</p>
              <p className="text-sm text-gray-400 mt-1">
                {rates?.error || "Please try again later"}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions Preview */}
      {summary && summary.totalTransactions > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Transaction Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-medium text-gray-700 mb-2">Average Rates</h4>
              <div className="space-y-1">
                {Object.entries(summary.averageRates)
                  .slice(0, 3)
                  .map(([pair, rate]) => (
                    <div key={pair} className="flex justify-between text-sm">
                      <span className="text-gray-600">{pair}</span>
                      <span className="font-mono">{rate.toFixed(4)}</span>
                    </div>
                  ))}
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-700 mb-2">
                Volume by Currency
              </h4>
              <div className="space-y-1">
                {Object.entries(summary.totalVolume)
                  .slice(0, 3)
                  .map(([currency, volume]) => (
                    <div
                      key={currency}
                      className="flex justify-between text-sm"
                    >
                      <span className="text-gray-600">{currency}</span>
                      <span className="font-mono">
                        {formatCurrency(volume, currency)}
                      </span>
                    </div>
                  ))}
              </div>
            </div>

            <div>
              <h4 className="font-medium text-gray-700 mb-2">Statistics</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Transactions:</span>
                  <span>{summary.totalTransactions.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Total Fees:</span>
                  <span>{formatCurrency(summary.totalFees, "USD")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
