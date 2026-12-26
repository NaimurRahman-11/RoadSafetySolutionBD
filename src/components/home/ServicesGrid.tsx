import { Building, Car, Footprints, Milestone, SignpostBig, TriangleAlert } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export function ServicesGrid() {
  const { t } = useLanguage();
  const icons = [Milestone, SignpostBig, Footprints, Car, Building, TriangleAlert];

  return (
    <section className="py-16 sm:py-20 bg-asphalt-900 text-white relative overflow-hidden">
      <div className="absolute inset-0 asphalt-grid opacity-50" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12 space-y-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-signal-400">
            {t.services.eyebrow}
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {t.services.title}
          </h2>
          <p className="text-slate-300 text-sm sm:text-base">{t.services.subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {t.services.items.map((service, idx) => {
            const Icon = icons[idx % icons.length];
            return (
              <div
                key={service.title}
                className="rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-brand-400/50 p-6 transition-all duration-300 backdrop-blur-sm"
              >
                <div className="w-11 h-11 rounded-xl bg-brand-500/20 border border-brand-400/30 text-brand-300 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{service.title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{service.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
