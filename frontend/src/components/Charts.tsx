import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import { formatCurrency, formatNumber } from "../lib/format";

interface DailyReport {
  date: string;
  transactionCount: number;
  totalVolume: number;
  totalFees: number;
}

interface CurrencyReport {
  currency: string;
  totalVolume: number;
  transactionCount: number;
  percentage: number;
}

interface ChartsProps {
  dailyReport: DailyReport[];
  currencyReport: CurrencyReport[];
}

const COLORS = [
  "#3b82f6",
  "#ef4444",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#06b6d4",
];

export default function Charts({ dailyReport, currencyReport }: ChartsProps) {
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const formatTooltipValue = (value: number, name: string) => {
    switch (name) {
      case "transactionCount":
        return [`${value}`, "Transactions"];
      case "totalVolume":
        return [formatCurrency(value, "USD"), "Volume"];
      case "totalFees":
        return [formatCurrency(value, "USD"), "Fees"];
      default:
        return [formatNumber(value), name];
    }
  };

  return (
    <div className="space-y-6">
      {/* Daily Transaction Chart */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">
          Daily Transaction Activity
        </h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={dailyReport}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tickFormatter={formatDate} fontSize={12} />
              <YAxis yAxisId="left" fontSize={12} />
              <YAxis yAxisId="right" orientation="right" fontSize={12} />
              <Tooltip
                labelFormatter={(label) => formatDate(label)}
                formatter={formatTooltipValue}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="transactionCount"
                stroke="#3b82f6"
                strokeWidth={2}
                name="transactionCount"
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="totalVolume"
                stroke="#10b981"
                strokeWidth={2}
                name="totalVolume"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Currency Distribution */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">
            Currency Volume Distribution
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={currencyReport}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ currency, percentage }) =>
                    `${currency} (${percentage.toFixed(1)}%)`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="totalVolume"
                >
                  {currencyReport.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [
                    formatCurrency(value as number, "USD"),
                    "Volume",
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Transaction Count by Currency */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">
            Transaction Count by Currency
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={currencyReport}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="currency" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip formatter={(value) => [`${value}`, "Transactions"]} />
                <Bar dataKey="transactionCount" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Currency Volume Table */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Currency Volume Summary</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-700">
                  Currency
                </th>
                <th className="text-right py-3 px-4 font-medium text-gray-700">
                  Total Volume
                </th>
                <th className="text-right py-3 px-4 font-medium text-gray-700">
                  Transactions
                </th>
                <th className="text-right py-3 px-4 font-medium text-gray-700">
                  Percentage
                </th>
              </tr>
            </thead>
            <tbody>
              {currencyReport.map((item, index) => (
                <tr key={item.currency} className="border-b border-gray-100">
                  <td className="py-3 px-4">
                    <div className="flex items-center">
                      <div
                        className="w-3 h-3 rounded-full mr-2"
                        style={{
                          backgroundColor: COLORS[index % COLORS.length],
                        }}
                      />
                      <span className="font-medium">{item.currency}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-right font-medium">
                    {formatCurrency(item.totalVolume, "USD")}
                  </td>
                  <td className="py-3 px-4 text-right">
                    {item.transactionCount.toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className="text-sm text-gray-600">
                      {item.percentage.toFixed(1)}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
