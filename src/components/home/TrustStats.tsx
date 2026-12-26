import { Building2, CheckCheck, Clock, MapPin } from 'lucide-react';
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
      <div className="bg-white rounded-2xl shadow-xl shadow-slate-900/5 border border-slate-100 p-6 sm:p-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {stats.map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center shrink-0">
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-2xl sm:text-3xl font-extrabold text-asphalt-900 tracking-tight leading-none">
                  {value}
                </p>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">{label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* RHD & LGED Trust Strip */}
        <div className="mt-7 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            {t.clients.eyebrow}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-6">
            <div className="inline-flex items-center gap-2.5 bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2">
              <img src="/assets/rhd-logo.png" alt="RHD" className="h-8 w-auto object-contain" />
              <span className="text-xs font-semibold text-asphalt-800">RHD</span>
            </div>
            <div className="inline-flex items-center gap-2.5 bg-slate-50 border border-slate-200/80 rounded-xl px-4 py-2">
              <img src="/assets/lged-logo.png" alt="LGED" className="h-8 w-auto object-contain" />
              <span className="text-xs font-semibold text-asphalt-800">LGED</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
