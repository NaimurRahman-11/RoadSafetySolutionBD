import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { ScrollReveal } from '../ui/MotionPrimitives';
import { useLanguage } from '../../context/LanguageContext';
import { useSite } from '../../context/SiteContext';
import { trackEvent } from '../../lib/analytics';

export function CTABanner() {
  const { t } = useLanguage();
  const { settings } = useSite();
  const waUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    'Hello Road Safety Solutions, I would like a free road marking estimate.'
  )}`;

  return (
    <section className="py-14 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal y={24}>
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-asphalt-900 text-white p-7 sm:p-12 lg:p-14 shadow-2xl">
            <div className="absolute -right-20 -bottom-20 w-72 h-72 rounded-full bg-signal-400/20 blur-3xl pointer-events-none" />
            <div className="relative flex flex-col lg:flex-row lg:items-center justify-between gap-7 lg:gap-8">
              <div className="max-w-2xl space-y-3">
                <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">{t.cta.title}</h2>
                <p className="text-emerald-50/90 text-sm sm:text-base leading-relaxed">
                  {t.cta.subtitle}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 shrink-0">
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                  <Link
                    to="/contact"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-white text-brand-800 hover:bg-signal-400 hover:text-asphalt-950 px-6 py-3.5 text-sm font-bold transition-colors shadow-lg"
                  >
                    <span>{t.cta.primaryBtn}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </motion.div>
                <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackEvent('whatsapp_click', { location: 'cta_banner' })}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white px-6 py-3.5 text-sm font-semibold transition-colors backdrop-blur-sm"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>{t.cta.whatsappBtn}</span>
                  </a>
                </motion.div>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
