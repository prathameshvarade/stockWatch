import { useState } from "react";
import { useNavigate } from "react-router-dom";

import SearchBar from "../components/stocks/SearchBar";
import SearchResults from "../components/stocks/SearchResults";
import { searchStocks } from "../services/stockService";

const DEFAULT_STOCKS = [
  {
    symbol: "AAPL",
    name: "Apple Inc",
    asset_type: "Equity",
    region: "United States",
    currency: "USD",
    market_open: "09:30",
    market_close: "16:00",
    match_score: 1,
  },
  {
    symbol: "TSLA",
    name: "Tesla Inc",
    asset_type: "Equity",
    region: "United States",
    currency: "USD",
    market_open: "09:30",
    market_close: "16:00",
    match_score: 1,
  },
  {
    symbol: "MSFT",
    name: "Microsoft Corporation",
    asset_type: "Equity",
    region: "United States",
    currency: "USD",
    market_open: "09:30",
    market_close: "16:00",
    match_score: 1,
  },
  {
    symbol: "NVDA",
    name: "NVIDIA Corporation",
    asset_type: "Equity",
    region: "United States",
    currency: "USD",
    market_open: "09:30",
    market_close: "16:00",
    match_score: 1,
  },
  {
    symbol: "AMZN",
    name: "Amazon.com Inc",
    asset_type: "Equity",
    region: "United States",
    currency: "USD",
    market_open: "09:30",
    market_close: "16:00",
    match_score: 1,
  },
  {
    symbol: "RELIANCE.BSE",
    name: "Reliance Industries Ltd",
    asset_type: "Equity",
    region: "India/Bombay",
    currency: "INR",
    market_open: "09:15",
    market_close: "15:30",
    match_score: 1,
  },
];

function HomePage() {
  const navigate = useNavigate();

  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  async function handleSearch(query) {
    setLoading(true);
    setError("");

    try {
      const results = await searchStocks(query);
      setStocks(results);
      setHasSearched(true);
    } catch (err) {
      setError(err.detail || "Failed to search stocks.");
      setStocks([]);
      setHasSearched(true);
    } finally {
      setLoading(false);
    }
  }

  function handleStockClick(stock) {
    navigate(`/stocks/${stock.symbol}`);
  }

  const visibleStocks = hasSearched ? stocks : DEFAULT_STOCKS;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080b14] p-8 text-white">
      {/* Ambient background layers */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* fine grid texture */}
        <div
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "linear-gradient(#2E8FE0 1px, transparent 1px), linear-gradient(90deg, #2E8FE0 1px, transparent 1px)",
            backgroundSize: "44px 44px",
          }}
        />
        {/* soft glow orbs */}
        <div className="absolute -top-40 -left-32 w-[520px] h-[520px] rounded-full bg-[#2E8FE0]/30 blur-[130px]" />
        <div className="absolute top-1/4 -right-40 w-[460px] h-[460px] rounded-full bg-[#2E8FE0]/22 blur-[140px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-[#1B4B6E]/20 blur-[160px]" />
        <div className="absolute -bottom-48 left-1/4 w-[520px] h-[520px] rounded-full bg-[#1B4B6E]/30 blur-[150px]" />
        <div className="absolute -bottom-32 right-1/4 w-[400px] h-[400px] rounded-full bg-[#22D68B]/10 blur-[140px]" />
      </div>

      {/* Page content */}
      <div className="relative">
        <h1 className="mb-2 text-4xl font-bold">Explore Stocks</h1>

        <p className="mb-8 text-slate-400">
          Search and discover stocks from markets around the world.
        </p>

        <SearchBar onSearch={handleSearch} />

        {loading && (
          <p className="mb-6 text-emerald-400">Searching...</p>
        )}

        {error && <p className="mb-6 text-red-500">{error}</p>}

        {!loading && (
          <SearchResults
            stocks={visibleStocks}
            onStockClick={handleStockClick}
          />
        )}
      </div>
    </div>
  );
}

export default HomePage;