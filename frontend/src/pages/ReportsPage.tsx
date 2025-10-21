import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar, Download, RefreshCw } from "lucide-react";
import { apiClient } from "../lib/api";
import Charts from "../components/Charts";
import { formatCurrency } from "../lib/format";

export default function ReportsPage() {
  const [dateRange, setDateRange] = useState({
    fromDate: "",
    toDate: "",
  });

  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ["summary", dateRange],
    queryFn: () =>
      apiClient.getReportSummary({
        fromDate: dateRange.fromDate || undefined,
        toDate: dateRange.toDate || undefined,
      }),
  });

  const { data: dailyReport, isLoading: dailyLoading } = useQuery({
    queryKey: ["daily-report", dateRange],
    queryFn: () =>
      apiClient.getDailyReport({
        fromDate: dateRange.fromDate || undefined,
        toDate: dateRange.toDate || undefined,
      }),
  });

  const { data: currencyReport, isLoading: currencyLoading } = useQuery({
    queryKey: ["currency-report", dateRange],
    queryFn: () =>
      apiClient.getCurrencyReport({
        fromDate: dateRange.fromDate || undefined,
        toDate: dateRange.toDate || undefined,
      }),
  });

  const handleExport = async () => {
    try {
      const blob = await apiClient.exportTransactions({
        fromDate: dateRange.fromDate || undefined,
        toDate: dateRange.toDate || undefined,
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `transactions_report_${
        new Date().toISOString().split("T")[0]
      }.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Export failed:", error);
    }
  };

  const isLoading = summaryLoading || dailyLoading || currencyLoading;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Reports & Analytics
          </h1>
          <p className="mt-2 text-gray-600">
            Comprehensive insights into your currency conversion activities
          </p>
        </div>

        <div className="flex space-x-2">
          <button
            onClick={handleExport}
            className="btn-outline flex items-center"
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Date Range Filter */}
      <div className="card">
        <div className="flex items-center space-x-4">
          <Calendar className="h-5 w-5 text-gray-400" />
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">From:</label>
            <input
              type="date"
              value={dateRange.fromDate}
              onChange={(e) =>
                setDateRange((prev) => ({ ...prev, fromDate: e.target.value }))
              }
              className="input w-auto"
            />
          </div>
          <div className="flex items-center space-x-2">
            <label className="text-sm font-medium text-gray-700">To:</label>
            <input
              type="date"
              value={dateRange.toDate}
              onChange={(e) =>
                setDateRange((prev) => ({ ...prev, toDate: e.target.value }))
              }
              className="input w-auto"
            />
          </div>
          <button
            onClick={() => setDateRange({ fromDate: "", toDate: "" })}
            className="btn-secondary text-sm"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Transactions
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {summary.totalTransactions.toLocaleString()}
                </p>
              </div>
              <RefreshCw className="h-8 w-8 text-blue-500" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Total Volume
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(
                    Object.values(summary.totalVolume).reduce(
                      (a, b) => a + b,
                      0
                    ),
                    "USD"
                  )}
                </p>
              </div>
              <RefreshCw className="h-8 w-8 text-green-500" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Fees</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(summary.totalFees, "USD")}
                </p>
              </div>
              <RefreshCw className="h-8 w-8 text-red-500" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">
                  Currency Pairs
                </p>
                <p className="text-2xl font-bold text-gray-900">
                  {Object.keys(summary.averageRates).length}
                </p>
              </div>
              <RefreshCw className="h-8 w-8 text-purple-500" />
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      {isLoading ? (
        <div className="space-y-6">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="card">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
                <div className="h-64 bg-gray-200 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      ) : dailyReport && currencyReport ? (
        <Charts dailyReport={dailyReport} currencyReport={currencyReport} />
      ) : (
        <div className="card">
          <div className="text-center py-12">
            <p className="text-gray-500">
              No data available for the selected date range
            </p>
          </div>
        </div>
      )}

      {/* Additional Statistics */}
      {summary && Object.keys(summary.averageRates).length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Average Exchange Rates</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Object.entries(summary.averageRates).map(([pair, rate]) => (
              <div key={pair} className="p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-gray-900">{pair}</span>
                  <span className="font-mono text-lg font-semibold">
                    {rate.toFixed(4)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
