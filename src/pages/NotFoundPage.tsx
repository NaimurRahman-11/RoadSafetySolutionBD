import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SEOHead } from '../components/layout/SEOHead';

export function NotFoundPage() {
  return (
    <>
    <SEOHead title="Page Not Found | Road Safety Solutions" noindex />
    <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 py-20 text-center space-y-5">
      <p className="text-7xl font-extrabold text-brand-600">404</p>
      <h1 className="text-2xl sm:text-3xl font-bold text-asphalt-900">Page Not Found</h1>
      <p className="text-slate-600 max-w-md text-sm">
        The page you’re looking for may have moved or no longer exists.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-5 py-2.5 text-sm font-semibold"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Home
      </Link>
    </div>
    </>
  );
}
