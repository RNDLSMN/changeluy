import { ConversionResult } from "../lib/api";
import { formatCurrency, formatNumber } from "../lib/format";

interface FeeBreakdownProps {
  conversion: ConversionResult;
  fromCurrency: string;
  toCurrency: string;
  amountFrom: number;
}

export default function FeeBreakdown({
  conversion,
  fromCurrency,
  toCurrency,
  amountFrom,
}: FeeBreakdownProps) {
  const {
    rateUsed,
    effectiveRate,
    grossTo,
    feeTotal,
    finalAmountTo,
    provider,
    mode,
  } = conversion;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div>
          <span className="text-gray-600">Amount From:</span>
          <span className="ml-2 font-medium">
            {formatCurrency(amountFrom, fromCurrency)}
          </span>
        </div>

        <div>
          <span className="text-gray-600">Exchange Rate:</span>
          <span className="ml-2 font-medium">
            1 {fromCurrency} = {formatNumber(rateUsed, 4)} {toCurrency}
          </span>
        </div>

        <div>
          <span className="text-gray-600">Markup Applied:</span>
          <span className="ml-2 font-medium">
            {formatNumber(effectiveRate, 4)} {toCurrency} (effective rate)
          </span>
        </div>

        <div>
          <span className="text-gray-600">Gross Amount:</span>
          <span className="ml-2 font-medium">
            {formatCurrency(grossTo, toCurrency)}
          </span>
        </div>

        <div>
          <span className="text-gray-600">Total Fees:</span>
          <span className="ml-2 font-medium text-red-600">
            -{formatCurrency(feeTotal, toCurrency)}
          </span>
        </div>

        <div>
          <span className="text-gray-600">Final Amount:</span>
          <span className="ml-2 font-medium text-green-600">
            {formatCurrency(finalAmountTo, toCurrency)}
          </span>
        </div>
      </div>

      <div className="pt-3 border-t border-gray-200">
        <div className="flex justify-between items-center text-xs text-gray-500">
          <span>Provider: {provider}</span>
          <span
            className={`px-2 py-1 rounded ${
              mode === "online"
                ? "bg-green-100 text-green-800"
                : "bg-yellow-100 text-yellow-800"
            }`}
          >
            {mode}
          </span>
        </div>
      </div>
    </div>
  );
}
