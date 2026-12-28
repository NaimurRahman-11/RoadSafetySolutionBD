import { useEffect, useMemo, useState } from 'react';
import { Search, Star, X } from 'lucide-react';
import { ProjectCard } from '../components/projects/ProjectCard';
import { buildBreadcrumbSchema, SEOHead } from '../components/layout/SEOHead';
import { useLanguage } from '../context/LanguageContext';
import { useSite } from '../context/SiteContext';
import { dataService } from '../lib/dataService';
import { CLIENT_TYPES, type ClientType, type Project } from '../types';

export function ProjectsPage() {
  const { t } = useLanguage();
  const { dataVersion } = useSite();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [district, setDistrict] = useState('ALL');
  const [clientType, setClientType] = useState<ClientType | 'ALL'>('ALL');
  const [featuredOnly, setFeaturedOnly] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    dataService.listProjects().then((all) => {
      if (active) {
        setProjects(all);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [dataVersion]);

  const districts = useMemo(() => {
    return [...new Set(projects.map((p) => p.district))].sort();
  }, [projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (featuredOnly && !p.isBookmarked) return false;
      if (district !== 'ALL' && p.district !== district) return false;
      if (clientType !== 'ALL' && p.clientType !== clientType) return false;
      if (
        q &&
        !(
          p.title.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.district.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });

    // Always display Featured (bookmarked) projects first in exact admin priority order
    list.sort((a, b) => {
      if (a.isBookmarked !== b.isBookmarked) return a.isBookmarked ? -1 : 1;
      if (a.isBookmarked && b.isBookmarked) {
        return (
          a.featuredOrder - b.featuredOrder ||
          b.completedDate.localeCompare(a.completedDate)
        );
      }
      return (
        b.completedDate.localeCompare(a.completedDate) ||
        b.createdAt.localeCompare(a.createdAt)
      );
    });

    return list;
  }, [projects, search, district, clientType, featuredOnly]);

  const hasFilters = Boolean(search || district !== 'ALL' || clientType !== 'ALL' || featuredOnly);

  const clearAll = () => {
    setSearch('');
    setDistrict('ALL');
    setClientType('ALL');
    setFeaturedOnly(false);
  };

  return (
    <>
      <SEOHead
        title="Road Marking Projects BD | Completed Thermoplastic Projects — Road Safety Solutions"
        description="Explore completed Thermoplastic Road Marking projects across Naogaon, Bogura, Rajshahi, Pabna, and Bangladesh for RHD, LGED, and municipalities (5.00 mm to 7.00 mm durability)."
        jsonLd={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Projects', path: '/projects' },
        ])}
      />

      <section className="bg-asphalt-900 text-white py-14 sm:py-16 relative overflow-hidden">
        <div className="absolute inset-0 asphalt-grid opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-signal-400">
            {t.projectsPage.eyebrow}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            {t.projectsPage.title}
          </h1>
          <p className="text-slate-300 max-w-2xl text-sm sm:text-base">
            {t.projectsPage.subtitle}
          </p>
        </div>
      </section>

      <section className="py-10 sm:py-14 bg-slate-50 min-h-[60vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Filter Toolbar */}
          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4 sm:p-5 mb-8 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-5 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.projectsPage.searchPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white pl-10 pr-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                />
              </div>

              <select
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="md:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
              >
                <option value="ALL">{t.projectsPage.allDistricts}</option>
                {districts.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                value={clientType}
                onChange={(e) => setClientType(e.target.value as ClientType | 'ALL')}
                className="md:col-span-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
              >
                <option value="ALL">{t.projectsPage.allClients}</option>
                {CLIENT_TYPES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setFeaturedOnly((v) => !v)}
                className={`md:col-span-2 inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  featuredOnly
                    ? 'bg-signal-500 text-asphalt-950 border-signal-500'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Star className={`w-4 h-4 ${featuredOnly ? 'fill-current' : ''}`} />
                <span className="truncate">{t.projectsPage.featuredOnly}</span>
              </button>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>
                {t.projectsPage.showing}{' '}
                <strong className="text-asphalt-900">{filtered.length}</strong> {t.projectsPage.of}{' '}
                <strong className="text-asphalt-900">{projects.length}</strong>{' '}
                {t.projectsPage.projects}
              </span>
              {hasFilters && (
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex items-center gap-1 text-brand-700 hover:text-brand-800 font-semibold"
                >
                  <X className="w-3.5 h-3.5" />
                  {t.projectsPage.clearFilters}
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div key={n} className="h-80 rounded-2xl bg-slate-200 animate-pulse" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-4">
              <p className="text-slate-600">{t.projectsPage.empty}</p>
              <button
                type="button"
                onClick={clearAll}
                className="rounded-xl bg-brand-600 text-white px-5 py-2.5 text-sm font-semibold"
              >
                {t.projectsPage.clearFilters}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((p) => (
                <ProjectCard key={p.id} project={p} />
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
