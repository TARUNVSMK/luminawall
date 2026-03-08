import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-border-dark mt-20">
    <div className="max-w-7xl mx-auto px-6 md:px-10 py-14">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
        {/* Brand */}
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <svg fill="white" viewBox="0 0 48 48" className="w-5 h-5">
                <path d="M44 4H30.6666V17.3334H17.3334V30.6666H4V44H44V4Z" />
              </svg>
            </div>
            <span className="text-lg font-display font-bold">LuminaWall</span>
          </div>
          <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed max-w-xs">
            The ultimate source for high-quality, free-to-use HD wallpapers. Personalize your screens with beauty.
          </p>
          <div className="flex gap-3 mt-5">
            {['public', 'camera', 'alternate_email'].map((icon) => (
              <a
                key={icon}
                href="#"
                className="w-9 h-9 flex items-center justify-center rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-primary hover:text-white transition-all"
              >
                <span className="material-symbols-outlined text-xl">{icon}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Links */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 mb-4">Explore</h4>
          <nav className="flex flex-col gap-2.5">
            {[
              { label: 'Browse Wallpapers', to: '/' },
              { label: 'Search', to: '/search' },
              { label: 'My Favorites', to: '/favorites' },
            ].map(({ label, to }) => (
              <Link key={to} to={to} className="text-sm text-slate-500 dark:text-slate-400 hover:text-primary transition-colors">
                {label}
              </Link>
            ))}
          </nav>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100 mb-4">Company</h4>
          <nav className="flex flex-col gap-2.5">
            {['About Us', 'Terms of Service', 'Privacy Policy', 'Contact Support'].map((label) => (
              <a key={label} href="#" className="text-sm text-slate-500 dark:text-slate-400 hover:text-primary transition-colors">
                {label}
              </a>
            ))}
          </nav>
        </div>
      </div>

      <div className="border-t border-slate-200 dark:border-border-dark pt-8 text-center">
        <p className="text-slate-400 text-sm">
          © {new Date().getFullYear()} LuminaWall. All rights reserved. High-quality wallpapers for every screen.
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
