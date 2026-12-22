import { useEffect, useState } from "react";

import {
  getPortfolioHoldings,
  getPortfolioTransactions,
} from "../services/portfolioService";
import { getStockHistory } from "../services/stockService";

function PortfolioPage() {
  const [holdings, setHoldings] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [currentPrices, setCurrentPrices] = useState({});

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadPortfolio() {
      setLoading(true);
      setError("");

      try {
        const [holdingsData, transactionsData] = await Promise.all([
          getPortfolioHoldings(),
          getPortfolioTransactions(),
        ]);

        setHoldings(holdingsData);
        setTransactions(transactionsData);

        const prices = {};

        await Promise.all(
          holdingsData.map(async (holding) => {
            try {
              const history = await getStockHistory(holding.symbol);

              if (history?.prices?.length) {
                const latest =
                  history.prices[history.prices.length - 1];

                prices[holding.symbol] = Number(latest.close);
              }
            } catch (err) {
              console.error(
                `Failed to load price for ${holding.symbol}`,
                err
              );
            }
          })
        );

        setCurrentPrices(prices);
      } catch (err) {
        setError(
          err.detail ||
            err.message ||
            "Failed to load portfolio."
        );
      } finally {
        setLoading(false);
      }
    }

    loadPortfolio();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080b14] text-white">
        Loading portfolio...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080b14] p-8 text-red-400">
        {error}
      </div>
    );
  }

  const portfolioData = holdings.map((holding) => {
    const quantity = Number(holding.quantity);
    const averagePurchasePrice = Number(
      holding.average_purchase_price
    );
    const totalCostBasis = Number(holding.total_cost_basis);

    const currentPrice = currentPrices[holding.symbol] || 0;

    const currentValue = quantity * currentPrice;

    const profitLoss = currentValue - totalCostBasis;

    const profitLossPercent =
      totalCostBasis > 0
        ? (profitLoss / totalCostBasis) * 100
        : 0;

    return {
      ...holding,
      quantity,
      averagePurchasePrice,
      totalCostBasis,
      currentPrice,
      currentValue,
      profitLoss,
      profitLossPercent,
    };
  });

  const investedAmount = portfolioData.reduce(
    (total, holding) => total + holding.totalCostBasis,
    0
  );

  const portfolioValue = portfolioData.reduce(
    (total, holding) => total + holding.currentValue,
    0
  );

  const totalProfitLoss = portfolioValue - investedAmount;

  const totalProfitLossPercent =
    investedAmount > 0
      ? (totalProfitLoss / investedAmount) * 100
      : 0;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080b14] p-8 text-white">
      {/* Ambient background layers */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "linear-gradient(#2E8FE0 1px, transparent 1px), linear-gradient(90deg, #2E8FE0 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        <div className="absolute -top-40 -left-32 w-[520px] h-[520px] rounded-full bg-[#2E8FE0]/30 blur-[130px]" />
        <div className="absolute top-1/4 -right-40 w-[460px] h-[460px] rounded-full bg-[#2E8FE0]/22 blur-[140px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-[#1B4B6E]/20 blur-[160px]" />
        <div className="absolute -bottom-48 left-1/4 w-[520px] h-[520px] rounded-full bg-[#1B4B6E]/30 blur-[150px]" />
        <div className="absolute -bottom-32 right-1/4 w-[400px] h-[400px] rounded-full bg-[#22D68B]/10 blur-[140px]" />
      </div>

      {/* Page content */}
      <div className="relative">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold">
            Portfolio
          </h1>

          <p className="mt-2 text-slate-400">
            Track your investments, performance, and transactions.
          </p>
        </div>

        {/* Summary Cards */}
        <div className="mb-10 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Portfolio Value"
            value={formatCurrency(portfolioValue)}
          />

          <SummaryCard
            title="Invested Amount"
            value={formatCurrency(investedAmount)}
          />

          <SummaryCard
            title="Profit / Loss"
            value={formatCurrency(totalProfitLoss)}
            valueClassName={
              totalProfitLoss >= 0
                ? "text-emerald-400"
                : "text-red-400"
            }
          />

          <SummaryCard
            title="Return"
            value={`${totalProfitLossPercent.toFixed(2)}%`}
            valueClassName={
              totalProfitLossPercent >= 0
                ? "text-emerald-400"
                : "text-red-400"
            }
          />
        </div>

        {/* Holdings */}
        <section className="mb-10">
          <div className="mb-4">
            <h2 className="text-2xl font-bold">
              Holdings
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Your current tracked positions.
            </p>
          </div>

          {portfolioData.length === 0 ? (
            <EmptyState message="You don't have any holdings yet." />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-700 bg-slate-900/80 backdrop-blur-sm">
              <table className="w-full min-w-[900px]">
                <thead className="border-b border-slate-700">
                  <tr className="text-left text-sm text-slate-400">
                    <th className="px-6 py-4">Symbol</th>
                    <th className="px-6 py-4">Quantity</th>
                    <th className="px-6 py-4">Avg. Buy Price</th>
                    <th className="px-6 py-4">Current Price</th>
                    <th className="px-6 py-4">Cost Basis</th>
                    <th className="px-6 py-4">Current Value</th>
                    <th className="px-6 py-4">P/L</th>
                  </tr>
                </thead>

                <tbody>
                  {portfolioData.map((holding) => (
                    <tr
                      key={holding.symbol}
                      className="border-b border-slate-800 last:border-b-0"
                    >
                      <td className="px-6 py-5 font-bold">
                        {holding.symbol}
                      </td>

                      <td className="px-6 py-5">
                        {formatNumber(holding.quantity)}
                      </td>

                      <td className="px-6 py-5">
                        {formatCurrency(
                          holding.averagePurchasePrice
                        )}
                      </td>

                      <td className="px-6 py-5">
                        {holding.currentPrice > 0
                          ? formatCurrency(holding.currentPrice)
                          : "Unavailable"}
                      </td>

                      <td className="px-6 py-5">
                        {formatCurrency(
                          holding.totalCostBasis
                        )}
                      </td>

                      <td className="px-6 py-5">
                        {holding.currentPrice > 0
                          ? formatCurrency(
                              holding.currentValue
                            )
                          : "Unavailable"}
                      </td>

                      <td
                        className={`px-6 py-5 font-semibold ${
                          holding.profitLoss >= 0
                            ? "text-emerald-400"
                            : "text-red-400"
                        }`}
                      >
                        {holding.currentPrice > 0
                          ? `${formatCurrency(
                              holding.profitLoss
                            )} (${holding.profitLossPercent.toFixed(
                              2
                            )}%)`
                          : "Unavailable"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Transactions */}
        <section>
          <div className="mb-4">
            <h2 className="text-2xl font-bold">
              Transactions
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Your portfolio transaction history.
            </p>
          </div>

          {transactions.length === 0 ? (
            <EmptyState message="You don't have any transactions yet." />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-700 bg-slate-900/80 backdrop-blur-sm">
              <table className="w-full min-w-[700px]">
                <thead className="border-b border-slate-700">
                  <tr className="text-left text-sm text-slate-400">
                    <th className="px-6 py-4">Symbol</th>
                    <th className="px-6 py-4">Type</th>
                    <th className="px-6 py-4">Quantity</th>
                    <th className="px-6 py-4">Price</th>
                    <th className="px-6 py-4">Date</th>
                  </tr>
                </thead>

                <tbody>
                  {transactions.map((transaction) => (
                    <tr
                      key={transaction.id}
                      className="border-b border-slate-800 last:border-b-0"
                    >
                      <td className="px-6 py-5 font-bold">
                        {transaction.symbol}
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            transaction.transaction_type ===
                            "buy"
                              ? "bg-emerald-500/10 text-emerald-400"
                              : "bg-red-500/10 text-red-400"
                          }`}
                        >
                          {transaction.transaction_type.toUpperCase()}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        {formatNumber(
                          Number(transaction.quantity)
                        )}
                      </td>

                      <td className="px-6 py-5">
                        {formatCurrency(
                          Number(transaction.price)
                        )}
                      </td>

                      <td className="px-6 py-5 text-slate-400">
                        {formatDate(
                          transaction.transaction_date
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

function SummaryCard({
  title,
  value,
  valueClassName = "text-white",
}) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/80 backdrop-blur-sm p-6">
      <p className="text-sm text-slate-400">
        {title}
      </p>

      <p
        className={`mt-3 text-3xl font-bold ${valueClassName}`}
      >
        {value}
      </p>
    </div>
  );
}

function EmptyState({ message }) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/80 backdrop-blur-sm p-10 text-center">
      <p className="text-slate-400">
        {message}
      </p>
    </div>
  );
}

function formatCurrency(value) {
  return `$${value.toFixed(2)}`;
}

function formatNumber(value) {
  return value.toLocaleString(undefined, {
    maximumFractionDigits: 4,
  });
}

function formatDate(value) {
  if (!value) {
    return "Unknown";
  }

  return new Date(value).toLocaleDateString();
}

export default PortfolioPage;