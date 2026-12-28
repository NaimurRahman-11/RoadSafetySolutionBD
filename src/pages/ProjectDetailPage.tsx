import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Calendar,
  MapPin,
  Maximize2,
  Share2,
  Star,
  Wrench,
} from 'lucide-react';
import { WhatsAppIcon } from '../components/ui/WhatsAppIcon';
import { LightboxModal } from '../components/gallery/LightboxModal';
import { ProjectCard } from '../components/projects/ProjectCard';
import { buildBreadcrumbSchema, SEOHead } from '../components/layout/SEOHead';
import { useLanguage } from '../context/LanguageContext';
import { useSite } from '../context/SiteContext';
import { trackEvent } from '../lib/analytics';
import { dataService } from '../lib/dataService';
import type { Project } from '../types';

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useLanguage();
  const { settings, dataVersion } = useSite();
  const [project, setProject] = useState<Project | null>(null);
  const [related, setRelated] = useState<Project[]>([]);
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setActiveImgIdx(0);
    Promise.all([dataService.getProjectBySlug(slug), dataService.listProjects()]).then(
      ([found, all]) => {
        if (!active) return;
        setProject(found);
        setRelated(all.filter((p) => p.slug !== slug).slice(0, 3));
        setLoading(false);
        if (found) {
          trackEvent('project_view', { project_slug: found.slug, district: found.district });
        }
      }
    );
    return () => {
      active = false;
    };
  }, [slug, dataVersion]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="h-96 rounded-2xl bg-slate-200 animate-pulse" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="text-3xl font-bold text-asphalt-900">Project not found</h1>
        <Link to="/projects" className="inline-flex items-center gap-2 text-brand-600 font-semibold">
          <ArrowLeft className="w-4 h-4" />
          {t.projectsPage.backToProjects}
        </Link>
      </div>
    );
  }

  const activeImg = project.images[activeImgIdx] || project.images[0];
  const shareUrl = window.location.href;
  const waUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    `Hello, I saw your "${project.title}" project and want to discuss a similar road marking requirement.`
  )}`;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: project.title, url: shareUrl });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <>
      <SEOHead
        title={`${project.title} | Thermoplastic Road Marking — Road Marking BD`}
        description={`${project.summary} (5.00 mm to 7.00 mm reflective thermoplastic road marking in ${project.district}, Bangladesh.)`}
        image={activeImg?.url}
        type="article"
        jsonLd={[
          buildBreadcrumbSchema([
            { name: 'Home', path: '/' },
            { name: 'Projects', path: '/projects' },
            { name: project.title, path: `/projects/${project.slug}` },
          ]),
          {
            '@context': 'https://schema.org',
            '@type': 'CreativeWork',
            name: project.title,
            description: project.summary,
            datePublished: project.completedDate,
            image: activeImg?.url,
            creator: { '@type': 'Organization', name: 'Road Safety Solutions' },
            locationCreated: { '@type': 'Place', name: `${project.location}, ${project.district}, Bangladesh` },
          },
        ]}
      />

      <div className="bg-slate-50 py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-brand-700 mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.projectsPage.backToProjects}
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Image Gallery */}
            <div className="lg:col-span-7 space-y-3">
              <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-slate-200 border border-slate-200 shadow-md group">
                {activeImg && (
                  <img
                    src={activeImg.url}
                    alt={activeImg.caption || project.title}
                    className="w-full h-full object-cover cursor-zoom-in"
                    onClick={() => setLightboxIdx(activeImgIdx)}
                  />
                )}
                <button
                  type="button"
                  onClick={() => setLightboxIdx(activeImgIdx)}
                  aria-label="Zoom image"
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl bg-black/60 hover:bg-black/80 text-white px-3 py-1.5 text-xs font-semibold backdrop-blur-sm transition-colors"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                  Zoom
                </button>
              </div>

              {project.images.length > 1 && (
                <div className="grid grid-cols-5 gap-2.5">
                  {project.images.map((im, idx) => (
                    <button
                      key={im.id}
                      type="button"
                      onClick={() => setActiveImgIdx(idx)}
                      className={`aspect-[4/3] rounded-xl overflow-hidden border-2 transition-all ${
                        idx === activeImgIdx
                          ? 'border-brand-600 ring-2 ring-brand-600/20'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={im.thumbUrl || im.url}
                        alt={im.caption || `${project.title} — photo ${idx + 1}`}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Project Details Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-7 space-y-6 sticky top-28">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-full bg-asphalt-900 text-white px-3 py-1 text-xs font-semibold">
                      {project.clientType}
                    </span>
                    {project.isBookmarked && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-signal-500 text-asphalt-950 px-3 py-1 text-xs font-bold">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {t.featured.featuredBadge}
                      </span>
                    )}
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-asphalt-900 leading-tight">
                    {project.title}
                  </h1>
                </div>

                {/* Metadata grid */}
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                    <p className="text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-brand-600" />
                      {t.projectsPage.districtLabel}
                    </p>
                    <p className="font-bold text-asphalt-900 mt-0.5 text-sm">{project.district}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                    <p className="text-slate-500 flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-brand-600" />
                      {t.projectsPage.clientLabel}
                    </p>
                    <p className="font-bold text-asphalt-900 mt-0.5 text-sm">{project.clientType}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                    <p className="text-slate-500 flex items-center gap-1">
                      <Wrench className="w-3.5 h-3.5 text-brand-600" />
                      {t.projectsPage.serviceLabel}
                    </p>
                    <p className="font-bold text-asphalt-900 mt-0.5 leading-snug">{project.serviceType}</p>
                  </div>
                  <div className="rounded-xl bg-slate-50 border border-slate-100 p-3">
                    <p className="text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-brand-600" />
                      {t.projectsPage.dateLabel}
                    </p>
                    <p className="font-bold text-asphalt-900 mt-0.5 text-sm">{project.completedDate}</p>
                  </div>
                </div>

                {/* Story */}
                <div className="space-y-3 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                  {project.description}
                </div>

                {/* Actions */}
                <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-2.5">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackEvent('whatsapp_click', { location: 'project_detail' })}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white px-4 py-3 text-sm font-semibold transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    Inquire Similar Work
                  </a>
                  <button
                    type="button"
                    onClick={handleShare}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 px-4 py-3 text-sm font-semibold transition-colors"
                  >
                    <Share2 className="w-4 h-4" />
                    {copied ? 'Link Copied!' : t.projectsPage.shareProject}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Related */}
          {related.length > 0 && (
            <div className="mt-16 pt-12 border-t border-slate-200">
              <h2 className="text-2xl font-extrabold text-asphalt-900 mb-6">
                {t.projectsPage.relatedTitle}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {related.map((p) => (
                  <ProjectCard key={p.id} project={p} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <LightboxModal
        photos={project.images.map((im) => ({
          url: im.url,
          caption: im.caption || project.title,
          subtitle: `${project.location} · ${project.clientType}`,
        }))}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </>
  );
}
