import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import PriceChart from "../components/stocks/PriceChart";
import { getStockHistory } from "../services/stockService";

function StockDetailsPage() {
  const { symbol } = useParams();

  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadStock() {
      setLoading(true);
      setError("");

      try {
        const data = await getStockHistory(symbol);
        setHistory(data);
      } catch (err) {
        setError(err.detail || "Failed to load stock history.");
      } finally {
        setLoading(false);
      }
    }

    loadStock();
  }, [symbol]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080b14] text-white">
        Loading stock data...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080b14] text-red-500">
        {error}
      </div>
    );
  }

  if (!history) {
    return null;
  }

  const latest = history.prices[history.prices.length - 1];

  return (
    <div className="min-h-screen bg-[#080b14] p-8 text-white">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold">
          {history.symbol}
        </h1>

        <p className="mt-2 text-slate-400">
          Last Refreshed: {history.last_refreshed}
        </p>

        <p className="text-slate-500">
          Timezone: {history.timezone}
        </p>
      </div>

      {/* Chart */}
      <PriceChart prices={history.prices} />

      {/* Overview */}
      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-5">

        <InfoCard title="Open" value={latest.open} />

        <InfoCard title="High" value={latest.high} />

        <InfoCard title="Low" value={latest.low} />

        <InfoCard title="Close" value={latest.close} />

        <InfoCard title="Volume" value={latest.volume.toLocaleString()} />

      </div>

      {/* Buttons */}

      <div className="mt-10 flex gap-4">

        <button
          className="rounded-lg bg-yellow-500 px-6 py-3 font-semibold text-black transition hover:bg-yellow-400"
        >
          ⭐ Add to Watchlist
        </button>

        <button
          className="rounded-lg bg-emerald-500 px-6 py-3 font-semibold text-black transition hover:bg-emerald-400"
        >
          💼 Add to Portfolio
        </button>

      </div>
    </div>
  );
}

function InfoCard({ title, value }) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900 p-5">
      <p className="text-sm text-slate-400">
        {title}
      </p>

      <h2 className="mt-2 text-2xl font-bold">
        {value}
      </h2>
    </div>
  );
}

export default StockDetailsPage;