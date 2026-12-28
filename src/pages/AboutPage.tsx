import { CheckCircle2, ShieldCheck, Target } from 'lucide-react';
import { CTABanner } from '../components/home/CTABanner';
import { buildBreadcrumbSchema, SEOHead } from '../components/layout/SEOHead';
import { useLanguage } from '../context/LanguageContext';

export function AboutPage() {
  const { t } = useLanguage();

  return (
    <>
      <SEOHead
        title="About Road Safety Solutions | Trusted Road Marking Contractor Bangladesh"
        description="Learn about Road Safety Solutions — delivering high-durability 5.00 mm to 7.00 mm thermoplastic road marking and traffic sign supply across Bangladesh for RHD & LGED."
        jsonLd={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'About Us', path: '/about' },
        ])}
      />
      <section className="bg-asphalt-900 text-white py-14 sm:py-16 relative overflow-hidden">
        <div className="absolute inset-0 asphalt-grid opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-signal-400">
            {t.aboutPage.eyebrow}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight max-w-3xl">
            {t.aboutPage.title}
          </h1>
        </div>
      </section>

      <section className="py-14 sm:py-18 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm space-y-4">
              <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center">
                <Target className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-extrabold text-asphalt-900">{t.aboutPage.missionTitle}</h2>
              <p className="text-slate-600 leading-relaxed">{t.aboutPage.missionText}</p>
            </div>
            <div className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm space-y-4">
              <div className="w-12 h-12 rounded-xl bg-signal-400/20 text-signal-600 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-extrabold text-asphalt-900">{t.aboutPage.qualityTitle}</h2>
              <p className="text-slate-600 leading-relaxed">{t.aboutPage.qualityText}</p>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-10 shadow-sm">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-asphalt-900 mb-6">
              {t.aboutPage.strengthsTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {t.aboutPage.strengths.map((s) => (
                <div key={s} className="flex items-start gap-3 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <CheckCircle2 className="w-5 h-5 text-brand-600 shrink-0 mt-0.5" />
                  <span className="text-slate-800 text-sm sm:text-base font-medium">{s}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <CTABanner />
    </>
  );
}
