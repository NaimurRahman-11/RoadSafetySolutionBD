export type Language = 'en' | 'bn';

export type ClientType =
  | 'LGED'
  | 'RHD'
  | 'Municipality'
  | 'Private'
  | 'Factory'
  | 'Car Park'
  | 'Other';

export type ProjectStatus = 'published' | 'draft';

export type InquiryStatus = 'new' | 'contacted' | 'quoted' | 'archived';

export interface ProjectImage {
  id: string;
  url: string;
  thumbUrl: string;
  /** Optional IndexedDB key for user-uploaded photos in local demo mode */
  idbKey?: string;
  thumbIdbKey?: string;
  caption?: string;
  width?: number;
  height?: number;
  sizeKb?: number;
  originalSizeKb?: number;
  sortOrder: number;
}

export interface Project {
  id: string;
  title: string;
  titleBn?: string;
  slug: string;
  summary: string;
  description: string;
  location: string;
  district: string;
  clientType: ClientType;
  serviceType: string;
  completedDate: string; // YYYY-MM-DD
  isBookmarked: boolean;
  featuredOrder: number;
  status: ProjectStatus;
  coverImageId?: string;
  images: ProjectImage[];
  createdAt: string;
  updatedAt: string;
}

export interface GalleryItem {
  id: string;
  projectId: string;
  projectSlug: string;
  projectTitle: string;
  district: string;
  clientType: ClientType;
  serviceType: string;
  isBookmarked: boolean;
  url: string;
  thumbUrl: string;
  caption?: string;
  completedDate: string;
}

export interface EquipmentItem {
  id: string;
  name: string;
  nameBn: string;
  category: string;
  categoryBn: string;
  description: string;
  descriptionBn: string;
  specs: string[];
  image: string;
  idbKey?: string;
  sortOrder?: number;
}

export interface CreateEquipmentInput {
  name: string;
  nameBn?: string;
  category: string;
  categoryBn?: string;
  description: string;
  descriptionBn?: string;
  specs: string[];
  image?: string;
  imageBlob?: Blob;
  sortOrder?: number;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  roleBn: string;
  organization: 'LGED' | 'RHD' | 'Private';
  quote: string;
  quoteBn: string;
}

export interface Inquiry {
  id: string;
  name: string;
  phone: string;
  email: string;
  serviceType: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

export interface SiteSettings {
  companyName: string;
  phone: string;
  phoneHref: string;
  secondaryPhones?: string[];
  whatsappNumber: string;
  email: string;
  office1: string;
  office2: string;
  completedProjectsLabel: string;
  yearsExperienceLabel: string;
  districtsCoveredLabel: string;
  clientSatisfactionLabel: string;
  featuredLimit: number;
}

export interface AdminStats {
  totalProjects: number;
  publishedProjects: number;
  draftProjects: number;
  bookmarkedProjects: number;
  totalImages: number;
  estimatedStorageMb: number;
  unreadInquiries: number;
  totalInquiries: number;
}

export interface ProjectFiltersState {
  search?: string;
  district?: string;
  clientType?: ClientType | 'ALL';
  serviceType?: string;
  bookmarkedOnly?: boolean;
  includeDrafts?: boolean;
}

export interface CreateProjectInput {
  title: string;
  titleBn?: string;
  summary?: string;
  description: string;
  location: string;
  district: string;
  clientType: ClientType;
  serviceType: string;
  completedDate: string;
  isBookmarked: boolean;
  status: ProjectStatus;
  images: Array<{
    url?: string;
    thumbUrl?: string;
    fullBlob?: Blob;
    thumbBlob?: Blob;
    caption?: string;
    width?: number;
    height?: number;
    sizeKb?: number;
    originalSizeKb?: number;
    existingId?: string;
  }>;
  coverIndex?: number;
}

export interface AuthSession {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  csrfToken?: string;
  isDemoMode: boolean;
}

export const DISTRICTS = [
  'Naogaon',
  'Bogura',
  'Rajshahi',
  'Pabna',
  'Natore',
  'Sirajganj',
  'Chapainawabganj',
  'Joypurhat',
  'Dhaka',
  'Gazipur',
  'Chattogram',
  'Sylhet',
  'Khulna',
  'Rangpur',
  'Mymensingh',
  'Barishal',
] as const;

export const CLIENT_TYPES: ClientType[] = [
  'LGED',
  'RHD',
  'Municipality',
  'Private',
  'Factory',
  'Car Park',
  'Other',
];

export const SERVICE_TYPES = [
  'Thermoplastic Road Marking',
  'Traffic Sign Supply & Installation',
  'Pedestrian Crossing & Zebra Line',
  'Car Park Line Marking',
  'Factory & Warehouse Safety Marking',
  'Rumble Strips & Speed Breaker Marking',
] as const;
