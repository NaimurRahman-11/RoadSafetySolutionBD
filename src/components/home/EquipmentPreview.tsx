import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { ScrollReveal, StaggerGrid, StaggerItem } from '../ui/MotionPrimitives';
import { INITIAL_EQUIPMENTS } from '../../data/seedProjects';
import { useLanguage } from '../../context/LanguageContext';
import { useSite } from '../../context/SiteContext';
import { dataService } from '../../lib/dataService';
import type { EquipmentItem } from '../../types';

export function EquipmentPreview() {
  const { lang, t } = useLanguage();
  const { dataVersion } = useSite();
  const [items, setItems] = useState<EquipmentItem[]>(INITIAL_EQUIPMENTS);

  useEffect(() => {
    let active = true;
    dataService
      .listEquipments()
      .then((list) => {
        if (active && list.length > 0) setItems(list);
      })
      .catch(() => {
        // keep default fallback
      });
    return () => {
      active = false;
    };
  }, [dataVersion]);

  return (
    <section className="py-14 sm:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8 sm:mb-10">
          <div className="space-y-2.5 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-600">
              {t.equipment.eyebrow}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-asphalt-900 tracking-tight">
              {t.equipment.title}
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">{t.equipment.subtitle}</p>
          </div>
          <Link
            to="/equipments"
            className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-800 whitespace-nowrap"
          >
            <span>{t.equipment.viewAll}</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </ScrollReveal>

        <StaggerGrid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {items.slice(0, 6).map((eq) => (
            <StaggerItem key={eq.id}>
              <div className="h-full rounded-2xl border border-slate-200/80 overflow-hidden bg-slate-50/50 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="aspect-[4/3] bg-slate-200 overflow-hidden">
                  <img
                    src={eq.image}
                    alt={lang === 'bn' ? eq.nameBn : eq.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600">
                    {lang === 'bn' ? eq.categoryBn : eq.category}
                  </span>
                  <h3 className="text-lg font-bold text-asphalt-900 mt-1">
                    {lang === 'bn' ? eq.nameBn : eq.name}
                  </h3>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {lang === 'bn' ? eq.descriptionBn : eq.description}
                  </p>
                  <ul className="mt-4 space-y-1.5">
                    {eq.specs.map((spec) => (
                      <li key={spec} className="flex items-center gap-2 text-xs text-slate-700">
                        <Check className="w-3.5 h-3.5 text-brand-600 shrink-0" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </StaggerItem>
          ))}
        </StaggerGrid>
      </div>
    </section>
  );
}
