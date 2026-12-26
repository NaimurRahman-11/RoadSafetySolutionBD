import { Building, Car, Footprints, Milestone, SignpostBig, TriangleAlert } from 'lucide-react';
import { ScrollReveal, StaggerGrid, StaggerItem } from '../ui/MotionPrimitives';
import { useLanguage } from '../../context/LanguageContext';

export function ServicesGrid() {
  const { t } = useLanguage();
  const icons = [Milestone, SignpostBig, Footprints, Car, Building, TriangleAlert];

  return (
    <section className="py-14 sm:py-20 bg-asphalt-900 text-white relative overflow-hidden">
      <div className="absolute inset-0 asphalt-grid opacity-50" />
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="max-w-2xl mb-10 sm:mb-12 space-y-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-signal-400">
            {t.services.eyebrow}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            {t.services.title}
          </h2>
          <p className="text-slate-300 text-sm sm:text-base">{t.services.subtitle}</p>
        </ScrollReveal>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {t.services.items.map((service, idx) => {
            const Icon = icons[idx % icons.length];
            return (
              <StaggerItem key={service.title}>
                <div className="h-full rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 hover:border-brand-400/50 p-5 sm:p-6 transition-all duration-300 hover:-translate-y-1 backdrop-blur-sm">
                  <div className="w-11 h-11 rounded-xl bg-brand-500/20 border border-brand-400/30 text-brand-300 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-white mb-2">{service.title}</h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{service.desc}</p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
