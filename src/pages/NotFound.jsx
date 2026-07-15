import { Link } from "react-router-dom";
import { Home } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
      <div className="text-center">
        <div className="text-[10rem] font-black text-slate-200 dark:text-slate-800 leading-none select-none mb-0">
          404
        </div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white mb-2 -mt-4">
          Page Not Found
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mb-8 max-w-md mx-auto">
          The page you're looking for doesn't exist, has been moved, or is
          temporarily unavailable. Please check the URL or navigate back to the
          dashboard.
        </p>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg text-sm font-medium transition-colors shadow-sm"
        >
          <Home className="w-4 h-4" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
