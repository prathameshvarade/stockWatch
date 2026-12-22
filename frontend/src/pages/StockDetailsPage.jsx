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
  const [toast, setToast] = useState(null);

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

    setToast(`${symbol} was added to your portfolio successfully.`);

    setTimeout(() => {
      setToast(null);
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

      {/* Toast */}
      {toast && (
        <div className="fixed top-6 right-6 z-[60] animate-[toast-in_0.25s_ease-out]">
          <div className="flex items-center gap-3 rounded-xl border border-emerald-500/30 bg-slate-900/70 px-5 py-4 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.7),0_0_30px_-8px_rgba(34,214,139,0.35)] backdrop-blur-xl">
            <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
              ✓
            </span>
            <p className="text-sm text-slate-100">{toast}</p>
          </div>
        </div>
      )}

      <style>{`
        @keyframes toast-in {
          from { opacity: 0; transform: translateY(-8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Page content */}
      <div className="relative">
        <div className="mb-8">
          <h1 className="text-4xl font-bold">{history.symbol}</h1>

          <p className="mt-2 text-slate-400">
            Last Refreshed: {history.last_refreshed}
          </p>

          <p className="text-slate-500">
            Timezone: {history.timezone}
          </p>
        </div>

        <PriceChart prices={history.prices} />

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <InfoCard title="Open" value={Number(latest.open).toFixed(2)} />
          <InfoCard title="High" value={Number(latest.high).toFixed(2)} />
          <InfoCard title="Low" value={Number(latest.low).toFixed(2)} />
          <InfoCard title="Close" value={Number(latest.close).toFixed(2)} />
          <InfoCard
            title="Volume"
            value={Number(latest.volume).toLocaleString()}
          />
        </div>

        <div className="mt-10">
          <button
            type="button"
            onClick={() => setShowPortfolioModal(true)}
            className="group relative overflow-hidden rounded-lg bg-[#22D68B] px-7 py-3.5 font-bold text-[#06140F] shadow-[0_0_0_1px_rgba(34,214,139,0.15),0_15px_40px_-12px_rgba(34,214,139,0.5)] transition-all hover:brightness-110 active:scale-[0.98]"
          >
            <span className="relative flex items-center gap-2">
              💼 Add to Portfolio
            </span>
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
    </div>
  );
}

function InfoCard({ title, value }) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-900/80 backdrop-blur-sm p-5">
      <p className="text-sm text-slate-400">{title}</p>
      <h2 className="mt-2 text-2xl font-bold">{value}</h2>
    </div>
  );
}

export default StockDetailsPage;