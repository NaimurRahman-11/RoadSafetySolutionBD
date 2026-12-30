import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone } from 'lucide-react';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { useLanguage } from '../../context/LanguageContext';
import { useSite } from '../../context/SiteContext';
import { trackEvent } from '../../lib/analytics';

export function Footer() {
  const { t } = useLanguage();
  const { settings } = useSite();
  const year = new Date().getFullYear();

  const waUrl = `https://wa.me/${settings.whatsappNumber}`;

  return (
    <footer className="bg-asphalt-950 text-slate-300 relative overflow-hidden">
      <div className="road-stripe w-full opacity-90" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <Link to="/" className="inline-flex items-center bg-white rounded-xl px-3 py-2 shadow-sm">
              <img src="/assets/logo.png" alt={settings.companyName} className="h-9 w-auto object-contain" />
            </Link>
            <p className="text-sm leading-relaxed text-slate-400">{t.brand.shortDesc}</p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={`mailto:${settings.email}`}
                aria-label="Email Road Safety Solutions"
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-brand-600 text-white flex items-center justify-center transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
              <a
                href={`tel:${settings.phoneHref}`}
                aria-label="Call Road Safety Solutions"
                onClick={() => trackEvent('phone_click', { location: 'footer' })}
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-brand-600 text-white flex items-center justify-center transition-colors"
              >
                <Phone className="w-4 h-4" />
              </a>
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp Road Safety Solutions"
                onClick={() => trackEvent('whatsapp_click', { location: 'footer' })}
                className="w-9 h-9 rounded-lg bg-white/10 hover:bg-emerald-500 text-white flex items-center justify-center transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-base mb-4">{t.footer.quickLinks}</h3>
            <ul className="space-y-2.5 text-sm">
              {[
                { to: '/', label: t.nav.home },
                { to: '/projects', label: t.nav.projects },
                { to: '/gallery', label: t.nav.gallery },
                { to: '/equipments', label: t.nav.equipments },
                { to: '/about', label: t.nav.about },
                { to: '/clients', label: t.nav.clients },
                { to: '/contact', label: t.nav.contact },
              ].map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-slate-400 hover:text-brand-400 transition-colors inline-flex items-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-signal-500/70" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-2">
            <h3 className="text-white font-semibold text-base mb-4">{t.footer.getInTouch}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-2.5">
                <a
                  href={`tel:${settings.phoneHref}`}
                  onClick={() => trackEvent('phone_click', { location: 'footer_card' })}
                  className="flex items-center gap-2.5 text-white font-medium hover:text-signal-400 transition-colors"
                >
                  <Phone className="w-4 h-4 text-brand-400 shrink-0" />
                  <span>{settings.phone}</span>
                </a>
                {(settings.secondaryPhones || []).map((num) => (
                  <a
                    key={num}
                    href={`tel:+88${num.replace(/\D/g, '').replace(/^88/, '')}`}
                    onClick={() => trackEvent('phone_click', { location: 'footer_card_secondary' })}
                    className="flex items-center gap-2.5 text-slate-200 font-medium hover:text-signal-400 transition-colors"
                  >
                    <Phone className="w-4 h-4 text-brand-400/80 shrink-0" />
                    <span>{num}</span>
                  </a>
                ))}
                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-start gap-2.5 text-slate-300 hover:text-brand-300 transition-colors break-all pt-1"
                >
                  <Mail className="w-4 h-4 text-brand-400 shrink-0 mt-0.5" />
                  <span>{settings.email}</span>
                </a>
              </div>

              <div className="rounded-xl bg-white/5 border border-white/10 p-4 space-y-3">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-signal-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-slate-200">{t.footer.office1}</p>
                    <p className="text-slate-400 text-xs leading-relaxed">{settings.office1}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-signal-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-slate-200">{t.footer.office2}</p>
                    <p className="text-slate-400 text-xs leading-relaxed">{settings.office2}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p className="text-center sm:text-left">
            © {year} <span className="text-white font-medium">{settings.companyName}</span>. {t.footer.rights}{' '}
            | {t.footer.developedBy}{' '}
            <a
              href="https://www.10centagency.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-400 hover:text-brand-300 underline-offset-2 hover:underline font-medium transition-colors"
            >
              {t.footer.agency}
            </a>
          </p>
          <div className="flex items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">
              {t.footer.privacy}
            </Link>
            <Link to="/terms-conditions" className="hover:text-white transition-colors">
              {t.footer.terms}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
