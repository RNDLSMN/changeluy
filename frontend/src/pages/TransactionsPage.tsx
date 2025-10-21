import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "../lib/api";
import DataTable from "../components/DataTable";

export default function TransactionsPage() {
  const [page, setPage] = useState(1);
  const [limit] = useState(50);

  const { data: transactions, isLoading } = useQuery({
    queryKey: ["transactions", page, limit],
    queryFn: () => apiClient.getTransactions({ page, limit }),
  });

  const handleExport = async () => {
    try {
      const blob = await apiClient.exportTransactions();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `transactions_${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Export failed:", error);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Transactions</h1>
        <p className="mt-2 text-gray-600">
          View and manage all currency conversion transactions
        </p>
      </div>

      {transactions && (
        <DataTable
          transactions={transactions.transactions}
          total={transactions.total}
          page={transactions.page}
          limit={transactions.limit}
          onPageChange={setPage}
          onExport={handleExport}
          isLoading={isLoading}
        />
      )}
    </div>
  );
}
