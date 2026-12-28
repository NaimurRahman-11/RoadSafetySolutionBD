import { TestimonialsSlider } from '../components/home/TestimonialsSlider';
import { CTABanner } from '../components/home/CTABanner';
import { buildBreadcrumbSchema, SEOHead } from '../components/layout/SEOHead';
import { useLanguage } from '../context/LanguageContext';

export function ClientsPage() {
  const { t } = useLanguage();

  return (
    <>
      <SEOHead
        title="Clients & Partners | RHD & LGED Road Marking BD — Road Safety Solutions"
        description="Trusted by Roads and Highways Department (RHD), Local Government Engineering Department (LGED), municipalities, and private clients across Bangladesh."
        jsonLd={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Clients', path: '/clients' },
        ])}
      />
      <section className="bg-asphalt-900 text-white py-14 sm:py-16 relative overflow-hidden">
        <div className="absolute inset-0 asphalt-grid opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-signal-400">
            {t.clients.eyebrow}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">{t.clients.title}</h1>
          <p className="text-slate-300 max-w-2xl text-sm sm:text-base">{t.clients.subtitle}</p>
        </div>
      </section>

      <section className="py-14 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="rounded-3xl border border-slate-200 p-8 bg-slate-50/70 space-y-4">
            <img src="/assets/rhd-logo.webp" alt="RHD" loading="lazy" decoding="async" className="h-16 w-auto object-contain" />
            <h2 className="text-xl font-extrabold text-asphalt-900">{t.clients.rhd}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{t.clients.rhdDesc}</p>
          </div>
          <div className="rounded-3xl border border-slate-200 p-8 bg-slate-50/70 space-y-4">
            <img src="/assets/lged-logo.webp" alt="LGED" loading="lazy" decoding="async" className="h-16 w-auto object-contain" />
            <h2 className="text-xl font-extrabold text-asphalt-900">{t.clients.lged}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{t.clients.lgedDesc}</p>
          </div>
        </div>
      </section>

      <TestimonialsSlider />
      <CTABanner />
    </>
  );
}
