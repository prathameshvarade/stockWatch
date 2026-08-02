function StockCard({ stock, onClick }) {
    return (
      <div
        onClick={() => onClick(stock)}
        className="cursor-pointer rounded-xl border border-slate-700 bg-slate-900 p-5 transition hover:border-emerald-500 hover:bg-slate-800"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">
              {stock.symbol}
            </h2>
  
            <p className="mt-1 text-sm text-slate-400">
              {stock.name}
            </p>
          </div>
  
          <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-semibold text-emerald-400">
            {stock.asset_type}
          </span>
        </div>
  
        <div className="mt-5 grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-slate-500">Region</p>
  
            <p className="text-white">
              {stock.region}
            </p>
          </div>
  
          <div>
            <p className="text-slate-500">Currency</p>
  
            <p className="text-white">
              {stock.currency}
            </p>
          </div>
  
          <div>
            <p className="text-slate-500">Market</p>
  
            <p className="text-white">
              {stock.market_open} - {stock.market_close}
            </p>
          </div>
  
          <div>
            <p className="text-slate-500">Match</p>
  
            <p className="text-emerald-400">
              {(stock.match_score * 100).toFixed(0)}%
            </p>
          </div>
        </div>
      </div>
    );
  }
  
  export default StockCard;