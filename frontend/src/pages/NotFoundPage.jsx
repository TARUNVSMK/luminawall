import { Link } from 'react-router-dom';

const NotFoundPage = () => (
  <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center px-4">
    <div className="text-9xl font-display font-black text-slate-200 dark:text-slate-800 select-none">
      404
    </div>
    <div>
      <h1 className="font-display font-bold text-2xl text-slate-900 dark:text-white mb-2">
        Page not found
      </h1>
      <p className="text-slate-500 dark:text-slate-400">
        The page you're looking for doesn't exist.
      </p>
    </div>
    <Link to="/" className="btn-primary flex items-center gap-2">
      <span className="material-symbols-outlined">home</span>
      Back to Home
    </Link>
  </div>
);

export default NotFoundPage;
