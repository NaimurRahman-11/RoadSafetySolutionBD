import { Building2, CheckCheck, Clock, MapPin } from 'lucide-react';
import { AnimatedCounter, ScrollReveal } from '../ui/MotionPrimitives';
import { useLanguage } from '../../context/LanguageContext';
import { useSite } from '../../context/SiteContext';

export function TrustStats() {
  const { t } = useLanguage();
  const { settings } = useSite();

  const stats = [
    { icon: CheckCheck, value: settings.completedProjectsLabel, label: t.stats.completedProjects },
    { icon: Clock, value: settings.yearsExperienceLabel, label: t.stats.yearsExperience },
    { icon: MapPin, value: settings.districtsCoveredLabel, label: t.stats.districtsCovered },
    { icon: Building2, value: settings.clientSatisfactionLabel, label: t.stats.clientSatisfaction },
  ];

  return (
    <section className="relative -mt-6 z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <ScrollReveal y={18}>
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-900/5 border border-slate-100 p-5 sm:p-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6 lg:gap-8">
            {stats.map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex items-center gap-3 sm:gap-3.5">
                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="min-w-0">
                  <p className="text-xl sm:text-3xl font-extrabold text-asphalt-900 tracking-tight leading-none tabular-nums">
                    <AnimatedCounter value={value} />
                  </p>
                  <p className="text-[11px] sm:text-sm text-slate-600 mt-1 leading-tight">{label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* RHD & LGED Trust Strip */}
          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3.5">
            <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-slate-500 text-center sm:text-left">
              {t.clients.eyebrow}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-5">
              <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2">
                <img src="/assets/rhd-logo.webp" alt="RHD" loading="lazy" decoding="async" className="h-7 sm:h-8 w-auto object-contain" />
                <span className="text-xs font-semibold text-asphalt-800">RHD</span>
              </div>
              <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2">
                <img src="/assets/lged-logo.webp" alt="LGED" loading="lazy" decoding="async" className="h-7 sm:h-8 w-auto object-contain" />
                <span className="text-xs font-semibold text-asphalt-800">LGED</span>
              </div>
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
