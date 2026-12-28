import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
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
  X,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { ConfirmDialog, ToastStack, type ToastItem } from '../../components/admin/AdminFeedback';
import { PostComposer } from '../../components/admin/PostComposer';
import { useSite } from '../../context/SiteContext';
import { dataService } from '../../lib/dataService';
import { CLIENT_TYPES, type AdminStats, type ClientType, type CreateProjectInput, type Project } from '../../types';

type SortOption = 'newest' | 'oldest' | 'title' | 'featured';

export function AdminDashboardPage() {
  const { dataVersion, notifyDataChanged } = useSite();
  const feedTopRef = useRef<HTMLDivElement>(null);

  const [projects, setProjects] = useState<Project[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);

  // Filter + Sort + Pagination state
  const [filter, setFilter] = useState<'ALL' | 'BOOKMARKED' | 'PUBLISHED' | 'DRAFT'>('ALL');
  const [districtFilter, setDistrictFilter] = useState<string>('ALL');
  const [clientFilter, setClientFilter] = useState<ClientType | 'ALL'>('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  // Editing + Delete Confirm + Toasts
  const [editing, setEditing] = useState<Project | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((message: string, type: ToastItem['type'] = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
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

  // Reset to page 1 whenever filters/sort/search/pageSize change
  useEffect(() => {
    setPage(1);
  }, [filter, districtFilter, clientFilter, sortBy, search, pageSize]);

  const districts = useMemo(
    () => [...new Set(projects.map((p) => p.district))].sort(),
    [projects]
  );

  const handleSave = async (input: CreateProjectInput, editId?: string) => {
    try {
      if (editId) {
        await dataService.updateProject(editId, input);
        pushToast(`"${input.title}" updated successfully!`, 'success');
      } else {
        await dataService.createProject(input);
        pushToast(
          input.status === 'published'
            ? `"${input.title}" published live!`
            : `"${input.title}" saved as draft.`,
          'success'
        );
        setPage(1);
      }
      setEditing(null);
      notifyDataChanged();
      await loadAll();
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Failed to save project.', 'error');
      throw err;
    }
  };

  const handleBookmark = async (id: string) => {
    try {
      const updated = await dataService.toggleBookmark(id);
      notifyDataChanged();
      await loadAll();
      pushToast(
        updated.isBookmarked
          ? 'Bookmarked! Now highlighted in Homepage Carousel.'
          : 'Removed from Featured Carousel.',
        updated.isBookmarked ? 'success' : 'info'
      );
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Could not update bookmark.', 'error');
    }
  };

  const handleToggleStatus = async (p: Project) => {
    const nextStatus = p.status === 'published' ? 'draft' : 'published';
    try {
      await dataService.updateProject(p.id, { status: nextStatus });
      notifyDataChanged();
      await loadAll();
      pushToast(
        nextStatus === 'published'
          ? `"${p.title}" is now published live!`
          : `"${p.title}" moved to Drafts.`,
        nextStatus === 'published' ? 'success' : 'info'
      );
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Status update failed.', 'error');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const title = deleteTarget.title;
      await dataService.deleteProject(deleteTarget.id);
      setDeleteTarget(null);
      notifyDataChanged();
      await loadAll();
      pushToast(`"${title}" deleted permanently.`, 'success');
    } catch (err) {
      pushToast(err instanceof Error ? err.message : 'Delete failed.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const bookmarkedOrdered = useMemo(
    () =>
      projects
        .filter((p) => p.isBookmarked)
        .sort(
          (a, b) =>
            a.featuredOrder - b.featuredOrder ||
            b.completedDate.localeCompare(a.completedDate)
        ),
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
    pushToast('Featured carousel order updated!', 'success');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = projects.filter((p) => {
      if (filter === 'BOOKMARKED' && !p.isBookmarked) return false;
      if (filter === 'PUBLISHED' && p.status !== 'published') return false;
      if (filter === 'DRAFT' && p.status !== 'draft') return false;
      if (districtFilter !== 'ALL' && p.district !== districtFilter) return false;
      if (clientFilter !== 'ALL' && p.clientType !== clientFilter) return false;
      if (
        q &&
        !(
          p.title.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.district.toLowerCase().includes(q) ||
          p.clientType.toLowerCase().includes(q)
        )
      ) {
        return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (sortBy === 'oldest') return a.completedDate.localeCompare(b.completedDate);
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'featured') {
        if (a.isBookmarked !== b.isBookmarked) return a.isBookmarked ? -1 : 1;
        return a.featuredOrder - b.featuredOrder;
      }
      return b.createdAt.localeCompare(a.createdAt);
    });

    return list;
  }, [projects, filter, districtFilter, clientFilter, sortBy, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const paginated = filtered.slice(startIdx, startIdx + pageSize);

  const hasExtraFilters =
    filter !== 'ALL' || districtFilter !== 'ALL' || clientFilter !== 'ALL' || search.trim() !== '';

  const clearFilters = () => {
    setFilter('ALL');
    setDistrictFilter('ALL');
    setClientFilter('ALL');
    setSortBy('newest');
    setSearch('');
  };

  const goToPage = (next: number) => {
    const clamped = Math.max(1, Math.min(totalPages, next));
    setPage(clamped);
    feedTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <AdminLayout unreadInquiries={stats?.unreadInquiries}>
      <ToastStack toasts={toasts} onDismiss={dismissToast} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete this project?"
        message={`Are you sure you want to permanently delete "${deleteTarget?.title || ''}" and all of its ${deleteTarget?.images.length || 0} photo(s)? This cannot be undone.`}
        confirmLabel="Yes, Delete Project"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />

      <div className="space-y-6">
        {/* Compact Dashboard Stats */}
        {stats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { label: 'Published', value: stats.publishedProjects, icon: FolderKanban, color: 'text-brand-700 bg-brand-50' },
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

        {/* Feed Filter, Search, Sort & Count Bar */}
        <div ref={feedTopRef} className="scroll-mt-32 bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ['ALL', `All (${projects.length})`],
                ['BOOKMARKED', `★ Bookmarked (${bookmarkedOrdered.length})`],
                ['PUBLISHED', `Published (${projects.filter((p) => p.status === 'published').length})`],
                ['DRAFT', `Drafts (${projects.filter((p) => p.status === 'draft').length})`],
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

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5">
            <div className="relative lg:col-span-4">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search title, location, district..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 focus:bg-white pl-9 pr-3 py-2 text-xs outline-none focus:border-brand-500"
              />
            </div>

            <select
              value={districtFilter}
              onChange={(e) => setDistrictFilter(e.target.value)}
              className="lg:col-span-3 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium outline-none focus:border-brand-500"
            >
              <option value="ALL">All Districts</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              value={clientFilter}
              onChange={(e) => setClientFilter(e.target.value as ClientType | 'ALL')}
              className="lg:col-span-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium outline-none focus:border-brand-500"
            >
              <option value="ALL">All Clients</option>
              {CLIENT_TYPES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="lg:col-span-3 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium outline-none focus:border-brand-500"
            >
              <option value="newest">Sort: Newest First</option>
              <option value="oldest">Sort: Oldest First</option>
              <option value="featured">Sort: Featured First</option>
              <option value="title">Sort: Title (A–Z)</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-slate-500">
            <span>
              {filtered.length === 0 ? (
                '0 matching projects'
              ) : (
                <>
                  Showing <strong className="text-asphalt-900">{startIdx + 1}–{Math.min(startIdx + pageSize, filtered.length)}</strong> of{' '}
                  <strong className="text-asphalt-900">{filtered.length}</strong> project(s)
                </>
              )}
            </span>

            <div className="flex items-center gap-3">
              {hasExtraFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 text-brand-700 hover:text-brand-800 font-semibold"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear Filters
                </button>
              )}
              <label className="inline-flex items-center gap-1.5">
                <span>Per page:</span>
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold outline-none"
                >
                  <option value={6}>6</option>
                  <option value={10}>10</option>
                  <option value={20}>20</option>
                </select>
              </label>
            </div>
          </div>
        </div>

        {/* Projects Feed (Facebook-like cards) */}
        <div className="space-y-4">
          {paginated.map((p) => {
            const cover = p.images.find((im) => im.id === p.coverImageId) || p.images[0];
            const featuredPos = bookmarkedOrdered.findIndex((b) => b.id === p.id);

            return (
              <article
                key={p.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden hover:border-slate-300 transition-colors"
              >
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4">
                  {/* Cover Thumbnail */}
                  <div className="sm:w-52 shrink-0 aspect-[16/10] sm:aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 relative">
                    {cover && (
                      <img
                        src={cover.thumbUrl || cover.url}
                        alt={p.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                    )}
                    <span className="absolute bottom-2 right-2 rounded-full bg-black/70 text-white px-2 py-0.5 text-[10px] font-semibold">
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

                      {p.isBookmarked && (filter === 'BOOKMARKED' || sortBy === 'featured') && (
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
                        onClick={() => setDeleteTarget(p)}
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
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
              <p className="text-slate-600 text-sm">No projects match your current filters.</p>
              {hasExtraFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="rounded-xl bg-brand-600 text-white px-4 py-2 text-xs font-bold"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <nav
            aria-label="Admin projects pagination"
            className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm"
          >
            <p className="text-xs text-slate-500">
              Page <strong className="text-asphalt-900">{safePage}</strong> of{' '}
              <strong className="text-asphalt-900">{totalPages}</strong>
            </p>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => goToPage(safePage - 1)}
                disabled={safePage <= 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                <ChevronLeft className="w-4 h-4" />
                Prev
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => goToPage(n)}
                  className={`min-w-[34px] h-[34px] rounded-lg text-xs font-bold transition-colors ${
                    n === safePage
                      ? 'bg-brand-600 text-white shadow-sm'
                      : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {n}
                </button>
              ))}

              <button
                type="button"
                onClick={() => goToPage(safePage + 1)}
                disabled={safePage >= totalPages}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 px-3 py-1.5 text-xs font-semibold text-slate-700"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </nav>
        )}
      </div>
    </AdminLayout>
  );
}
