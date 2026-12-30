import { INITIAL_EQUIPMENTS, INITIAL_SETTINGS, SEED_PROJECTS } from '../../data/seedProjects';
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
  ProjectImage,
  SiteSettings,
} from '../../types';

const LS_PROJECTS = 'rss_demo_projects_v2';
const LS_INQUIRIES = 'rss_demo_inquiries_v1';
const LS_SETTINGS = 'rss_demo_settings_v2';
const LS_EQUIPMENTS = 'rss_demo_equipments_v1';
const LS_AUTH = 'rss_demo_auth_v1';

const IDB_NAME = 'rss_demo_media_v1';
const IDB_STORE = 'images';

// Cache object URLs created from IndexedDB blobs during current tab session
const blobUrlCache = new Map<string, string>();

function openMediaDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbPut(key: string, blob: Blob): Promise<void> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(blob, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbGet(key: string): Promise<Blob | undefined> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readonly');
    const req = tx.objectStore(IDB_STORE).get(key);
    req.onsuccess = () => resolve(req.result as Blob | undefined);
    req.onerror = () => reject(req.error);
  });
}

async function idbDelete(key: string): Promise<void> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function idbClearAll(): Promise<void> {
  const db = await openMediaDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function resolveBlobUrl(key: string | undefined, fallback: string): Promise<string> {
  if (!key) return fallback;
  const cached = blobUrlCache.get(key);
  if (cached) return cached;
  try {
    const blob = await idbGet(key);
    if (!blob) return fallback;
    const url = URL.createObjectURL(blob);
    blobUrlCache.set(key, url);
    return url;
  } catch {
    return fallback;
  }
}

async function hydrateProject(project: Project): Promise<Project> {
  const images = await Promise.all(
    [...project.images]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map(async (img) => ({
        ...img,
        url: await resolveBlobUrl(img.idbKey, img.url),
        thumbUrl: await resolveBlobUrl(img.thumbIdbKey || img.idbKey, img.thumbUrl || img.url),
      }))
  );
  return { ...project, images };
}

function slugify(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 70);
  return base || `project-${Date.now()}`;
}

function loadProjectsRaw(): Project[] {
  try {
    const raw = localStorage.getItem(LS_PROJECTS);
    if (!raw) {
      localStorage.setItem(LS_PROJECTS, JSON.stringify(SEED_PROJECTS));
      return SEED_PROJECTS;
    }
    return JSON.parse(raw) as Project[];
  } catch {
    return SEED_PROJECTS;
  }
}

function saveProjectsRaw(projects: Project[]): void {
  localStorage.setItem(LS_PROJECTS, JSON.stringify(projects));
}

function loadInquiriesRaw(): Inquiry[] {
  try {
    const raw = localStorage.getItem(LS_INQUIRIES);
    if (!raw) {
      const demoInquiries: Inquiry[] = [
        {
          id: 'inq-seed-1',
          name: 'Engr. Tariqul Islam',
          phone: '01712-345678',
          email: 'tariqul@example.com',
          serviceType: 'Thermoplastic Road Marking',
          message: 'Need 4.2 km center line & edge line marking quotation near Santahar bypass, Bogura.',
          status: 'new',
          createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        },
        {
          id: 'inq-seed-2',
          name: 'Mahmudul Hasan',
          phone: '01911-223344',
          email: '',
          serviceType: 'Factory & Warehouse Safety Marking',
          message: 'Requesting site visit for our industrial warehouse walkway and forklift lane marking in Pabna.',
          status: 'contacted',
          createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        },
      ];
      localStorage.setItem(LS_INQUIRIES, JSON.stringify(demoInquiries));
      return demoInquiries;
    }
    return JSON.parse(raw) as Inquiry[];
  } catch {
    return [];
  }
}

function saveInquiriesRaw(inquiries: Inquiry[]): void {
  localStorage.setItem(LS_INQUIRIES, JSON.stringify(inquiries));
}

function loadSettingsRaw(): SiteSettings {
  try {
    const raw = localStorage.getItem(LS_SETTINGS);
    if (!raw) {
      localStorage.setItem(LS_SETTINGS, JSON.stringify(INITIAL_SETTINGS));
      return INITIAL_SETTINGS;
    }
    return { ...INITIAL_SETTINGS, ...(JSON.parse(raw) as Partial<SiteSettings>) };
  } catch {
    return INITIAL_SETTINGS;
  }
}

function loadEquipmentsRaw(): EquipmentItem[] {
  try {
    const raw = localStorage.getItem(LS_EQUIPMENTS);
    if (!raw) {
      localStorage.setItem(LS_EQUIPMENTS, JSON.stringify(INITIAL_EQUIPMENTS));
      return INITIAL_EQUIPMENTS;
    }
    return JSON.parse(raw) as EquipmentItem[];
  } catch {
    return INITIAL_EQUIPMENTS;
  }
}

function saveEquipmentsRaw(items: EquipmentItem[]): void {
  localStorage.setItem(LS_EQUIPMENTS, JSON.stringify(items));
}

export const localStoreAdapter = {
  isDemoMode: true,

  async listProjects(filters: ProjectFiltersState = {}): Promise<Project[]> {
    let items = loadProjectsRaw();
    if (!filters.includeDrafts) {
      items = items.filter((p) => p.status === 'published');
    }
    if (filters.bookmarkedOnly) {
      items = items.filter((p) => p.isBookmarked);
    }
    if (filters.district && filters.district !== 'ALL') {
      items = items.filter((p) => p.district.toLowerCase() === filters.district?.toLowerCase());
    }
    if (filters.clientType && filters.clientType !== 'ALL') {
      items = items.filter((p) => p.clientType === filters.clientType);
    }
    if (filters.serviceType && filters.serviceType !== 'ALL') {
      items = items.filter((p) => p.serviceType === filters.serviceType);
    }
    if (filters.search?.trim()) {
      const q = filters.search.trim().toLowerCase();
      items = items.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.district.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (filters.bookmarkedOnly) {
      items.sort(
        (a, b) =>
          a.featuredOrder - b.featuredOrder ||
          b.completedDate.localeCompare(a.completedDate) ||
          b.createdAt.localeCompare(a.createdAt)
      );
    } else {
      items.sort((a, b) => {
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
    }

    return Promise.all(items.map(hydrateProject));
  },

  async getProjectBySlug(slug: string): Promise<Project | null> {
    const found = loadProjectsRaw().find((p) => p.slug === slug);
    return found ? hydrateProject(found) : null;
  },

  async getProjectById(id: string): Promise<Project | null> {
    const found = loadProjectsRaw().find((p) => p.id === id);
    return found ? hydrateProject(found) : null;
  },

  async listGallery(opts: { featuredOnly?: boolean; clientType?: string } = {}): Promise<GalleryItem[]> {
    const projects = await this.listProjects({
      bookmarkedOnly: opts.featuredOnly,
      clientType: (opts.clientType as ProjectFiltersState['clientType']) || 'ALL',
    });
    const out: GalleryItem[] = [];
    for (const p of projects) {
      for (const img of p.images) {
        out.push({
          id: img.id,
          projectId: p.id,
          projectSlug: p.slug,
          projectTitle: p.title,
          district: p.district,
          clientType: p.clientType,
          serviceType: p.serviceType,
          isBookmarked: p.isBookmarked,
          url: img.url,
          thumbUrl: img.thumbUrl,
          caption: img.caption || p.title,
          completedDate: p.completedDate,
        });
      }
    }
    return out;
  },

  async createProject(input: CreateProjectInput): Promise<Project> {
    const projects = loadProjectsRaw();
    const id = `proj-${Date.now()}`;
    const baseSlug = slugify(input.title);
    const existsSlug = projects.some((p) => p.slug === baseSlug);
    const slug = existsSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const images: ProjectImage[] = [];
    for (let i = 0; i < input.images.length; i++) {
      const item = input.images[i];
      const imgId = `img-${Date.now()}-${i}`;
      let idbKey: string | undefined;
      let thumbIdbKey: string | undefined;
      let url = item.url || '';
      let thumbUrl = item.thumbUrl || url;

      if (item.fullBlob) {
        idbKey = `${idbKey || imgId}-full`;
        await idbPut(idbKey, item.fullBlob);
        url = '';
      }
      if (item.thumbBlob) {
        thumbIdbKey = `${imgId}-thumb`;
        await idbPut(thumbIdbKey, item.thumbBlob);
        thumbUrl = '';
      }

      images.push({
        id: imgId,
        url,
        thumbUrl,
        idbKey,
        thumbIdbKey,
        caption: item.caption || `${input.title} — Photo ${i + 1}`,
        width: item.width,
        height: item.height,
        sizeKb: item.sizeKb,
        originalSizeKb: item.originalSizeKb,
        sortOrder: i,
      });
    }

    const now = new Date().toISOString();
    const bookmarkedCount = projects.filter((p) => p.isBookmarked).length;
    const coverIdx = Math.min(input.coverIndex ?? 0, Math.max(0, images.length - 1));

    const newProject: Project = {
      id,
      title: input.title.trim(),
      titleBn: input.titleBn?.trim() || undefined,
      slug,
      summary:
        input.summary?.trim() ||
        input.description.trim().slice(0, 160) + (input.description.trim().length > 160 ? '...' : ''),
      description: input.description.trim(),
      location: input.location.trim(),
      district: input.district,
      clientType: input.clientType,
      serviceType: input.serviceType,
      completedDate: input.completedDate || now.slice(0, 10),
      isBookmarked: input.isBookmarked,
      featuredOrder: input.isBookmarked ? bookmarkedCount + 1 : 99,
      status: input.status,
      coverImageId: images[coverIdx]?.id,
      images,
      createdAt: now,
      updatedAt: now,
    };

    projects.unshift(newProject);
    saveProjectsRaw(projects);
    return hydrateProject(newProject);
  },

  async updateProject(id: string, input: Partial<CreateProjectInput>): Promise<Project> {
    const projects = loadProjectsRaw();
    const idx = projects.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Project not found');
    const current = projects[idx];

    let nextImages = current.images;
    if (input.images) {
      const keepIds = new Set(input.images.map((im) => im.existingId).filter(Boolean) as string[]);
      // Remove orphaned blobs from IndexedDB
      for (const oldImg of current.images) {
        if (!keepIds.has(oldImg.id)) {
          if (oldImg.idbKey) {
            await idbDelete(oldImg.idbKey);
            blobUrlCache.delete(oldImg.idbKey);
          }
          if (oldImg.thumbIdbKey) {
            await idbDelete(oldImg.thumbIdbKey);
            blobUrlCache.delete(oldImg.thumbIdbKey);
          }
        }
      }

      const rebuilt: ProjectImage[] = [];
      for (let i = 0; i < input.images.length; i++) {
        const im = input.images[i];
        if (im.existingId) {
          const prev = current.images.find((x) => x.id === im.existingId);
          if (prev) {
            rebuilt.push({ ...prev, caption: im.caption ?? prev.caption, sortOrder: i });
            continue;
          }
        }
        const imgId = `img-${Date.now()}-${i}`;
        let idbKey: string | undefined;
        let thumbIdbKey: string | undefined;
        let url = im.url || '';
        let thumbUrl = im.thumbUrl || url;
        if (im.fullBlob) {
          idbKey = `${imgId}-full`;
          await idbPut(idbKey, im.fullBlob);
          url = '';
        }
        if (im.thumbBlob) {
          thumbIdbKey = `${imgId}-thumb`;
          await idbPut(thumbIdbKey, im.thumbBlob);
          thumbUrl = '';
        }
        rebuilt.push({
          id: imgId,
          url,
          thumbUrl,
          idbKey,
          thumbIdbKey,
          caption: im.caption || `${input.title || current.title} — Photo ${i + 1}`,
          width: im.width,
          height: im.height,
          sizeKb: im.sizeKb,
          originalSizeKb: im.originalSizeKb,
          sortOrder: i,
        });
      }
      nextImages = rebuilt;
    }

    const coverIdx = Math.min(input.coverIndex ?? 0, Math.max(0, nextImages.length - 1));
    const description = input.description !== undefined ? input.description.trim() : current.description;
    const updated: Project = {
      ...current,
      title: input.title !== undefined ? input.title.trim() : current.title,
      titleBn: input.titleBn !== undefined ? input.titleBn.trim() : current.titleBn,
      description,
      summary:
        input.summary !== undefined
          ? input.summary.trim()
          : description.slice(0, 160) + (description.length > 160 ? '...' : ''),
      location: input.location !== undefined ? input.location.trim() : current.location,
      district: input.district ?? current.district,
      clientType: input.clientType ?? current.clientType,
      serviceType: input.serviceType ?? current.serviceType,
      completedDate: input.completedDate ?? current.completedDate,
      isBookmarked: input.isBookmarked ?? current.isBookmarked,
      status: input.status ?? current.status,
      images: nextImages,
      coverImageId: nextImages[coverIdx]?.id ?? nextImages[0]?.id,
      updatedAt: new Date().toISOString(),
    };

    projects[idx] = updated;
    saveProjectsRaw(projects);
    return hydrateProject(updated);
  },

  async toggleBookmark(id: string): Promise<Project> {
    const projects = loadProjectsRaw();
    const idx = projects.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error('Project not found');
    const nextState = !projects[idx].isBookmarked;
    projects[idx] = {
      ...projects[idx],
      isBookmarked: nextState,
      featuredOrder: nextState ? 1 : 99,
      updatedAt: new Date().toISOString(),
    };
    saveProjectsRaw(projects);
    return hydrateProject(projects[idx]);
  },

  async reorderFeatured(orderedIds: string[]): Promise<void> {
    const projects = loadProjectsRaw();
    orderedIds.forEach((id, idx) => {
      const p = projects.find((x) => x.id === id);
      if (p) {
        p.featuredOrder = idx + 1;
        p.isBookmarked = true;
      }
    });
    saveProjectsRaw(projects);
  },

  async deleteProject(id: string): Promise<void> {
    const projects = loadProjectsRaw();
    const target = projects.find((p) => p.id === id);
    if (target) {
      for (const img of target.images) {
        if (img.idbKey) {
          await idbDelete(img.idbKey);
          blobUrlCache.delete(img.idbKey);
        }
        if (img.thumbIdbKey) {
          await idbDelete(img.thumbIdbKey);
          blobUrlCache.delete(img.thumbIdbKey);
        }
      }
    }
    saveProjectsRaw(projects.filter((p) => p.id !== id));
  },

  async submitInquiry(input: Omit<Inquiry, 'id' | 'status' | 'createdAt'>): Promise<Inquiry> {
    const list = loadInquiriesRaw();
    const item: Inquiry = {
      ...input,
      id: `inq-${Date.now()}`,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    list.unshift(item);
    saveInquiriesRaw(list);
    return item;
  },

  async listInquiries(): Promise<Inquiry[]> {
    return loadInquiriesRaw().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async updateInquiryStatus(id: string, status: InquiryStatus): Promise<void> {
    const list = loadInquiriesRaw();
    const item = list.find((i) => i.id === id);
    if (item) {
      item.status = status;
      saveInquiriesRaw(list);
    }
  },

  async deleteInquiry(id: string): Promise<void> {
    saveInquiriesRaw(loadInquiriesRaw().filter((i) => i.id !== id));
  },

  async getSettings(): Promise<SiteSettings> {
    return loadSettingsRaw();
  },

  async updateSettings(next: Partial<SiteSettings>): Promise<SiteSettings> {
    const merged = { ...loadSettingsRaw(), ...next };
    localStorage.setItem(LS_SETTINGS, JSON.stringify(merged));
    return merged;
  },

  async getAdminStats(): Promise<AdminStats> {
    const projects = loadProjectsRaw();
    const inquiries = loadInquiriesRaw();
    let totalImages = 0;
    let totalKb = 0;
    for (const p of projects) {
      totalImages += p.images.length;
      for (const im of p.images) {
        totalKb += im.sizeKb ?? 180;
      }
    }
    return {
      totalProjects: projects.length,
      publishedProjects: projects.filter((p) => p.status === 'published').length,
      draftProjects: projects.filter((p) => p.status === 'draft').length,
      bookmarkedProjects: projects.filter((p) => p.isBookmarked).length,
      totalImages,
      estimatedStorageMb: Number((totalKb / 1024).toFixed(2)),
      unreadInquiries: inquiries.filter((i) => i.status === 'new').length,
      totalInquiries: inquiries.length,
    };
  },

  async login(email: string, password: string): Promise<AuthSession> {
    // Demo mode accepts demo login or any non-empty password for client testing
    if (!email.trim() || !password.trim()) {
      throw new Error('Please enter email and password.');
    }
    const session: AuthSession = {
      user: {
        id: 'demo-admin',
        name: 'Road Safety Admin (Demo)',
        email: email.trim(),
        role: 'owner',
      },
      isDemoMode: true,
    };
    localStorage.setItem(LS_AUTH, JSON.stringify(session));
    return session;
  },

  async logout(): Promise<void> {
    localStorage.removeItem(LS_AUTH);
  },

  async getSession(): Promise<AuthSession | null> {
    try {
      const raw = localStorage.getItem(LS_AUTH);
      return raw ? (JSON.parse(raw) as AuthSession) : null;
    } catch {
      return null;
    }
  },

  async listEquipments(): Promise<EquipmentItem[]> {
    const list = loadEquipmentsRaw().sort((a, b) => (a.sortOrder ?? 10) - (b.sortOrder ?? 10));
    return Promise.all(
      list.map(async (eq) => ({
        ...eq,
        image: await resolveBlobUrl(eq.idbKey, eq.image),
      }))
    );
  },

  async createEquipment(input: CreateEquipmentInput): Promise<EquipmentItem> {
    const list = loadEquipmentsRaw();
    const id = `eq-${Date.now()}`;
    let idbKey: string | undefined;
    let image = input.image || '/assets/equip-machine.webp';
    if (input.imageBlob) {
      idbKey = `${id}-img`;
      await idbPut(idbKey, input.imageBlob);
      image = '';
    }
    const item: EquipmentItem = {
      id,
      name: input.name.trim(),
      nameBn: (input.nameBn || input.name).trim(),
      category: input.category.trim(),
      categoryBn: (input.categoryBn || input.category).trim(),
      description: input.description.trim(),
      descriptionBn: (input.descriptionBn || input.description).trim(),
      specs: input.specs.filter(Boolean),
      image,
      idbKey,
      sortOrder: input.sortOrder ?? list.length + 1,
    };
    list.push(item);
    saveEquipmentsRaw(list);
    return { ...item, image: await resolveBlobUrl(item.idbKey, item.image) };
  },

  async updateEquipment(id: string, input: Partial<CreateEquipmentInput>): Promise<EquipmentItem> {
    const list = loadEquipmentsRaw();
    const idx = list.findIndex((e) => e.id === id);
    if (idx === -1) throw new Error('Equipment not found');
    const cur = list[idx];
    let idbKey = cur.idbKey;
    let image = cur.image;
    if (input.imageBlob) {
      if (cur.idbKey) {
        await idbDelete(cur.idbKey);
        blobUrlCache.delete(cur.idbKey);
      }
      idbKey = `${id}-img-${Date.now()}`;
      await idbPut(idbKey, input.imageBlob);
      image = '';
    }
    const updated: EquipmentItem = {
      ...cur,
      name: input.name !== undefined ? input.name.trim() : cur.name,
      nameBn: input.nameBn !== undefined ? (input.nameBn.trim() || input.name?.trim() || cur.nameBn) : cur.nameBn,
      category: input.category !== undefined ? input.category.trim() : cur.category,
      categoryBn: input.categoryBn !== undefined ? (input.categoryBn.trim() || input.category?.trim() || cur.categoryBn) : cur.categoryBn,
      description: input.description !== undefined ? input.description.trim() : cur.description,
      descriptionBn: input.descriptionBn !== undefined ? (input.descriptionBn.trim() || input.description?.trim() || cur.descriptionBn) : cur.descriptionBn,
      specs: input.specs !== undefined ? input.specs.filter(Boolean) : cur.specs,
      sortOrder: input.sortOrder ?? cur.sortOrder,
      image,
      idbKey,
    };
    list[idx] = updated;
    saveEquipmentsRaw(list);
    return { ...updated, image: await resolveBlobUrl(updated.idbKey, updated.image) };
  },

  async deleteEquipment(id: string): Promise<void> {
    const list = loadEquipmentsRaw();
    const target = list.find((e) => e.id === id);
    if (target?.idbKey) {
      await idbDelete(target.idbKey);
      blobUrlCache.delete(target.idbKey);
    }
    saveEquipmentsRaw(list.filter((e) => e.id !== id));
  },

  async resetDemoData(): Promise<void> {
    await idbClearAll();
    blobUrlCache.forEach((url) => URL.revokeObjectURL(url));
    blobUrlCache.clear();
    localStorage.setItem(LS_PROJECTS, JSON.stringify(SEED_PROJECTS));
    localStorage.setItem(LS_EQUIPMENTS, JSON.stringify(INITIAL_EQUIPMENTS));
    localStorage.removeItem(LS_INQUIRIES);
    localStorage.setItem(LS_SETTINGS, JSON.stringify(INITIAL_SETTINGS));
  },
};
