import { useEffect, useMemo, useState } from 'react';
import { Maximize2, Star } from 'lucide-react';
import { GalleryHighlightCarousel } from '../components/gallery/GalleryHighlightCarousel';
import { LightboxModal } from '../components/gallery/LightboxModal';
import { buildBreadcrumbSchema, SEOHead } from '../components/layout/SEOHead';
import { useLanguage } from '../context/LanguageContext';
import { useSite } from '../context/SiteContext';
import { trackEvent } from '../lib/analytics';
import { dataService } from '../lib/dataService';
import type { GalleryItem } from '../types';

export function GalleryPage() {
  const { t } = useLanguage();
  const { dataVersion } = useSite();
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'FEATURED' | 'LGED' | 'RHD' | 'Municipality'>('ALL');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [highlightLightboxIdx, setHighlightLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    dataService.listGallery().then((list) => {
      if (active) setItems(list);
    });
    return () => {
      active = false;
    };
  }, [dataVersion]);

  // Top highlight slide per bookmarked project
  const highlights = useMemo(() => {
    const seen = new Set<string>();
    const out: GalleryItem[] = [];
    for (const item of items) {
      if (!item.isBookmarked) continue;
      if (seen.has(item.projectId)) continue;
      seen.add(item.projectId);
      out.push(item);
      if (out.length >= 8) break;
    }
    return out;
  }, [items]);

  const filtered = useMemo(() => {
    if (filter === 'ALL') return items;
    if (filter === 'FEATURED') return items.filter((i) => i.isBookmarked);
    return items.filter((i) => i.clientType === filter);
  }, [items, filter]);

  const tabs: Array<{ key: typeof filter; label: string }> = [
    { key: 'ALL', label: t.galleryPage.allFilter },
    { key: 'FEATURED', label: t.galleryPage.featuredFilter },
    { key: 'LGED', label: 'LGED' },
    { key: 'RHD', label: 'RHD' },
    { key: 'Municipality', label: 'Municipality' },
  ];

  return (
    <>
      <SEOHead
        title="Road Marking Gallery BD | Thermoplastic Field Photos — Road Safety Solutions"
        description="Browse real Thermoplastic Road Marking, zebra crossing, highway lane line, and traffic sign installation photos from RHD and LGED projects across Bangladesh."
        jsonLd={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Gallery', path: '/gallery' },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'ImageGallery',
            name: 'Road Safety Solutions — Road Marking BD Project Gallery',
            description: 'Field photography of thermoplastic road marking and traffic signage projects in Bangladesh.',
          },
        ]}
      />

      <section className="bg-asphalt-900 text-white py-14 sm:py-16 relative overflow-hidden">
        <div className="absolute inset-0 asphalt-grid opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-signal-400">
            {t.galleryPage.eyebrow}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            {t.galleryPage.title}
          </h1>
          <p className="text-slate-300 max-w-2xl text-sm sm:text-base">
            {t.galleryPage.subtitle}
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-14 bg-slate-50 min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {/* Modern Highlight Carousel */}
          {highlights.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 fill-signal-500 text-signal-500" />
                <h2 className="text-xl sm:text-2xl font-extrabold text-asphalt-900">
                  {t.galleryPage.highlightsTitle}
                </h2>
              </div>
              <GalleryHighlightCarousel
                items={highlights}
                onOpenLightbox={(idx) => {
                  setHighlightLightboxIdx(idx);
                  trackEvent('gallery_lightbox_open', { source: 'carousel' });
                }}
              />
            </div>
          )}

          {/* Filter Pills + Masonry Grid */}
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setFilter(tab.key)}
                    className={`rounded-full px-4 py-2.5 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 ${
                      filter === tab.key
                        ? 'bg-brand-600 text-white shadow-sm'
                        : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {tab.key === 'FEATURED' && '★ '}
                    {tab.label}
                  </button>
                ))}
              </div>
              <span className="text-xs font-medium text-slate-500 shrink-0">
                {filtered.length} {t.galleryPage.photosSuffix}
              </span>
            </div>

            <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4">
              {filtered.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setLightboxIdx(idx);
                    trackEvent('gallery_lightbox_open', { source: 'grid' });
                  }}
                  className="group relative block w-full overflow-hidden rounded-2xl bg-slate-200 shadow-sm hover:shadow-xl transition-all break-inside-avoid text-left"
                >
                  <img
                    src={item.thumbUrl || item.url}
                    alt={item.caption || item.projectTitle}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <span className="inline-block rounded-full bg-black/60 text-white text-[10px] font-semibold px-2 py-0.5 mb-1">
                          {item.clientType} · {item.district}
                        </span>
                        <p className="text-white text-sm font-semibold leading-snug">
                          {item.projectTitle}
                        </p>
                      </div>
                      <span className="w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center shrink-0">
                        <Maximize2 className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <LightboxModal
        photos={filtered.map((it) => ({
          url: it.url,
          caption: it.projectTitle,
          subtitle: `${it.district} · ${it.clientType}`,
          projectSlug: it.projectSlug,
        }))}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />

      <LightboxModal
        photos={highlights.map((it) => ({
          url: it.url,
          caption: it.projectTitle,
          subtitle: `${it.district} · ${it.clientType}`,
          projectSlug: it.projectSlug,
        }))}
        index={highlightLightboxIdx}
        onClose={() => setHighlightLightboxIdx(null)}
        onChangeIndex={setHighlightLightboxIdx}
      />
    </>
  );
}
