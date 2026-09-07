import { useState } from "react";
import { createTransaction } from "../../services/portfolioService";

function AddPortfolioModal({ symbol, price, onClose, onSuccess }) {
  const [quantity, setQuantity] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    const parsedQuantity = Number(quantity);

    if (!parsedQuantity || parsedQuantity <= 0) {
      setError("Please enter a valid quantity.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const transaction = await createTransaction({
        symbol,
        transaction_type: "buy",
        quantity: parsedQuantity,
        price: Number(price),
      });

      onSuccess(transaction);
    } catch (err) {
      setError(
        err.detail ||
          err.message ||
          "Failed to add stock to your portfolio."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">
              Add to Portfolio
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              Add {symbol} to your tracked holdings.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="text-2xl text-slate-400 transition hover:text-white"
            aria-label="Close"
          >
            ×
          </button>
        </div>

        <div className="mb-6 rounded-xl border border-slate-700 bg-slate-800 p-4">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">
              Stock
            </span>

            <span className="font-semibold text-white">
              {symbol}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-slate-400">
              Price
            </span>

            <span className="font-semibold text-emerald-400">
              ${Number(price).toFixed(2)}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <label
            htmlFor="quantity"
            className="mb-2 block text-sm font-medium text-slate-300"
          >
            Quantity
          </label>

          <input
            id="quantity"
            type="number"
            min="0.000001"
            step="any"
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            placeholder="Enter quantity"
            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white placeholder:text-slate-500 outline-none focus:border-emerald-500"
            disabled={loading}
          />

          {error && (
            <p className="mt-3 text-sm text-red-400">
              {error}
            </p>
          )}

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 rounded-lg border border-slate-700 px-4 py-3 font-semibold text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-lg bg-emerald-500 px-4 py-3 font-semibold text-black transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Adding..." : "Add to Portfolio"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddPortfolioModal;