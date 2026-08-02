import { useEffect, useState } from "react";

import {
  getPortfolioHoldings,
  getPortfolioTransactions,
  createTransaction,
} from "../services/portfolioService";

function PortfolioPage() {
  const [holdings, setHoldings] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    symbol: "",
    transaction_type: "buy",
    quantity: 1,
    price: 1,
  });

  async function loadPortfolio() {
    try {
      const holdingsData = await getPortfolioHoldings();
      const transactionsData = await getPortfolioTransactions();

      setHoldings(holdingsData);
      setTransactions(transactionsData);
    } catch (err) {
      setError(err.detail || "Failed to load portfolio.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPortfolio();
  }, []);

  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    try {
      await createTransaction({
        ...formData,
        quantity: Number(formData.quantity),
        price: Number(formData.price),
      });

      setFormData({
        symbol: "",
        transaction_type: "buy",
        quantity: 1,
        price: 1,
      });

      await loadPortfolio();
    } catch (err) {
      alert(err.detail || "Failed to create transaction.");
    }
  }

  if (loading) {
    return <h1 className="p-6 text-white">Loading Portfolio...</h1>;
  }

  if (error) {
    return <h1 className="p-6 text-red-500">{error}</h1>;
  }

  return (
    <div className="min-h-screen bg-[#080b14] p-8 text-white">
      <h1 className="mb-8 text-3xl font-bold">
        Portfolio
      </h1>

      <form
        onSubmit={handleSubmit}
        className="mb-10 space-y-4 rounded-lg border border-slate-700 bg-slate-900 p-6"
      >
        <h2 className="text-xl font-semibold">
          Add Transaction
        </h2>

        <input
          name="symbol"
          placeholder="Stock Symbol (AAPL)"
          value={formData.symbol}
          onChange={handleChange}
          className="w-full rounded bg-slate-800 p-3"
          required
        />

        <select
          name="transaction_type"
          value={formData.transaction_type}
          onChange={handleChange}
          className="w-full rounded bg-slate-800 p-3"
        >
          <option value="buy">Buy</option>
          <option value="sell">Sell</option>
        </select>

        <input
          name="quantity"
          type="number"
          min="1"
          value={formData.quantity}
          onChange={handleChange}
          className="w-full rounded bg-slate-800 p-3"
          required
        />

        <input
          name="price"
          type="number"
          step="0.01"
          min="0"
          value={formData.price}
          onChange={handleChange}
          className="w-full rounded bg-slate-800 p-3"
          required
        />

        <button
          type="submit"
          className="rounded bg-emerald-500 px-6 py-3 font-semibold text-black transition hover:bg-emerald-400"
        >
          Add Transaction
        </button>
      </form>

      <div className="mb-10">
        <h2 className="mb-3 text-2xl font-semibold">
          Holdings
        </h2>

        <pre className="overflow-x-auto rounded-lg bg-slate-900 p-5">
          {JSON.stringify(holdings, null, 2)}
        </pre>
      </div>

      <div>
        <h2 className="mb-3 text-2xl font-semibold">
          Transactions
        </h2>

        <pre className="overflow-x-auto rounded-lg bg-slate-900 p-5">
          {JSON.stringify(transactions, null, 2)}
        </pre>
      </div>
    </div>
  );
}

export default PortfolioPage;