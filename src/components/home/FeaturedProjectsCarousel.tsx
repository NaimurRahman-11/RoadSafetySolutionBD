import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { ArrowRight, ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { ScrollReveal } from '../ui/MotionPrimitives';
import { useLanguage } from '../../context/LanguageContext';
import { ProjectCard } from '../projects/ProjectCard';
import type { Project } from '../../types';

interface FeaturedProjectsCarouselProps {
  projects: Project[];
}

export function FeaturedProjectsCarousel({ projects }: FeaturedProjectsCarouselProps) {
  const { t } = useLanguage();
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: projects.length > 3, align: 'start', skipSnaps: false },
    [Autoplay({ delay: 4500, stopOnInteraction: false, stopOnMouseEnter: true })]
  );
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [scrollSnaps, setScrollSnaps] = useState<number[]>([]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    setScrollSnaps(emblaApi.scrollSnapList());
    onSelect();
    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);
  }, [emblaApi, onSelect, projects.length]);

  if (projects.length === 0) return null;

  return (
    <section className="py-14 sm:py-20 bg-slate-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8 sm:mb-10">
          <div className="space-y-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-600">
              <Star className="w-3.5 h-3.5 fill-signal-500 text-signal-500" />
              {t.featured.eyebrow}
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-asphalt-900 tracking-tight">
              {t.featured.title}
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">{t.featured.subtitle}</p>
          </div>

          <div className="flex items-center gap-2.5">
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => emblaApi?.scrollPrev()}
              aria-label="Previous featured project"
              className="w-11 h-11 rounded-xl border border-slate-200 bg-white hover:bg-brand-50 hover:border-brand-300 text-asphalt-800 flex items-center justify-center transition-colors shadow-sm"
            >
              <ChevronLeft className="w-5 h-5" />
            </motion.button>
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => emblaApi?.scrollNext()}
              aria-label="Next featured project"
              className="w-11 h-11 rounded-xl border border-slate-200 bg-white hover:bg-brand-50 hover:border-brand-300 text-asphalt-800 flex items-center justify-center transition-colors shadow-sm"
            >
              <ChevronRight className="w-5 h-5" />
            </motion.button>
          </div>
        </ScrollReveal>

        {/* Carousel viewport */}
        <ScrollReveal delay={0.1}>
          <div className="overflow-hidden -mx-2 px-2 py-2" ref={emblaRef}>
            <div className="flex -ml-4 sm:-ml-5">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="min-w-0 shrink-0 grow-0 basis-[90%] sm:basis-1/2 lg:basis-1/3 pl-4 sm:pl-5"
                >
                  <ProjectCard project={project} />
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* Dots + View All Projects CTA */}
        <div className="mt-7 sm:mt-8 flex flex-col sm:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-2">
            {scrollSnaps.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Go to slide ${idx + 1}`}
                onClick={() => emblaApi?.scrollTo(idx)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  idx === selectedIndex ? 'w-8 bg-brand-600' : 'w-2.5 bg-slate-300 hover:bg-slate-400'
                }`}
              />
            ))}
          </div>

          <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className="w-full sm:w-auto">
            <Link
              to="/projects"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-asphalt-900 hover:bg-brand-700 text-white px-6 py-3.5 text-sm font-semibold transition-colors shadow-sm"
            >
              <span>{t.featured.viewAll}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
