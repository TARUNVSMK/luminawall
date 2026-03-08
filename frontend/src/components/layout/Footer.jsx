import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-bg-light dark:bg-bg-dark mt-auto">
      <div className="max-w-7xl mx-auto px-4 md:px-10 lg:px-20 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 text-primary mb-4">
              <div className="w-7 h-7">
                <svg fill="currentColor" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
                  <path d="M44 4H30.6666V17.3334H17.3334V30.6666H4V44H44V4Z" />
                </svg>
              </div>
              <span className="text-slate-900 dark:text-slate-100 text-xl font-bold tracking-tight">
                LuminaWall
              </span>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-xs">
              The world's most comprehensive library of premium high-definition wallpapers for
              your desktop and mobile devices. Curated with passion for quality.
            </p>
            {/* Social Icons */}
            <div className="flex items-center gap-3 mt-6">
              <button className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-primary hover:bg-primary/10 transition-all">
                <span className="material-symbols-outlined text-base">share</span>
              </button>
              <button className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-primary hover:bg-primary/10 transition-all">
                <span className="material-symbols-outlined text-base">mail</span>
              </button>
              <button className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-primary hover:bg-primary/10 transition-all">
                <span className="material-symbols-outlined text-base">rss_feed</span>
              </button>
            </div>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="text-slate-900 dark:text-slate-100 font-semibold text-sm uppercase tracking-wider mb-4">
              Company
            </h4>
            <ul className="space-y-3">
              {['About Us', 'Terms of Service', 'Privacy Policy', 'Contact Support'].map((item) => (
                <li key={item}>
                  <a
                    href="#"
                    className="text-slate-500 dark:text-slate-400 text-sm hover:text-primary transition-colors"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 text-center">
          <p className="text-slate-400 dark:text-slate-500 text-sm">
            © 2024 LuminaWall Premium Wallpapers. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
