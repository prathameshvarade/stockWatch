import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

import PriceChart from "../components/stocks/PriceChart";
import AddPortfolioModal from "../components/portfolio/AddPortfolioModal";
import { getStockHistory } from "../services/stockService";

function StockDetailsPage() {
  const { symbol } = useParams();

  const [history, setHistory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showPortfolioModal, setShowPortfolioModal] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    async function loadStock() {
      setLoading(true);
      setError("");

      try {
        const data = await getStockHistory(symbol);
        setHistory(data);
      } catch (err) {
        setError(
          err.detail ||
            err.message ||
            "Failed to load stock history."
        );
      } finally {
        setLoading(false);
      }
    }

    loadStock();
  }, [symbol]);

  function handlePortfolioSuccess() {
    setShowPortfolioModal(false);

    setSuccessMessage(
      `${symbol} was added to your portfolio successfully.`
    );

    setTimeout(() => {
      setSuccessMessage("");
    }, 3000);
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080b14] text-white">
        Loading stock data...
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

  if (!history || !history.prices?.length) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#080b14] text-slate-400">
        No stock data available.
      </div>
    );
  }

  const latest = history.prices[history.prices.length - 1];

  return (
    <div className="min-h-screen bg-[#080b14] p-8 text-white">
      {successMessage && (
        <div className="mb-6 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-emerald-400">
          ✓ {successMessage}
        </div>
      )}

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

      <PriceChart prices={history.prices} />

      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
        <InfoCard
          title="Open"
          value={Number(latest.open).toFixed(2)}
        />

        <InfoCard
          title="High"
          value={Number(latest.high).toFixed(2)}
        />

        <InfoCard
          title="Low"
          value={Number(latest.low).toFixed(2)}
        />

        <InfoCard
          title="Close"
          value={Number(latest.close).toFixed(2)}
        />

        <InfoCard
          title="Volume"
          value={Number(latest.volume).toLocaleString()}
        />
      </div>

      <div className="mt-10">
        <button
          type="button"
          onClick={() => setShowPortfolioModal(true)}
          className="rounded-lg bg-emerald-500 px-6 py-3 font-semibold text-black transition hover:bg-emerald-400"
        >
          💼 Add to Portfolio
        </button>
      </div>

      {showPortfolioModal && (
        <AddPortfolioModal
          symbol={history.symbol}
          price={latest.close}
          onClose={() => setShowPortfolioModal(false)}
          onSuccess={handlePortfolioSuccess}
        />
      )}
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