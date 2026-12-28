import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, Sparkles } from 'lucide-react';
import { SEOHead } from '../../components/layout/SEOHead';
import { dataService, isDemoMode } from '../../lib/dataService';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState(isDemoMode ? 'admin@roadsafetysolutionbd.com' : '');
  const [password, setPassword] = useState(isDemoMode ? 'demo1234' : '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const doLogin = async (em: string, pw: string) => {
    setError('');
    setLoading(true);
    try {
      await dataService.login(em, pw);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    doLogin(email, password);
  };

  return (
    <div className="min-h-[100dvh] bg-asphalt-950 flex flex-col items-center justify-center p-4 safe-pt safe-pb relative overflow-hidden">
      <SEOHead title="Admin Login | Road Safety Solutions" noindex />
      <div className="absolute inset-0 asphalt-grid opacity-40" />
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl p-7 sm:p-9 space-y-6">
        <div className="text-center space-y-2">
          <img
            src="/assets/logo.png"
            alt="Road Safety Solutions"
            className="h-11 w-auto mx-auto object-contain"
          />
          <h1 className="text-2xl font-extrabold text-asphalt-900 pt-2">Admin Portal</h1>
          <p className="text-xs text-slate-500">
            Manage road marking projects, bookmarks, gallery photos & quote inquiries
          </p>
        </div>

        {isDemoMode && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 space-y-3">
            <p className="text-xs text-amber-900 leading-relaxed">
              <strong>Client Demo Mode:</strong> Changes save locally in your browser so you can
              freely test posting projects, compressing photos, and bookmarking highlights.
            </p>
            <button
              type="button"
              onClick={() => doLogin('admin@roadsafetysolutionbd.com', 'demo1234')}
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-asphalt-950 px-4 py-2.5 text-sm font-bold transition-colors shadow-sm"
            >
              <Sparkles className="w-4 h-4" />
              One-Click Demo Admin Login
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500"
            />
          </div>

          {error && <p className="text-xs text-red-600 font-semibold">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-4 py-3 text-sm font-bold transition-colors"
          >
            <Lock className="w-4 h-4" />
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center pt-1">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-brand-700"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Website
          </Link>
        </div>
      </div>
    </div>
  );
}
