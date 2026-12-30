import type {
  AdminStats,
  AuthSession,
  CreateEquipmentInput,
  CreateProjectInput,
  EquipmentItem,
  GalleryItem,
  Inquiry,
  InquiryStatus,
  Project,
  ProjectFiltersState,
  SiteSettings,
} from '../../types';

const API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined) || '/api';

let csrfToken: string | undefined;

async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (csrfToken) {
    headers.set('X-CSRF-Token', csrfToken);
  }
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers,
    credentials: 'include',
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: `Request failed (${res.status})` }));
    throw new Error(err.error || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

/**
 * Stage 2 Production Adapter — connects seamlessly to PHP 8.x REST API + MySQL
 * hosted on srhostbd.com when VITE_STORAGE_MODE=api.
 */
export const apiStoreAdapter = {
  isDemoMode: false,

  async listProjects(filters: ProjectFiltersState = {}): Promise<Project[]> {
    const params = new URLSearchParams();
    if (filters.bookmarkedOnly) params.set('bookmarked', '1');
    if (filters.district && filters.district !== 'ALL') params.set('district', filters.district);
    if (filters.clientType && filters.clientType !== 'ALL') params.set('client', filters.clientType);
    if (filters.serviceType && filters.serviceType !== 'ALL') params.set('service', filters.serviceType);
    if (filters.search?.trim()) params.set('search', filters.search.trim());
    if (filters.includeDrafts) params.set('include_drafts', '1');
    const qs = params.toString();
    return apiFetch<Project[]>(`/projects.php${qs ? `?${qs}` : ''}`);
  },

  async getProjectBySlug(slug: string): Promise<Project | null> {
    try {
      return await apiFetch<Project>(`/projects.php?slug=${encodeURIComponent(slug)}`);
    } catch {
      return null;
    }
  },

  async getProjectById(id: string): Promise<Project | null> {
    try {
      return await apiFetch<Project>(`/projects.php?id=${encodeURIComponent(id)}`);
    } catch {
      return null;
    }
  },

  async listGallery(opts: { featuredOnly?: boolean; clientType?: string } = {}): Promise<GalleryItem[]> {
    const params = new URLSearchParams();
    if (opts.featuredOnly) params.set('featured', '1');
    if (opts.clientType && opts.clientType !== 'ALL') params.set('client', opts.clientType);
    const qs = params.toString();
    return apiFetch<GalleryItem[]>(`/gallery.php${qs ? `?${qs}` : ''}`);
  },

  async createProject(input: CreateProjectInput): Promise<Project> {
    const created = await apiFetch<Project>('/projects.php', {
      method: 'POST',
      body: JSON.stringify({
        title: input.title,
        titleBn: input.titleBn,
        summary: input.summary,
        description: input.description,
        location: input.location,
        district: input.district,
        clientType: input.clientType,
        serviceType: input.serviceType,
        completedDate: input.completedDate,
        isBookmarked: input.isBookmarked,
        status: input.status,
      }),
    });

    const newUploads = input.images.filter((im) => im.fullBlob);
    if (newUploads.length > 0) {
      const fd = new FormData();
      fd.append('project_id', created.id);
      newUploads.forEach((im, idx) => {
        if (im.fullBlob) fd.append(`full_${idx}`, im.fullBlob, `photo_${idx}.webp`);
        if (im.thumbBlob) fd.append(`thumb_${idx}`, im.thumbBlob, `thumb_${idx}.webp`);
        fd.append(`caption_${idx}`, im.caption || '');
        fd.append(`width_${idx}`, String(im.width || 0));
        fd.append(`height_${idx}`, String(im.height || 0));
        fd.append(`size_kb_${idx}`, String(im.sizeKb || 0));
      });
      await apiFetch('/images.php', { method: 'POST', body: fd });
    }

    const refreshed = (await this.getProjectById(created.id)) || created;
    if (
      input.coverIndex !== undefined &&
      input.coverIndex > 0 &&
      refreshed.images[input.coverIndex]
    ) {
      const coverId = refreshed.images[input.coverIndex].id;
      await apiFetch<Project>(`/projects.php?id=${encodeURIComponent(created.id)}`, {
        method: 'PUT',
        body: JSON.stringify({ coverImageId: coverId }),
      });
      refreshed.coverImageId = coverId;
    }
    return refreshed;
  },

  async updateProject(id: string, input: Partial<CreateProjectInput>): Promise<Project> {
    const keepImages = input.images
      ? input.images
          .filter((im) => im.existingId)
          .map((im) => ({ id: im.existingId, caption: im.caption || '' }))
      : undefined;

    await apiFetch<Project>(`/projects.php?id=${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({
        title: input.title,
        titleBn: input.titleBn,
        summary: input.summary,
        description: input.description,
        location: input.location,
        district: input.district,
        clientType: input.clientType,
        serviceType: input.serviceType,
        completedDate: input.completedDate,
        isBookmarked: input.isBookmarked,
        status: input.status,
        keepImages,
      }),
    });

    if (input.images) {
      const newUploads = input.images.filter((im) => im.fullBlob);
      if (newUploads.length > 0) {
        const fd = new FormData();
        fd.append('project_id', id);
        newUploads.forEach((im, idx) => {
          if (im.fullBlob) fd.append(`full_${idx}`, im.fullBlob, `photo_${idx}.webp`);
          if (im.thumbBlob) fd.append(`thumb_${idx}`, im.thumbBlob, `thumb_${idx}.webp`);
          fd.append(`caption_${idx}`, im.caption || '');
        });
        await apiFetch('/images.php', { method: 'POST', body: fd });
      }
    }

    const refreshed = await this.getProjectById(id);
    if (!refreshed) throw new Error('Failed to load updated project');

    if (input.coverIndex !== undefined && refreshed.images[input.coverIndex]) {
      const coverId = refreshed.images[input.coverIndex].id;
      await apiFetch<Project>(`/projects.php?id=${encodeURIComponent(id)}`, {
        method: 'PUT',
        body: JSON.stringify({ coverImageId: coverId }),
      });
      refreshed.coverImageId = coverId;
    }

    return refreshed;
  },

  async toggleBookmark(id: string): Promise<Project> {
    return apiFetch<Project>(`/projects.php?action=bookmark&id=${encodeURIComponent(id)}`, {
      method: 'PATCH',
    });
  },

  async reorderFeatured(orderedIds: string[]): Promise<void> {
    await apiFetch('/projects.php?action=reorder', {
      method: 'PATCH',
      body: JSON.stringify({ orderedIds }),
    });
  },

  async deleteProject(id: string): Promise<void> {
    await apiFetch(`/projects.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
  },

  async submitInquiry(input: Omit<Inquiry, 'id' | 'status' | 'createdAt'>): Promise<Inquiry> {
    return apiFetch<Inquiry>('/inquiries.php', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  async listInquiries(): Promise<Inquiry[]> {
    return apiFetch<Inquiry[]>('/inquiries.php');
  },

  async updateInquiryStatus(id: string, status: InquiryStatus): Promise<void> {
    await apiFetch(`/inquiries.php?id=${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async deleteInquiry(id: string): Promise<void> {
    await apiFetch(`/inquiries.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
  },

  async getSettings(): Promise<SiteSettings> {
    return apiFetch<SiteSettings>('/settings.php');
  },

  async updateSettings(next: Partial<SiteSettings>): Promise<SiteSettings> {
    return apiFetch<SiteSettings>('/settings.php', {
      method: 'PUT',
      body: JSON.stringify(next),
    });
  },

  async getAdminStats(): Promise<AdminStats> {
    return apiFetch<AdminStats>('/projects.php?action=stats');
  },

  async login(email: string, password: string): Promise<AuthSession> {
    const res = await apiFetch<AuthSession>('/auth.php?action=login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    csrfToken = res.csrfToken;
    return res;
  },

  async logout(): Promise<void> {
    await apiFetch('/auth.php?action=logout', { method: 'POST' });
    csrfToken = undefined;
  },

  async getSession(): Promise<AuthSession | null> {
    try {
      const res = await apiFetch<AuthSession>('/auth.php?action=me');
      csrfToken = res.csrfToken;
      return res;
    } catch {
      return null;
    }
  },

  async listEquipments(): Promise<EquipmentItem[]> {
    return apiFetch<EquipmentItem[]>('/equipments.php');
  },

  async createEquipment(input: CreateEquipmentInput): Promise<EquipmentItem> {
    const fd = new FormData();
    fd.append('name', input.name);
    if (input.nameBn) fd.append('nameBn', input.nameBn);
    fd.append('category', input.category);
    if (input.categoryBn) fd.append('categoryBn', input.categoryBn);
    fd.append('description', input.description);
    if (input.descriptionBn) fd.append('descriptionBn', input.descriptionBn);
    fd.append('specs', JSON.stringify(input.specs));
    if (input.sortOrder !== undefined) fd.append('sortOrder', String(input.sortOrder));
    if (input.imageBlob) fd.append('image', input.imageBlob, 'equipment.webp');
    return apiFetch<EquipmentItem>('/equipments.php', { method: 'POST', body: fd });
  },

  async updateEquipment(id: string, input: Partial<CreateEquipmentInput>): Promise<EquipmentItem> {
    const fd = new FormData();
    fd.append('name', input.name || '');
    if (input.nameBn !== undefined) fd.append('nameBn', input.nameBn);
    fd.append('category', input.category || '');
    if (input.categoryBn !== undefined) fd.append('categoryBn', input.categoryBn);
    fd.append('description', input.description || '');
    if (input.descriptionBn !== undefined) fd.append('descriptionBn', input.descriptionBn);
    fd.append('specs', JSON.stringify(input.specs || []));
    if (input.sortOrder !== undefined) fd.append('sortOrder', String(input.sortOrder));
    if (input.imageBlob) fd.append('image', input.imageBlob, 'equipment.webp');
    return apiFetch<EquipmentItem>(`/equipments.php?action=update&id=${encodeURIComponent(id)}`, {
      method: 'POST',
      body: fd,
    });
  },

  async deleteEquipment(id: string): Promise<void> {
    await apiFetch(`/equipments.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
  },

  async resetDemoData(): Promise<void> {
    throw new Error('Reset demo data is only available in local demo mode.');
  },
};
