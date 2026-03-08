import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * SearchBar - Hero search input.
 * Navigates to /search?q=... on submit.
 */
const SearchBar = ({ initialValue = '', placeholder = 'Search your imported wallpaper library...' }) => {
  const [query, setQuery] = useState(initialValue);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-xl mx-auto">
      <div className="flex h-14 w-full items-stretch rounded-xl overflow-hidden bg-white dark:bg-slate-900 shadow-2xl border border-slate-200 dark:border-slate-700 focus-within:ring-2 focus-within:ring-primary">
        <div className="flex items-center justify-center pl-4 text-slate-400">
          <span className="material-symbols-outlined">search</span>
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="flex-1 bg-transparent text-slate-900 dark:text-slate-100 placeholder-slate-400 px-3 text-base focus:outline-none"
          aria-label="Search wallpapers"
        />
        <button
          type="submit"
          className="bg-primary hover:bg-primary-dark text-white font-bold px-6 text-sm transition-colors"
        >
          Search
        </button>
      </div>
    </form>
  );
};

export default SearchBar;
