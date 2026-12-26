import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ChevronLeft, ChevronRight, ExternalLink, Maximize2, Star } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import type { GalleryItem } from '../../types';

interface GalleryHighlightCarouselProps {
  items: GalleryItem[];
  onOpenLightbox: (index: number) => void;
}

export function GalleryHighlightCarousel({ items, onOpenLightbox }: GalleryHighlightCarouselProps) {
  const { t } = useLanguage();
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: items.length > 1, align: 'center' },
    [Autoplay({ delay: 4200, stopOnMouseEnter: true, stopOnInteraction: false })]
  );
  const [selected, setSelected] = useState(0);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelected(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on('select', onSelect);
  }, [emblaApi, onSelect]);

  if (items.length === 0) return null;

  return (
    <div className="relative rounded-3xl overflow-hidden bg-asphalt-950 shadow-2xl border border-slate-200/40">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {items.map((item, idx) => (
            <div key={item.id} className="min-w-0 shrink-0 grow-0 basis-full relative aspect-[4/3] sm:aspect-[16/9] lg:aspect-[21/9]">
              <img
                src={item.url}
                alt={item.caption || item.projectTitle}
                loading={idx === 0 ? 'eager' : 'lazy'}
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-asphalt-950/90 via-asphalt-950/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-signal-500 text-asphalt-950 px-2.5 py-0.5 text-[11px] font-bold">
                      <Star className="w-3 h-3 fill-current" />
                      {t.featured.featuredBadge}
                    </span>
                    <span className="rounded-full bg-white/15 backdrop-blur-sm text-white px-2.5 py-0.5 text-[11px] font-medium">
                      {item.clientType} · {item.district}
                    </span>
                  </div>
                  <h3 className="text-lg sm:text-2xl font-bold text-white leading-tight">
                    {item.projectTitle}
                  </h3>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenLightbox(idx)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/20 text-white px-3.5 py-2 text-xs font-semibold transition-colors"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    Zoom
                  </button>
                  <Link
                    to={`/projects/${item.projectSlug}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand-500 hover:bg-brand-600 text-white px-3.5 py-2 text-xs font-semibold transition-colors"
                  >
                    <span>{t.galleryPage.viewFullProject}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Arrows */}
      {items.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => emblaApi?.scrollPrev()}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 text-white backdrop-blur-sm flex items-center justify-center transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => emblaApi?.scrollNext()}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/45 hover:bg-black/70 text-white backdrop-blur-sm flex items-center justify-center transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
          <div className="absolute top-4 right-4 rounded-full bg-black/50 backdrop-blur-sm text-white px-3 py-1 text-xs font-medium">
            {selected + 1} / {items.length}
          </div>
        </>
      )}
    </div>
  );
}
