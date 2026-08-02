import { useState } from "react";

function SearchBar({ onSearch }) {
  const [query, setQuery] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    const trimmedQuery = query.trim();

    if (!trimmedQuery) {
      return;
    }

    onSearch(trimmedQuery);
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="mb-6 flex items-center gap-3"
    >
      <input
        type="text"
        placeholder="Search stocks (AAPL, TSLA, MSFT...)"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-4 py-3 text-white placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none"
      />

      <button
        type="submit"
        className="rounded-lg bg-emerald-500 px-6 py-3 font-semibold text-black transition hover:bg-emerald-400"
      >
        Search
      </button>
    </form>
  );
}

export default SearchBar;