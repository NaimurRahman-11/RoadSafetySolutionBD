import { Quote } from 'lucide-react';
import { ScrollReveal, StaggerGrid, StaggerItem } from '../ui/MotionPrimitives';
import { INITIAL_TESTIMONIALS } from '../../data/seedProjects';
import { useLanguage } from '../../context/LanguageContext';

export function TestimonialsSlider() {
  const { lang, t } = useLanguage();

  return (
    <section className="py-14 sm:py-20 bg-slate-50 border-y border-slate-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center max-w-xl mx-auto mb-10 sm:mb-12 space-y-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
            {t.testimonials.eyebrow}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-asphalt-900 tracking-tight">
            {t.testimonials.title}
          </h2>
        </ScrollReveal>

        <StaggerGrid className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 max-w-5xl mx-auto">
          {INITIAL_TESTIMONIALS.map((item) => (
            <StaggerItem key={item.id}>
              <div className="h-full bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-7 shadow-sm hover:shadow-md transition-shadow relative flex flex-col justify-between">
                <div>
                  <Quote className="w-8 h-8 text-brand-200 mb-3" />
                  <p className="text-slate-700 text-sm sm:text-base leading-relaxed italic">
                    “{lang === 'bn' ? item.quoteBn : item.quote}”
                  </p>
                </div>
                <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-asphalt-900">{item.name}</p>
                    <p className="text-xs text-slate-500">
                      {lang === 'bn' ? item.roleBn : item.role}
                    </p>
                  </div>
                  <img
                    src={item.organization === 'LGED' ? '/assets/lged-logo.webp' : '/assets/rhd-logo.webp'}
                    alt={item.organization}
                    loading="lazy"
                    decoding="async"
                    className="h-9 w-auto object-contain opacity-90"
                  />
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}
