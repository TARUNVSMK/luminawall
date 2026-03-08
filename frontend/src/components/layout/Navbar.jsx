import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMenuOpen(false);
  };

  const getInitials = (username) => {
    if (!username) return '?';
    return username.charAt(0).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-50 flex items-center justify-between px-4 md:px-10 lg:px-20 py-4 border-b border-slate-200 dark:border-slate-800 bg-bg-light/80 dark:bg-bg-dark/80 backdrop-blur-md">
      {/* Left: Logo */}
      <div className="flex items-center gap-3">
        {isAuthenticated && (
          <Link
            to="/favorites"
            className="flex items-center justify-center rounded-xl h-10 w-10 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-primary/20 hover:text-primary transition-all"
            title="My Favorites"
          >
            <span className="material-symbols-outlined text-xl">favorite</span>
          </Link>
        )}

        <Link to="/" className="flex items-center gap-2 text-primary">
          {/* LuminaWall Logo Icon */}
          <div className="w-6 h-6">
            <svg fill="currentColor" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
              <path d="M44 4H30.6666V17.3334H17.3334V30.6666H4V44H44V4Z" />
            </svg>
          </div>
          <h1 className="text-slate-900 dark:text-slate-100 text-xl font-bold tracking-tight">
            LuminaWall
          </h1>
        </Link>
      </div>

      {/* Center: Navigation Links (desktop) */}
      <nav className="hidden md:flex items-center gap-6">
        <Link
          to="/"
          className={`text-sm font-medium transition-colors ${
            location.pathname === '/'
              ? 'text-primary'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          Home
        </Link>
        <Link
          to="/search"
          className={`text-sm font-medium transition-colors ${
            location.pathname === '/search'
              ? 'text-primary'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          Search
        </Link>
        {isAuthenticated && (
          <Link
            to="/favorites"
            className={`text-sm font-medium transition-colors ${
              location.pathname === '/favorites'
                ? 'text-primary'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            Favorites
          </Link>
        )}
      </nav>

      {/* Right: Controls */}
      <div className="flex items-center gap-3">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="flex items-center justify-center rounded-xl h-10 w-10 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-primary/20 hover:text-primary transition-all"
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          <span className="material-symbols-outlined text-xl">
            {isDark ? 'light_mode' : 'dark_mode'}
          </span>
        </button>

        {isAuthenticated ? (
          <div className="relative">
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-primary text-white font-bold text-sm border-2 border-primary/30 hover:border-primary transition-all"
              title="Account"
            >
              {getInitials(user?.username)}
            </button>

            {/* Dropdown Menu */}
            {menuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setMenuOpen(false)}
                />
                <div className="absolute right-0 top-12 z-20 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl py-2 animate-fade-in">
                  <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800">
                    <p className="font-semibold text-slate-900 dark:text-slate-100 text-sm">
                      {user?.username}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {user?.email}
                    </p>
                  </div>
                  <Link
                    to="/favorites"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <span className="material-symbols-outlined text-base">favorite</span>
                    My Favorites
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  >
                    <span className="material-symbols-outlined text-base">logout</span>
                    Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="hidden sm:flex px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:text-primary transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="flex px-4 py-2 bg-primary text-white text-sm font-semibold rounded-xl hover:bg-primary/90 transition-all"
            >
              Sign Up
            </Link>
          </div>
        )}

        {/* Mobile menu button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex md:hidden items-center justify-center rounded-xl h-10 w-10 bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
        >
          <span className="material-symbols-outlined text-xl">menu</span>
        </button>
      </div>
    </header>
  );
}
