import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Settings,
  RefreshCw,
  Database,
  Wifi,
  WifiOff,
  AlertTriangle,
} from "lucide-react";
import { apiClient } from "../lib/api";

export default function SettingsPage() {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { data: health, refetch: refetchHealth } = useQuery({
    queryKey: ["health"],
    queryFn: apiClient.getHealth,
    refetchInterval: 30000,
  });

  const { data: ratesStatus, refetch: refetchRatesStatus } = useQuery({
    queryKey: ["rates-status"],
    queryFn: apiClient.getRatesStatus,
    refetchInterval: 30000,
  });

  const handleRefreshRates = async () => {
    setIsRefreshing(true);
    try {
      // This would typically call a refresh endpoint
      await refetchRatesStatus();
      await refetchHealth();
    } catch (error) {
      console.error("Failed to refresh rates:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="mt-2 text-gray-600">
          System configuration and status information
        </p>
      </div>

      {/* System Status */}
      <div className="card">
        <div className="flex items-center mb-4">
          <Settings className="h-6 w-6 text-primary-600 mr-2" />
          <h3 className="text-lg font-semibold">System Status</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-700 mb-3">
              Database Connection
            </h4>
            <div className="flex items-center space-x-2">
              <Database
                className={`h-5 w-5 ${
                  health?.db === "ok" ? "text-green-500" : "text-red-500"
                }`}
              />
              <span
                className={`font-medium ${
                  health?.db === "ok" ? "text-green-700" : "text-red-700"
                }`}
              >
                {health?.db === "ok" ? "Connected" : "Disconnected"}
              </span>
            </div>
          </div>

          <div>
            <h4 className="font-medium text-gray-700 mb-3">
              Exchange Rate Provider
            </h4>
            <div className="flex items-center space-x-2">
              {health?.mode === "online" ? (
                <Wifi className="h-5 w-5 text-green-500" />
              ) : (
                <WifiOff className="h-5 w-5 text-yellow-500" />
              )}
              <span
                className={`font-medium ${
                  health?.mode === "online"
                    ? "text-green-700"
                    : "text-yellow-700"
                }`}
              >
                {health?.mode || "Unknown"}
              </span>
            </div>
            <p className="text-sm text-gray-500 mt-1">
              Provider: {health?.provider || "Unknown"}
            </p>
          </div>
        </div>
      </div>

      {/* Exchange Rate Configuration */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <RefreshCw className="h-6 w-6 text-primary-600 mr-2" />
            <h3 className="text-lg font-semibold">
              Exchange Rate Configuration
            </h3>
          </div>

          <button
            onClick={handleRefreshRates}
            disabled={isRefreshing}
            className="btn-primary disabled:opacity-50"
          >
            {isRefreshing ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Refreshing...
              </>
            ) : (
              <>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh Rates
              </>
            )}
          </button>
        </div>

        {ratesStatus && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Base Currency
                </label>
                <p className="text-lg font-semibold">{ratesStatus.base}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Provider
                </label>
                <p className="text-lg font-semibold">{ratesStatus.provider}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Operation Mode
                </label>
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${
                    ratesStatus.mode === "online"
                      ? "bg-green-100 text-green-800"
                      : "bg-yellow-100 text-yellow-800"
                  }`}
                >
                  {ratesStatus.mode === "online" ? (
                    <>
                      <Wifi className="h-3 w-3 mr-1" />
                      Online
                    </>
                  ) : (
                    <>
                      <WifiOff className="h-3 w-3 mr-1" />
                      Offline
                    </>
                  )}
                </span>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cache Age
                </label>
                <p className="text-lg font-semibold">
                  {ratesStatus.cache_age_sec
                    ? `${Math.floor(
                        ratesStatus.cache_age_sec / 60
                      )} minutes ago`
                    : "No cache"}
                </p>
              </div>
            </div>

            {/* Circuit Breaker Status */}
            <div className="border-t pt-4">
              <h4 className="font-medium text-gray-700 mb-3">
                Circuit Breaker Status
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    State
                  </label>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${
                      ratesStatus.circuit_breaker.state === "CLOSED"
                        ? "bg-green-100 text-green-800"
                        : ratesStatus.circuit_breaker.state === "OPEN"
                        ? "bg-red-100 text-red-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {ratesStatus.circuit_breaker.state === "OPEN" && (
                      <AlertTriangle className="h-3 w-3 mr-1" />
                    )}
                    {ratesStatus.circuit_breaker.state}
                  </span>
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    Failure Count
                  </label>
                  <p className="text-lg font-semibold">
                    {ratesStatus.circuit_breaker.failure_count}
                  </p>
                </div>

                <div>
                  <label className="block text-sm text-gray-600 mb-1">
                    Is Open
                  </label>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium ${
                      ratesStatus.circuit_breaker.is_open
                        ? "bg-red-100 text-red-800"
                        : "bg-green-100 text-green-800"
                    }`}
                  >
                    {ratesStatus.circuit_breaker.is_open ? "Yes" : "No"}
                  </span>
                </div>
              </div>
            </div>

            {/* Supported Currencies */}
            <div className="border-t pt-4">
              <h4 className="font-medium text-gray-700 mb-3">
                Supported Currencies
              </h4>
              <div className="flex flex-wrap gap-2">
                {ratesStatus.supported_currencies.map((currency) => (
                  <span
                    key={currency}
                    className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
                  >
                    {currency}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Configuration Information */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">
          Configuration Information
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-medium text-gray-700 mb-3">
              API Configuration
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">API Base URL:</span>
                <span className="font-mono">
                  {import.meta.env.VITE_API_BASE}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Environment:</span>
                <span>{import.meta.env.MODE}</span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-medium text-gray-700 mb-3">Application Info</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Version:</span>
                <span>1.0.0</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Build Date:</span>
                <span>{new Date().toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
