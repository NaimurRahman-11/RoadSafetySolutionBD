import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FolderKanban,
  HardDrive,
  Images,
  Inbox,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { PostComposer } from '../../components/admin/PostComposer';
import { useSite } from '../../context/SiteContext';
import { dataService } from '../../lib/dataService';
import type { AdminStats, CreateProjectInput, Project } from '../../types';

export function AdminDashboardPage() {
  const { dataVersion, notifyDataChanged } = useSite();
  const [projects, setProjects] = useState<Project[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'BOOKMARKED' | 'PUBLISHED' | 'DRAFT'>('ALL');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Project | null>(null);
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const loadAll = useCallback(async () => {
    const [list, st] = await Promise.all([
      dataService.listProjects({ includeDrafts: true }),
      dataService.getAdminStats(),
    ]);
    setProjects(list);
    setStats(st);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll, dataVersion]);

  const handleSave = async (input: CreateProjectInput, editId?: string) => {
    if (editId) {
      await dataService.updateProject(editId, input);
      showToast('Project updated successfully!');
    } else {
      await dataService.createProject(input);
      showToast(input.status === 'published' ? 'Project published to live site!' : 'Draft saved!');
    }
    setEditing(null);
    notifyDataChanged();
    await loadAll();
  };

  const handleBookmark = async (id: string) => {
    const updated = await dataService.toggleBookmark(id);
    notifyDataChanged();
    await loadAll();
    showToast(
      updated.isBookmarked
        ? '⭐ Bookmarked! Highlighted on Homepage Carousel.'
        : 'Removed from Featured Carousel.'
    );
  };

  const handleToggleStatus = async (p: Project) => {
    await dataService.updateProject(p.id, {
      status: p.status === 'published' ? 'draft' : 'published',
    });
    notifyDataChanged();
    await loadAll();
    showToast(p.status === 'published' ? 'Moved to Drafts.' : 'Published live!');
  };

  const handleDelete = async (p: Project) => {
    if (!window.confirm(`Delete "${p.title}" and all its photos?`)) return;
    await dataService.deleteProject(p.id);
    notifyDataChanged();
    await loadAll();
    showToast('Project deleted.');
  };

  const bookmarkedOrdered = useMemo(
    () =>
      projects
        .filter((p) => p.isBookmarked)
        .sort((a, b) => a.featuredOrder - b.featuredOrder),
    [projects]
  );

  const moveFeatured = async (id: string, dir: -1 | 1) => {
    const ids = bookmarkedOrdered.map((p) => p.id);
    const idx = ids.indexOf(id);
    const target = idx + dir;
    if (idx === -1 || target < 0 || target >= ids.length) return;
    const [moved] = ids.splice(idx, 1);
    ids.splice(target, 0, moved);
    await dataService.reorderFeatured(ids);
    notifyDataChanged();
    await loadAll();
    showToast('Featured carousel order updated!');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (filter === 'BOOKMARKED' && !p.isBookmarked) return false;
      if (filter === 'PUBLISHED' && p.status !== 'published') return false;
      if (filter === 'DRAFT' && p.status !== 'draft') return false;
      if (
        q &&
        !(
          p.title.toLowerCase().includes(q) ||
          p.district.toLowerCase().includes(q) ||
          p.clientType.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [projects, filter, search]);

  return (
    <AdminLayout unreadInquiries={stats?.unreadInquiries}>
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-asphalt-900 text-white px-4 py-3 text-sm font-semibold shadow-2xl border border-white/10">
          {toast}
        </div>
      )}

      <div className="space-y-6">
        {/* Compact Dashboard Stats */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { label: 'Projects', value: stats.publishedProjects, icon: FolderKanban, color: 'text-brand-700 bg-brand-50' },
              { label: 'Bookmarked', value: stats.bookmarkedProjects, icon: Star, color: 'text-amber-600 bg-amber-50' },
              { label: 'Gallery Photos', value: stats.totalImages, icon: Images, color: 'text-blue-600 bg-blue-50' },
              { label: 'Est. Storage', value: `${stats.estimatedStorageMb} MB`, icon: HardDrive, color: 'text-slate-700 bg-slate-200/70' },
              { label: 'New Leads', value: stats.unreadInquiries, icon: Inbox, color: 'text-rose-600 bg-rose-50' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-lg font-extrabold text-asphalt-900 leading-none">{value}</p>
                  <p className="text-[11px] text-slate-500 mt-1 truncate">{label}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Facebook-style Post Composer */}
        <PostComposer
          editingProject={editing}
          onCancelEdit={() => setEditing(null)}
          onSave={handleSave}
        />

        {/* Feed Filter Bar */}
        <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['ALL', `All (${projects.length})`],
                ['BOOKMARKED', `★ Bookmarked (${bookmarkedOrdered.length})`],
                ['PUBLISHED', 'Published'],
                ['DRAFT', 'Drafts'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  filter === key
                    ? 'bg-asphalt-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="relative sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search posts..."
              className="w-full rounded-lg border border-slate-200 bg-slate-50 pl-9 pr-3 py-1.5 text-xs outline-none focus:border-brand-500"
            />
          </div>
        </div>

        {/* Projects Feed (Facebook-like cards) */}
        <div className="space-y-4">
          {filtered.map((p) => {
            const cover = p.images.find((im) => im.id === p.coverImageId) || p.images[0];
            const featuredPos = bookmarkedOrdered.findIndex((b) => b.id === p.id);

            return (
              <article
                key={p.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden"
              >
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4">
                  {/* Cover Thumbnail */}
                  <div className="sm:w-52 shrink-0 aspect-[16/10] sm:aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 relative">
                    {cover && (
                      <img
                        src={cover.thumbUrl || cover.url}
                        alt={p.title}
                        className="w-full h-full object-cover"
                      />
                    )}
                    <span className="absolute bottom-2 right-2 rounded-full bg-black/65 text-white px-2 py-0.5 text-[10px] font-semibold">
                      {p.images.length} photo{p.images.length !== 1 ? 's' : ''}
                    </span>
                    {p.isBookmarked && (
                      <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-amber-400 text-asphalt-950 px-2 py-0.5 text-[10px] font-bold">
                        <Star className="w-3 h-3 fill-current" />#{featuredPos + 1} Featured
                      </span>
                    )}
                  </div>

                  {/* Body */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
                        <span className="rounded-full bg-slate-100 text-slate-700 px-2 py-0.5 text-[11px] font-semibold">
                          {p.clientType}
                        </span>
                        <span className="rounded-full bg-brand-50 text-brand-700 px-2 py-0.5 text-[11px] font-semibold">
                          {p.district}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                            p.status === 'published'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {p.status}
                        </span>
                        <span className="text-[11px] text-slate-400 ml-auto">{p.completedDate}</span>
                      </div>
                      <h3 className="text-base sm:text-lg font-bold text-asphalt-900">{p.title}</h3>
                      <p className="text-xs sm:text-sm text-slate-600 mt-1 line-clamp-2">
                        {p.summary}
                      </p>
                    </div>

                    {/* Facebook-style action row */}
                    <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleBookmark(p.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                          p.isBookmarked
                            ? 'bg-amber-400 hover:bg-amber-500 text-asphalt-950'
                            : 'bg-slate-100 hover:bg-amber-50 text-slate-700'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${p.isBookmarked ? 'fill-current' : ''}`} />
                        {p.isBookmarked ? 'Bookmarked' : 'Bookmark'}
                      </button>

                      {p.isBookmarked && filter === 'BOOKMARKED' && (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveFeatured(p.id, -1)}
                            disabled={featuredPos <= 0}
                            title="Move earlier in carousel"
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-30"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveFeatured(p.id, 1)}
                            disabled={featuredPos >= bookmarkedOrdered.length - 1}
                            title="Move later in carousel"
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-30"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          setEditing(p);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 hover:bg-brand-50 hover:text-brand-700 text-slate-700 px-3 py-1.5 text-xs font-semibold transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleStatus(p)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 text-xs font-semibold transition-colors"
                      >
                        {p.status === 'published' ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            Unpublish
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            Publish
                          </>
                        )}
                      </button>

                      <Link
                        to={`/projects/${p.slug}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-700 px-3 py-1.5 text-xs font-semibold transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        View
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        className="ml-auto inline-flex items-center gap-1 rounded-lg hover:bg-red-50 text-red-600 px-2.5 py-1.5 text-xs font-semibold transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}

          {filtered.length === 0 && (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm">
              No projects match this filter.
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
