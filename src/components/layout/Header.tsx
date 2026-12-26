import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Globe, Lock, Mail, Menu, Phone, X } from 'lucide-react';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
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

  // Lock background scroll cleanly when mobile drawer is open (iOS + Android)
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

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
    <header className="sticky top-0 z-40 w-full safe-pt bg-asphalt-900">
      {/* Top utility bar */}
      <div className="bg-asphalt-900 text-slate-200 text-xs border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-3">
          <div className="flex items-center gap-4 min-w-0">
            <a
              href={`tel:${settings.phoneHref}`}
              onClick={() => trackEvent('phone_click', { location: 'topbar' })}
              className="inline-flex items-center gap-1.5 hover:text-signal-400 transition-colors whitespace-nowrap font-medium py-1"
            >
              <Phone className="w-3.5 h-3.5 text-brand-400 shrink-0" />
              <span className="hidden xs:inline">{t.nav.callUs}: </span>
              <span>{settings.phone}</span>
            </a>
            <a
              href={`mailto:${settings.email}`}
              className="hidden md:inline-flex items-center gap-1.5 hover:text-brand-300 transition-colors truncate"
            >
              <Mail className="w-3.5 h-3.5 text-brand-400 shrink-0" />
              <span className="truncate">{settings.email}</span>
            </a>
          </div>
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => trackEvent('whatsapp_click', { location: 'topbar' })}
              className="hidden sm:inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 transition-colors font-medium"
            >
              <WhatsAppIcon className="w-3.5 h-3.5" />
              <span>{t.nav.whatsapp}</span>
            </a>
            <span className="hidden sm:inline text-white/20">|</span>
            {/* EN / BN Language Toggle */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={toggleLang}
              aria-label="Toggle language between English and Bangla"
              className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 active:bg-white/25 px-3 py-1 text-[11px] font-semibold text-white transition-colors cursor-pointer"
            >
              <Globe className="w-3 h-3 text-signal-400" />
              <span>{lang === 'en' ? 'বাংলা' : 'EN'}</span>
            </motion.button>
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
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group py-1">
            <img
              src="/assets/logo.png"
              alt={settings.companyName}
              className="h-9 sm:h-11 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03]"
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
                  `relative px-3.5 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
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
            <motion.div whileTap={{ scale: 0.96 }} className="hidden sm:block">
              <Link
                to="/contact"
                className="inline-flex items-center justify-center rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-4 py-2.5 text-sm font-semibold shadow-sm shadow-brand-600/20 transition-all hover:-translate-y-0.5 whitespace-nowrap"
              >
                {t.nav.getEstimate}
              </Link>
            </motion.div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 active:bg-slate-100"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </motion.button>
          </div>
        </div>
      </nav>

      {/* Animated Mobile/Tablet Drawer + Backdrop */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="lg:hidden fixed inset-0 top-[100px] sm:top-[108px] z-30 bg-asphalt-950/50 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="lg:hidden fixed inset-x-0 top-[100px] sm:top-[108px] z-40 max-h-[calc(100dvh-108px)] overflow-y-auto bg-white border-b border-slate-200 shadow-2xl px-4 py-4 safe-pb"
            >
              <div className="space-y-1">
                {navItems.map((item, idx) => (
                  <motion.div
                    key={item.to}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.03, duration: 0.2 }}
                  >
                    <NavLink
                      to={item.to}
                      end={item.end}
                      className={({ isActive }) =>
                        `flex items-center px-4 py-3.5 rounded-xl text-[15px] font-medium transition-colors ${
                          isActive
                            ? 'bg-brand-50 text-brand-700 font-semibold border border-brand-100'
                            : 'text-slate-700 hover:bg-slate-50 active:bg-slate-100'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  </motion.div>
                ))}
              </div>
              <div className="pt-4 mt-4 border-t border-slate-100 grid grid-cols-2 gap-2.5">
                <Link
                  to="/contact"
                  className="col-span-2 w-full text-center rounded-xl bg-brand-600 active:bg-brand-700 text-white px-4 py-3.5 text-sm font-bold shadow-sm"
                >
                  {t.nav.getEstimate}
                </Link>
                <a
                  href={`tel:${settings.phoneHref}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 text-slate-700 px-3 py-3 text-sm font-semibold active:bg-slate-50"
                >
                  <Phone className="w-4 h-4 text-brand-600" />
                  {t.nav.callUs}
                </a>
                <Link
                  to="/admin"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 text-slate-700 px-3 py-3 text-sm font-semibold active:bg-slate-50"
                >
                  <Lock className="w-4 h-4 text-slate-500" />
                  {t.nav.admin}
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}
