import { useState } from "react";
import { ChevronLeft, ChevronRight, Download, Filter } from "lucide-react";
import { Transaction } from "../lib/api";
import {
  formatCurrency,
  formatDateTime,
  formatRelativeTime,
} from "../lib/format";

interface DataTableProps {
  transactions: Transaction[];
  total: number;
  page: number;
  limit: number;
  onPageChange: (page: number) => void;
  onExport?: () => void;
  isLoading?: boolean;
}

export default function DataTable({
  transactions,
  total,
  page,
  limit,
  onPageChange,
  onExport,
  isLoading = false,
}: DataTableProps) {
  const [showFilters, setShowFilters] = useState(false);

  const totalPages = Math.ceil(total / limit);

  const formatStatus = (status: string) => {
    switch (status) {
      case "success":
        return <span className="badge-success">Success</span>;
      case "failed":
        return <span className="badge-error">Failed</span>;
      default:
        return <span className="badge-info">{status}</span>;
    }
  };

  const formatMode = (mode: string) => {
    switch (mode) {
      case "online":
        return <span className="badge-success">Online</span>;
      case "offline":
        return <span className="badge-warning">Offline</span>;
      default:
        return <span className="badge-info">{mode}</span>;
    }
  };

  if (isLoading) {
    return (
      <div className="card">
        <div className="animate-pulse">
          <div className="h-4 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold">
          Transactions ({total.toLocaleString()})
        </h3>

        <div className="flex space-x-2">
          {onExport && (
            <button
              onClick={onExport}
              className="btn-outline flex items-center"
            >
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </button>
          )}

          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-outline flex items-center"
          >
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </button>
        </div>
      </div>

      {showFilters && (
        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">
            Filter functionality will be implemented here
          </p>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 font-medium text-gray-700">
                Date
              </th>
              <th className="text-left py-3 px-4 font-medium text-gray-700">
                Pair
              </th>
              <th className="text-right py-3 px-4 font-medium text-gray-700">
                Amount From
              </th>
              <th className="text-right py-3 px-4 font-medium text-gray-700">
                Rate
              </th>
              <th className="text-right py-3 px-4 font-medium text-gray-700">
                Final Amount
              </th>
              <th className="text-right py-3 px-4 font-medium text-gray-700">
                Fees
              </th>
              <th className="text-center py-3 px-4 font-medium text-gray-700">
                Status
              </th>
              <th className="text-center py-3 px-4 font-medium text-gray-700">
                Mode
              </th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((transaction) => (
              <tr
                key={transaction.id}
                className="border-b border-gray-100 hover:bg-gray-50"
              >
                <td className="py-3 px-4">
                  <div>
                    <div className="text-sm font-medium">
                      {formatDateTime(transaction.timestamp)}
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatRelativeTime(transaction.timestamp)}
                    </div>
                  </div>
                </td>

                <td className="py-3 px-4">
                  <span className="font-mono text-sm">
                    {transaction.fromCurrency}/{transaction.toCurrency}
                  </span>
                </td>

                <td className="py-3 px-4 text-right">
                  <span className="font-medium">
                    {formatCurrency(
                      transaction.amountFrom,
                      transaction.fromCurrency
                    )}
                  </span>
                </td>

                <td className="py-3 px-4 text-right">
                  <span className="font-mono text-sm">
                    {transaction.rateUsed.toFixed(4)}
                  </span>
                </td>

                <td className="py-3 px-4 text-right">
                  <span className="font-medium text-green-600">
                    {formatCurrency(
                      transaction.finalAmountTo,
                      transaction.toCurrency
                    )}
                  </span>
                </td>

                <td className="py-3 px-4 text-right">
                  <span className="text-red-600">
                    {formatCurrency(
                      transaction.feeTotal,
                      transaction.toCurrency
                    )}
                  </span>
                </td>

                <td className="py-3 px-4 text-center">
                  {formatStatus(transaction.status)}
                </td>

                <td className="py-3 px-4 text-center">
                  {formatMode(transaction.mode)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {transactions.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No transactions found</p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-6">
          <div className="text-sm text-gray-700">
            Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)}{" "}
            of {total} results
          </div>

          <div className="flex space-x-2">
            <button
              onClick={() => onPageChange(page - 1)}
              disabled={page === 1}
              className="btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <span className="px-3 py-2 text-sm">
              Page {page} of {totalPages}
            </span>

            <button
              onClick={() => onPageChange(page + 1)}
              disabled={page === totalPages}
              className="btn-outline disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
