import { useState } from "react";
import { useNavigate } from "react-router-dom";

import SearchBar from "../components/stocks/SearchBar";
import SearchResults from "../components/stocks/SearchResults";
import { searchStocks } from "../services/stockService";

function HomePage() {
  const navigate = useNavigate();

  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSearch(query) {
    setLoading(true);
    setError("");

    try {
      const results = await searchStocks(query);
      setStocks(results);
    } catch (err) {
      setError(err.detail || "Failed to search stocks.");
      setStocks([]);
    } finally {
      setLoading(false);
    }
  }

  function handleStockClick(stock) {
    navigate(`/stocks/${stock.symbol}`);
  }

  return (
    <div className="min-h-screen bg-[#080b14] p-8 text-white">
      <h1 className="mb-2 text-4xl font-bold">
        Explore Stocks
      </h1>

      <p className="mb-8 text-slate-400">
        Search and discover stocks from markets around the world.
      </p>

      <SearchBar onSearch={handleSearch} />

      {loading && (
        <p className="mb-6 text-emerald-400">
          Searching...
        </p>
      )}

      {error && (
        <p className="mb-6 text-red-500">
          {error}
        </p>
      )}

      {!loading && (
        <SearchResults
          stocks={stocks}
          onStockClick={handleStockClick}
        />
      )}
    </div>
  );
}

export default HomePage;