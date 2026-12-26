import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FileText, Phone } from 'lucide-react';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { useLanguage } from '../../context/LanguageContext';
import { useSite } from '../../context/SiteContext';
import { trackEvent } from '../../lib/analytics';

export function FloatingWhatsApp() {
  const { settings } = useSite();
  const { t } = useLanguage();
  const waUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    'Hello Road Safety Solutions! I would like to inquire about thermoplastic road marking services.'
  )}`;

  return (
    <>
      {/* Desktop & Tablet floating WhatsApp button with subtle pulse ring */}
      <motion.a
        href={waUrl}
        target="_blank"
        rel="noreferrer"
        aria-label="Chat on WhatsApp"
        initial={{ opacity: 0, scale: 0.7 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.6, type: 'spring', stiffness: 260, damping: 20 }}
        whileHover={{ scale: 1.06 }}
        whileTap={{ scale: 0.94 }}
        onClick={() => trackEvent('whatsapp_click', { location: 'floating_button' })}
        className="hidden sm:flex fixed bottom-6 right-6 z-40 items-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1fbd5a] text-white shadow-xl shadow-emerald-900/30 px-4 py-3"
      >
        <span className="absolute inset-0 rounded-full bg-[#25D366] animate-pulse-ring -z-10" aria-hidden="true" />
        <WhatsAppIcon className="w-5 h-5" />
        <span className="text-sm font-semibold">WhatsApp</span>
      </motion.a>

      {/* Mobile-only sticky quick-action dock (iOS & Android safe-area aware) */}
      <div className="sm:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 shadow-[0_-6px_24px_rgba(15,23,42,0.08)] safe-pb px-3 pt-2">
        <div className="grid grid-cols-3 gap-2">
          <a
            href={`tel:${settings.phoneHref}`}
            onClick={() => trackEvent('phone_click', { location: 'mobile_dock' })}
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl bg-slate-100 active:bg-slate-200 text-asphalt-900 py-2 text-[11px] font-bold"
          >
            <Phone className="w-4 h-4 text-brand-600" />
            <span>{t.nav.callUs}</span>
          </a>
          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => trackEvent('whatsapp_click', { location: 'mobile_dock' })}
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl bg-[#25D366] active:bg-[#1fbd5a] text-white py-2 text-[11px] font-bold shadow-sm"
          >
            <WhatsAppIcon className="w-4 h-4" />
            <span>{t.nav.whatsapp}</span>
          </a>
          <Link
            to="/contact"
            className="flex flex-col items-center justify-center gap-0.5 rounded-xl bg-brand-600 active:bg-brand-700 text-white py-2 text-[11px] font-bold shadow-sm"
          >
            <FileText className="w-4 h-4" />
            <span>{t.nav.getEstimate.split(' ')[0]}</span>
          </Link>
        </div>
      </div>
    </>
  );
}
