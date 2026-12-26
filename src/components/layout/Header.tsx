import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Globe, Lock, Mail, Menu, MessageCircle, Phone, X } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useSite } from '../../context/SiteContext';
import { trackEvent } from '../../lib/analytics';

export function Header() {
  const { lang, toggleLang, t } = useLanguage();
  const { settings } = useSite();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/projects', label: t.nav.projects },
    { to: '/gallery', label: t.nav.gallery },
    { to: '/equipments', label: t.nav.equipments },
    { to: '/about', label: t.nav.about },
    { to: '/clients', label: t.nav.clients },
    { to: '/contact', label: t.nav.contact },
  ];

  const waUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    'Hello Road Safety Solutions, I would like to request a road marking quotation.'
  )}`;

  return (
    <header className="sticky top-0 z-40 w-full">
      {/* Top utility bar */}
      <div className="bg-asphalt-900 text-slate-200 text-xs border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <a
              href={`tel:${settings.phoneHref}`}
              onClick={() => trackEvent('phone_click', { location: 'topbar' })}
              className="inline-flex items-center gap-1.5 hover:text-signal-400 transition-colors whitespace-nowrap font-medium"
            >
              <Phone className="w-3.5 h-3.5 text-brand-400" />
              <span>{t.nav.callUs}: {settings.phone}</span>
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="hidden md:inline-flex items-center gap-1.5 hover:text-brand-300 transition-colors truncate"
            >
              <Mail className="w-3.5 h-3.5 text-brand-400" />
              <span className="truncate">{settings.email}</span>
            </a>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent('whatsapp_click', { location: 'topbar' })}
              className="hidden sm:inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 transition-colors font-medium"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{t.nav.whatsapp}</span>
            </a>
            <span className="hidden sm:inline text-white/20">|</span>
            {/* EN / BN Language Toggle */}
            <button
              type="button"
              onClick={toggleLang}
              aria-label="Toggle language between English and Bangla"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold text-white transition-colors cursor-pointer"
            >
              <Globe className="w-3 h-3 text-signal-400" />
              <span>{lang === 'en' ? 'বাংলা' : 'EN'}</span>
            </button>
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1 text-slate-300 hover:text-white transition-colors"
              title="Open Admin Panel"
            >
              <Lock className="w-3 h-3" />
              <span>{t.nav.admin}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main sticky nav */}
      <nav
        className={`transition-all duration-300 border-b ${
          scrolled
            ? 'bg-white/95 backdrop-blur-md shadow-md border-slate-200/80'
            : 'bg-white border-slate-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <img
              src="/assets/logo.png"
              alt={settings.companyName}
              className="h-9 sm:h-11 w-auto object-contain transition-transform group-hover:scale-[1.02]"
            />
          </Link>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'text-brand-700 bg-brand-50 font-semibold'
                      : 'text-slate-700 hover:text-brand-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/contact"
              className="hidden sm:inline-flex items-center justify-center rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 text-sm font-semibold shadow-sm shadow-brand-600/20 transition-all hover:-translate-y-0.5 whitespace-nowrap"
            >
              {t.nav.getEstimate}
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-100 bg-white px-4 py-4 shadow-xl space-y-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `block px-4 py-2.5 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-brand-50 text-brand-700 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 mt-3 border-t border-slate-100 flex flex-col gap-2">
              <Link
                to="/contact"
                className="w-full text-center rounded-xl bg-brand-600 text-white px-4 py-2.5 text-sm font-semibold"
              >
                {t.nav.getEstimate}
              </Link>
              <Link
                to="/admin"
                className="w-full text-center inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 text-slate-700 px-4 py-2.5 text-sm font-medium"
              >
                <Lock className="w-3.5 h-3.5" />
                {t.nav.admin}
              </Link>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
