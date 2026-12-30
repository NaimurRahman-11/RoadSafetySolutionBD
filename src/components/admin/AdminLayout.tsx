import { useState, type ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  Inbox,
  LayoutDashboard,
  LogOut,
  RotateCcw,
  Settings,
  Wrench,
} from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { dataService, isDemoMode } from '../../lib/dataService';

interface AdminLayoutProps {
  children: ReactNode;
  unreadInquiries?: number;
}

export function AdminLayout({ children, unreadInquiries = 0 }: AdminLayoutProps) {
  const navigate = useNavigate();
  const { notifyDataChanged } = useSite();
  const [resetting, setResetting] = useState(false);

  const handleLogout = async () => {
    await dataService.logout();
    navigate('/admin/login');
  };

  const handleReset = async () => {
    if (!window.confirm('Reset all demo projects, uploaded photos, and inquiries back to the initial 15 projects?')) {
      return;
    }
    setResetting(true);
    try {
      await dataService.resetDemoData();
      notifyDataChanged();
    } finally {
      setResetting(false);
    }
  };

  const links = [
    { to: '/admin', label: 'Feed & Projects', icon: LayoutDashboard, end: true },
    { to: '/admin/equipments', label: 'Equipments', icon: Wrench },
    { to: '/admin/inquiries', label: 'Inquiries', icon: Inbox, badge: unreadInquiries },
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link to="/admin" className="flex items-center gap-2 shrink-0">
              <img src="/assets/icon.png" alt="RSS" className="w-8 h-8 rounded-lg object-contain" />
              <span className="font-extrabold text-asphalt-900 hidden sm:inline">RSS Admin</span>
            </Link>
            {isDemoMode && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                Demo Mode · Browser Storage
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isDemoMode && (
              <button
                type="button"
                onClick={handleReset}
                disabled={resetting}
                title="Restore original 15 demo projects"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 hover:bg-amber-50 hover:border-amber-300 text-slate-700 px-2.5 py-1.5 text-xs font-semibold transition-colors"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${resetting ? 'animate-spin' : ''}`} />
                <span className="hidden md:inline">Reset Demo</span>
              </button>
            )}
            <Link
              to="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 hover:bg-brand-50 hover:text-brand-700 text-slate-700 px-2.5 py-1.5 text-xs font-semibold transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 hover:bg-red-50 hover:text-red-700 text-slate-700 px-2.5 py-1.5 text-xs font-semibold transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>

        {/* Sub navigation bar */}
        <div className="border-t border-slate-100 bg-slate-50/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center gap-1 overflow-x-auto">
            {links.map(({ to, label, icon: Icon, end, badge }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 transition-colors whitespace-nowrap ${
                    isActive
                      ? 'border-brand-600 text-brand-700 bg-white'
                      : 'border-transparent text-slate-600 hover:text-asphalt-900'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
                {typeof badge === 'number' && badge > 0 && (
                  <span className="rounded-full bg-red-500 text-white px-1.5 py-0.5 text-[10px] font-bold leading-none">
                    {badge}
                  </span>
                )}
              </NavLink>
            ))}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
