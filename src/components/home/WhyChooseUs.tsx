import { Award, CloudRain, Clock, Sparkles } from 'lucide-react';
import { ScrollReveal, StaggerGrid, StaggerItem } from '../ui/MotionPrimitives';
import { useLanguage } from '../../context/LanguageContext';

export function WhyChooseUs() {
  const { t } = useLanguage();
  const icons = [Sparkles, CloudRain, Clock, Award];

  return (
    <section className="py-14 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center max-w-2xl mx-auto mb-10 sm:mb-12 space-y-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
            {t.whyUs.eyebrow}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-asphalt-900 tracking-tight">
            {t.whyUs.title}
          </h2>
          <p className="text-slate-600 text-sm sm:text-base">{t.whyUs.subtitle}</p>
        </ScrollReveal>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
          {t.whyUs.items.map((item, idx) => {
            const Icon = icons[idx % icons.length];
            return (
              <StaggerItem key={item.title}>
                <div className="group h-full rounded-2xl border border-slate-200/80 bg-slate-50/70 hover:bg-white p-5 sm:p-6 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-brand-300">
                  <div className="w-12 h-12 rounded-xl bg-brand-600 text-white flex items-center justify-center mb-4 shadow-sm shadow-brand-600/20 group-hover:bg-signal-500 group-hover:text-asphalt-950 transition-colors">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-asphalt-900 mb-2">{item.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{item.desc}</p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
