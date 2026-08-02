import StockCard from "./StockCard";

function SearchResults({ stocks, onStockClick }) {
  if (stocks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-700 p-10 text-center text-slate-400">
        <h2 className="text-lg font-semibold">
          No stocks found
        </h2>

        <p className="mt-2">
          Search for a company like AAPL, TSLA, MSFT or RELIANCE.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
      {stocks.map((stock) => (
        <StockCard
          key={stock.symbol}
          stock={stock}
          onClick={onStockClick}
        />
      ))}
    </div>
  );
}

export default SearchResults;