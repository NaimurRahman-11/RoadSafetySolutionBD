import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export function HeroSection() {
  const { t } = useLanguage();

  return (
    <section className="relative bg-asphalt-950 text-white overflow-hidden">
      {/* Background image with refined overlay */}
      <div className="absolute inset-0">
        <img
          src="/assets/hero-marking.png"
          alt="Thermoplastic road marking in Bangladesh"
          className="w-full h-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-asphalt-950 via-asphalt-950/90 to-asphalt-900/60" />
        <div className="absolute inset-0 asphalt-grid opacity-40" />
      </div>

      {/* Subtle top glow */}
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-brand-500/20 blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-500/15 border border-brand-400/30 px-4 py-1.5 text-xs sm:text-sm font-medium text-brand-300 backdrop-blur-sm">
              <ShieldCheck className="w-4 h-4 text-signal-400 shrink-0" />
              <span>{t.hero.badge}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
              {t.hero.titleStart}{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-brand-400 to-signal-400">
                {t.hero.titleAccent}
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
              {t.hero.subtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white px-6 py-3.5 text-sm sm:text-base font-semibold shadow-lg shadow-brand-600/30 transition-all hover:-translate-y-0.5"
              >
                <span>{t.hero.ctaPrimary}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-6 py-3.5 text-sm sm:text-base font-semibold backdrop-blur-sm transition-all"
              >
                <span>{t.hero.ctaSecondary}</span>
              </Link>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-4 text-xs sm:text-sm text-slate-200">
              {[t.hero.highlight1, t.hero.highlight2, t.hero.highlight3].map((item) => (
                <div key={item} className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-signal-400 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Hero visual showcase card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.65, delay: 0.1 }}
            className="lg:col-span-5"
          >
            <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-white/5 backdrop-blur-sm p-2 shadow-2xl">
              <div className="aspect-[4/3] rounded-xl overflow-hidden relative">
                <img
                  src="/assets/hero-marking.png"
                  alt="Highway thermoplastic line marking execution"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-asphalt-950/90 via-asphalt-950/40 to-transparent p-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-signal-400 font-semibold">
                      RHD & LGED Standard
                    </p>
                    <p className="text-sm font-semibold text-white">
                      Reflective Glass-Bead Thermoplastic
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 bg-white/95 rounded-lg px-2 py-1">
                    <img src="/assets/rhd-logo.png" alt="RHD" className="h-6 w-auto object-contain" />
                    <img src="/assets/lged-logo.png" alt="LGED" className="h-6 w-auto object-contain" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Highway dashed bottom strip */}
      <div className="road-stripe w-full" />
    </section>
  );
}
