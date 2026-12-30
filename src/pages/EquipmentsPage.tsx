import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { INITIAL_EQUIPMENTS } from '../data/seedProjects';
import { CTABanner } from '../components/home/CTABanner';
import { buildBreadcrumbSchema, SEOHead } from '../components/layout/SEOHead';
import { useLanguage } from '../context/LanguageContext';
import { useSite } from '../context/SiteContext';
import { dataService } from '../lib/dataService';
import type { EquipmentItem } from '../types';

export function EquipmentsPage() {
  const { lang, t } = useLanguage();
  const { dataVersion } = useSite();
  const [items, setItems] = useState<EquipmentItem[]>(INITIAL_EQUIPMENTS);

  useEffect(() => {
    let active = true;
    dataService
      .listEquipments()
      .then((list) => {
        if (active) setItems(list);
      })
      .catch(() => {
        // keep default fallback
      });
    return () => {
      active = false;
    };
  }, [dataVersion]);

  return (
    <>
      <SEOHead
        title="Road Marking Equipments & Machines BD | Hot-Melt Kettle & Applicator"
        description="Self-owned thermoplastic road marking machines, single-cylinder hot-melt kettles, and cordless blowers for crisp 5.00 mm to 7.00 mm highway marking in Bangladesh."
        jsonLd={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Equipments', path: '/equipments' },
        ])}
      />
      <section className="bg-asphalt-900 text-white py-14 sm:py-16 relative overflow-hidden">
        <div className="absolute inset-0 asphalt-grid opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-signal-400">
            {t.equipment.eyebrow}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            {t.equipment.title}
          </h1>
          <p className="text-slate-300 max-w-2xl text-sm sm:text-base">{t.equipment.subtitle}</p>
        </div>
      </section>

      <section className="py-14 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {items.map((eq, idx) => (
            <div
              key={eq.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden items-center"
            >
              <div className={`lg:col-span-5 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                <img
                  src={eq.image}
                  alt={lang === 'bn' ? eq.nameBn : eq.name}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-72 lg:h-full object-cover"
                />
              </div>
              <div className="lg:col-span-7 p-7 sm:p-10 space-y-4">
                <span className="inline-block rounded-full bg-brand-50 text-brand-700 px-3 py-1 text-xs font-bold uppercase tracking-wider">
                  {lang === 'bn' ? eq.categoryBn : eq.category}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-asphalt-900">
                  {lang === 'bn' ? eq.nameBn : eq.name}
                </h2>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  {lang === 'bn' ? eq.descriptionBn : eq.description}
                </p>
                <ul className="space-y-2 pt-2">
                  {eq.specs.map((spec) => (
                    <li key={spec} className="flex items-center gap-2.5 text-sm text-slate-700 font-medium">
                      <span className="w-5 h-5 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </span>
                      {spec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>
      <CTABanner />
    </>
  );
}
