import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Images, MapPin, Star } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import type { Project } from '../../types';

interface ProjectCardProps {
  project: Project;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const { t } = useLanguage();
  const cover =
    project.images.find((im) => im.id === project.coverImageId) || project.images[0];

  return (
    <motion.div whileTap={{ scale: 0.985 }} className="h-full">
    <Link
      to={`/projects/${project.slug}`}
      className="group flex flex-col bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:border-brand-300 transition-all duration-300 hover:-translate-y-1 h-full"
    >
      <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
        {cover ? (
          <img
            src={cover.thumbUrl || cover.url}
            alt={project.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
            No image
          </div>
        )}

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center rounded-full bg-asphalt-900/85 backdrop-blur-sm text-white px-2.5 py-0.5 text-[11px] font-semibold">
              {project.clientType}
            </span>
            {project.isBookmarked && (
              <span className="inline-flex items-center gap-1 rounded-full bg-signal-500 text-asphalt-950 px-2.5 py-0.5 text-[11px] font-bold shadow-sm">
                <Star className="w-3 h-3 fill-current" />
                {t.featured.featuredBadge}
              </span>
            )}
          </div>
          {project.images.length > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/60 backdrop-blur-sm text-white px-2.5 py-0.5 text-[11px] font-medium">
              <Images className="w-3 h-3" />
              {project.images.length}
            </span>
          )}
        </div>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <div className="flex items-center gap-3 text-xs text-slate-500 mb-2">
          <span className="inline-flex items-center gap-1 font-medium text-brand-700">
            <MapPin className="w-3.5 h-3.5" />
            {project.district}
          </span>
          <span className="inline-flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {project.completedDate}
          </span>
        </div>

        <h3 className="text-base sm:text-lg font-bold text-asphalt-900 group-hover:text-brand-700 transition-colors line-clamp-2">
          {project.title}
        </h3>

        <p className="text-sm text-slate-600 mt-2 line-clamp-2 flex-1">
          {project.summary}
        </p>

        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-brand-600">
          <span>{project.serviceType}</span>
          <span className="group-hover:translate-x-0.5 transition-transform">
            {t.featured.viewProject} →
          </span>
        </div>
      </div>
    </Link>
    </motion.div>
  );
}
