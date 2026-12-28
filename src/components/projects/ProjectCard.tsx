import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Images, MapPin, Star } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import type { ClientType, Project } from '../../types';

interface ProjectCardProps {
  project: Project;
}

interface CardTheme {
  stripe: string;
  cardBg: string;
  border: string;
  hoverBorder: string;
  hoverShadow: string;
  clientBadge: string;
  districtChip: string;
  titleHover: string;
  divider: string;
  ctaPill: string;
}

const CLIENT_THEMES: Record<ClientType, CardTheme> = {
  LGED: {
    stripe: 'bg-gradient-to-r from-emerald-500 via-teal-500 to-green-600',
    cardBg: 'bg-gradient-to-b from-white via-emerald-50/45 to-teal-50/80',
    border: 'border-emerald-200/80',
    hoverBorder: 'hover:border-emerald-400',
    hoverShadow: 'hover:shadow-emerald-500/15',
    clientBadge: 'bg-emerald-700 text-white shadow-sm',
    districtChip: 'bg-emerald-100 text-emerald-800 border border-emerald-200/80',
    titleHover: 'group-hover:text-emerald-700',
    divider: 'border-emerald-200/70',
    ctaPill: 'bg-emerald-600 text-white group-hover:bg-emerald-700',
  },
  RHD: {
    stripe: 'bg-gradient-to-r from-blue-600 via-indigo-500 to-sky-500',
    cardBg: 'bg-gradient-to-b from-white via-blue-50/45 to-indigo-50/80',
    border: 'border-blue-200/80',
    hoverBorder: 'hover:border-blue-400',
    hoverShadow: 'hover:shadow-blue-500/15',
    clientBadge: 'bg-blue-700 text-white shadow-sm',
    districtChip: 'bg-blue-100 text-blue-800 border border-blue-200/80',
    titleHover: 'group-hover:text-blue-700',
    divider: 'border-blue-200/70',
    ctaPill: 'bg-blue-600 text-white group-hover:bg-blue-700',
  },
  Municipality: {
    stripe: 'bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500',
    cardBg: 'bg-gradient-to-b from-white via-amber-50/50 to-orange-50/80',
    border: 'border-amber-200/85',
    hoverBorder: 'hover:border-amber-400',
    hoverShadow: 'hover:shadow-amber-500/15',
    clientBadge: 'bg-amber-600 text-white shadow-sm',
    districtChip: 'bg-amber-100 text-amber-900 border border-amber-200/80',
    titleHover: 'group-hover:text-amber-700',
    divider: 'border-amber-200/70',
    ctaPill: 'bg-amber-600 text-white group-hover:bg-amber-700',
  },
  Private: {
    stripe: 'bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500',
    cardBg: 'bg-gradient-to-b from-white via-violet-50/45 to-purple-50/80',
    border: 'border-violet-200/80',
    hoverBorder: 'hover:border-violet-400',
    hoverShadow: 'hover:shadow-violet-500/15',
    clientBadge: 'bg-violet-700 text-white shadow-sm',
    districtChip: 'bg-violet-100 text-violet-800 border border-violet-200/80',
    titleHover: 'group-hover:text-violet-700',
    divider: 'border-violet-200/70',
    ctaPill: 'bg-violet-600 text-white group-hover:bg-violet-700',
  },
  Factory: {
    stripe: 'bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-500',
    cardBg: 'bg-gradient-to-b from-white via-cyan-50/45 to-sky-50/80',
    border: 'border-cyan-200/80',
    hoverBorder: 'hover:border-cyan-400',
    hoverShadow: 'hover:shadow-cyan-500/15',
    clientBadge: 'bg-cyan-700 text-white shadow-sm',
    districtChip: 'bg-cyan-100 text-cyan-800 border border-cyan-200/80',
    titleHover: 'group-hover:text-cyan-700',
    divider: 'border-cyan-200/70',
    ctaPill: 'bg-cyan-600 text-white group-hover:bg-cyan-700',
  },
  'Car Park': {
    stripe: 'bg-gradient-to-r from-rose-500 via-pink-500 to-orange-400',
    cardBg: 'bg-gradient-to-b from-white via-rose-50/45 to-pink-50/80',
    border: 'border-rose-200/80',
    hoverBorder: 'hover:border-rose-400',
    hoverShadow: 'hover:shadow-rose-500/15',
    clientBadge: 'bg-rose-600 text-white shadow-sm',
    districtChip: 'bg-rose-100 text-rose-800 border border-rose-200/80',
    titleHover: 'group-hover:text-rose-700',
    divider: 'border-rose-200/70',
    ctaPill: 'bg-rose-600 text-white group-hover:bg-rose-700',
  },
  Other: {
    stripe: 'bg-gradient-to-r from-teal-500 via-emerald-500 to-slate-600',
    cardBg: 'bg-gradient-to-b from-white via-slate-50/60 to-teal-50/60',
    border: 'border-slate-200',
    hoverBorder: 'hover:border-teal-400',
    hoverShadow: 'hover:shadow-teal-500/15',
    clientBadge: 'bg-asphalt-900 text-white shadow-sm',
    districtChip: 'bg-slate-200/80 text-slate-800 border border-slate-300/70',
    titleHover: 'group-hover:text-teal-700',
    divider: 'border-slate-200/80',
    ctaPill: 'bg-asphalt-900 text-white group-hover:bg-brand-700',
  },
};

export function ProjectCard({ project }: ProjectCardProps) {
  const { t } = useLanguage();
  const cover =
    project.images.find((im) => im.id === project.coverImageId) || project.images[0];
  const theme = CLIENT_THEMES[project.clientType] || CLIENT_THEMES.Other;

  return (
    <motion.div whileTap={{ scale: 0.985 }} className="h-full">
      <Link
        to={`/projects/${project.slug}`}
        className={`group flex flex-col rounded-2xl border overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 h-full ${theme.cardBg} ${theme.border} ${theme.hoverBorder} ${theme.hoverShadow}`}
      >
        {/* Vibrant top color stripe */}
        <div className={`h-1.5 w-full ${theme.stripe}`} />

        <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
          {cover ? (
            <img
              src={cover.thumbUrl || cover.url}
              alt={`${project.title} — ${project.serviceType} in ${project.district}, Bangladesh`}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
              No image
            </div>
          )}

          {/* Subtle bottom image scrim for depth */}
          <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/45 to-transparent pointer-events-none" />

          {/* Top badges */}
          <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide ${theme.clientBadge}`}
              >
                {project.clientType}
              </span>
              {project.isBookmarked && (
                <span className="inline-flex items-center gap-1 rounded-full bg-signal-400 text-asphalt-950 px-2.5 py-0.5 text-[11px] font-bold shadow-sm">
                  <Star className="w-3 h-3 fill-current" />
                  {t.featured.featuredBadge}
                </span>
              )}
            </div>
            {project.images.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-black/70 text-white px-2.5 py-0.5 text-[11px] font-medium">
                <Images className="w-3 h-3" />
                {project.images.length}
              </span>
            )}
          </div>
        </div>

        <div className="p-5 flex flex-col flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs mb-2.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold ${theme.districtChip}`}
            >
              <MapPin className="w-3 h-3" />
              {project.district}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-500 font-medium">
              <Calendar className="w-3.5 h-3.5" />
              {project.completedDate}
            </span>
          </div>

          <h3
            className={`text-base sm:text-lg font-extrabold text-asphalt-900 transition-colors line-clamp-2 ${theme.titleHover}`}
          >
            {project.title}
          </h3>

          <p className="text-sm text-slate-600 mt-2 line-clamp-2 flex-1">{project.summary}</p>

          <div
            className={`mt-4 pt-3 border-t flex items-center justify-between gap-2 ${theme.divider}`}
          >
            <span className="text-[11px] font-semibold text-slate-600 truncate">
              {project.serviceType}
            </span>
            <span
              className={`inline-flex items-center rounded-lg px-2.5 py-1 text-[11px] font-bold whitespace-nowrap transition-colors shadow-sm ${theme.ctaPill}`}
            >
              {t.featured.viewProject} →
            </span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
