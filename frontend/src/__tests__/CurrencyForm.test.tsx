import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import CurrencyForm from "../components/CurrencyForm";

// Mock the API client
vi.mock("../lib/api", () => ({
  apiClient: {
    getRates: vi.fn().mockResolvedValue({
      base: "USD",
      timestamp: new Date().toISOString(),
      rates: { IDR: 15700.12, THB: 37.61 },
      source: "exchangerate_host",
      success: true,
    }),
    convert: vi.fn().mockResolvedValue({
      conversion: {
        rateUsed: 15700.12,
        effectiveRate: 15750.12,
        grossTo: 1575012,
        feeTotal: 100,
        finalAmountTo: 1574912,
        provider: "exchangerate_host",
        mode: "online",
        timestamp: new Date().toISOString(),
      },
      transaction: {
        id: "test-id",
        timestamp: new Date().toISOString(),
        status: "success",
      },
    }),
  },
}));

const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

const TestWrapper = ({ children }: { children: React.ReactNode }) => {
  const queryClient = createTestQueryClient();
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

describe("CurrencyForm", () => {
  it("renders currency form with all fields", () => {
    render(
      <TestWrapper>
        <CurrencyForm />
      </TestWrapper>
    );

    expect(screen.getByText("Currency Converter")).toBeInTheDocument();
    expect(screen.getByLabelText("From Currency")).toBeInTheDocument();
    expect(screen.getByLabelText("To Currency")).toBeInTheDocument();
    expect(screen.getByLabelText("Amount")).toBeInTheDocument();
    expect(screen.getByLabelText("Flat Fee (USD)")).toBeInTheDocument();
    expect(screen.getByLabelText("Fee Percentage (%)")).toBeInTheDocument();
    expect(screen.getByLabelText("Markup Percentage (%)")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Convert Currency" })
    ).toBeInTheDocument();
  });

  it("allows currency selection", () => {
    render(
      <TestWrapper>
        <CurrencyForm />
      </TestWrapper>
    );

    const fromCurrencySelect = screen.getByLabelText("From Currency");
    const toCurrencySelect = screen.getByLabelText("To Currency");

    expect(fromCurrencySelect).toHaveValue("USD");
    expect(toCurrencySelect).toHaveValue("IDR");
  });

  it("allows amount input", () => {
    render(
      <TestWrapper>
        <CurrencyForm />
      </TestWrapper>
    );

    const amountInput = screen.getByLabelText("Amount");
    fireEvent.change(amountInput, { target: { value: "100" } });

    expect(amountInput).toHaveValue(100);
  });

  it("shows current exchange rate", async () => {
    render(
      <TestWrapper>
        <CurrencyForm />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Current Rate: 1 USD = 15700.12 IDR/)
      ).toBeInTheDocument();
    });
  });

  it("handles form submission", async () => {
    const { apiClient } = await import("../lib/api");

    render(
      <TestWrapper>
        <CurrencyForm />
      </TestWrapper>
    );

    const amountInput = screen.getByLabelText("Amount");
    const submitButton = screen.getByRole("button", {
      name: "Convert Currency",
    });

    fireEvent.change(amountInput, { target: { value: "100" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(apiClient.convert).toHaveBeenCalledWith({
        fromCurrency: "USD",
        toCurrency: "IDR",
        amountFrom: 100,
        options: {
          feeFlat: undefined,
          feePercent: undefined,
          markupPercent: undefined,
        },
      });
    });
  });

  it("displays conversion result after successful conversion", async () => {
    render(
      <TestWrapper>
        <CurrencyForm />
      </TestWrapper>
    );

    const amountInput = screen.getByLabelText("Amount");
    const submitButton = screen.getByRole("button", {
      name: "Convert Currency",
    });

    fireEvent.change(amountInput, { target: { value: "100" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText("Conversion Successful!")).toBeInTheDocument();
      expect(screen.getByText("Transaction ID: test-id")).toBeInTheDocument();
    });
  });
});
