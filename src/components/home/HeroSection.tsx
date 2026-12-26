import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function HeroSection() {
  const { t } = useLanguage();

  return (
    <section className="relative bg-asphalt-950 text-white overflow-hidden">
      {/* Background image with gentle zoom-settle animation */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.img
          src="/assets/hero-marking.webp"
          alt="Thermoplastic road marking in Bangladesh"
          loading="eager"
          decoding="async"
          fetchPriority="high"
          initial={{ scale: 1.06, opacity: 0.25 }}
          animate={{ scale: 1, opacity: 0.35 }}
          transition={{ duration: 1.1, ease: EASE }}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-asphalt-950 via-asphalt-950/90 to-asphalt-900/60" />
        <div className="absolute inset-0 asphalt-grid opacity-40" />
      </div>

      {/* Subtle ambient glow */}
      <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-brand-500/20 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-72 h-72 rounded-full bg-signal-500/10 blur-3xl pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-20 lg:py-28">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7 space-y-5 sm:space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
              className="inline-flex items-center gap-2 rounded-full bg-brand-500/15 border border-brand-400/30 px-3.5 sm:px-4 py-1.5 text-[11px] sm:text-sm font-medium text-brand-300 backdrop-blur-sm"
            >
              <ShieldCheck className="w-4 h-4 text-signal-400 shrink-0" />
              <span>{t.hero.badge}</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.08, ease: EASE }}
              className="text-[2rem] leading-[1.12] sm:text-5xl lg:text-6xl font-extrabold tracking-tight"
            >
              {t.hero.titleStart}{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-brand-400 to-signal-400">
                {t.hero.titleAccent}
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.58, delay: 0.16, ease: EASE }}
              className="text-sm sm:text-lg text-slate-300 leading-relaxed max-w-2xl"
            >
              {t.hero.subtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.52, delay: 0.24, ease: EASE }}
              className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1"
            >
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/contact"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-brand-500 hover:bg-brand-600 text-white px-6 py-3.5 text-sm sm:text-base font-semibold shadow-lg shadow-brand-600/30 transition-colors"
                >
                  <span>{t.hero.ctaPrimary}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </motion.div>
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/projects"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white px-6 py-3.5 text-sm sm:text-base font-semibold backdrop-blur-sm transition-colors"
                >
                  <span>{t.hero.ctaSecondary}</span>
                </Link>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.55, delay: 0.34 }}
              className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs sm:text-sm text-slate-200"
            >
              {[t.hero.highlight1, t.hero.highlight2, t.hero.highlight3].map((item) => (
                <div key={item} className="inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-signal-400 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Hero visual showcase card with subtle float animation */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.72, delay: 0.2, ease: EASE }}
            className="lg:col-span-5"
          >
            <div className="relative rounded-2xl overflow-hidden border border-white/15 bg-white/5 backdrop-blur-sm p-2 shadow-2xl animate-float-slow">
              <div className="aspect-[4/3] rounded-xl overflow-hidden relative">
                <img
                  src="/assets/hero-marking.webp"
                  alt="Highway thermoplastic line marking execution"
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-asphalt-950/90 via-asphalt-950/45 to-transparent p-3.5 sm:p-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-signal-400 font-semibold">
                      RHD & LGED Standard
                    </p>
                    <p className="text-xs sm:text-sm font-semibold text-white">
                      Reflective Glass-Bead Thermoplastic
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 bg-white/95 rounded-lg px-2 py-1 shadow-sm">
                    <img src="/assets/rhd-logo.webp" alt="RHD" width={40} height={24} className="h-5 sm:h-6 w-auto object-contain" />
                    <img src="/assets/lged-logo.webp" alt="LGED" width={24} height={24} className="h-5 sm:h-6 w-auto object-contain" />
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Animated highway dashed bottom strip */}
      <div className="road-stripe w-full" />
    </section>
  );
}
