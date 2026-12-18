export type SiteThemePreset = 'editorial-warm' | 'minimal-dark' | 'clean-studio';

export interface SiteIdentity {
  brandName: string;
  profession: string;
  tagline: string;
  logoUrl: string;
  faviconUrl: string;
  preset: SiteThemePreset;
  colors: {
    background: string;
    surface: string;
    text: string;
    muted: string;
    accent: string;
    buttonBg: string;
    buttonText: string;
  };
  typography: {
    headingFont: 'cormorant' | 'playfair' | 'inter' | 'space-grotesk';
    bodyFont: 'jakarta' | 'inter' | 'dm-sans';
    headingScale: 'compact' | 'balanced' | 'editorial';
    spacing: 'compact' | 'balanced' | 'airy';
  };
  buttonStyle: 'sharp' | 'rounded' | 'pill';
}

export type SectionType = 'hero' | 'services' | 'portfolio' | 'about' | 'contact';

export interface SiteSectionConfig {
  id: string;
  type: SectionType;
  enabled: boolean;
  order: number;
  title: string;
  subtitle?: string;
  description?: string;
  imageUrl?: string;
  imageAlt?: string;
  primaryCtaLabel?: string;
  primaryCtaHref?: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
}

export interface SiteContactConfig {
  email: string;
  phone: string;
  location: string;
  instagram: string;
  otherSocials: { label: string; url: string }[];
  formEnabled: boolean;
  recipientEmail: string;
  legalText: string;
}

export interface SiteSeoConfig {
  title: string;
  description: string;
  ogImage: string;
  indexable: boolean;
  structuredDataType: 'Person' | 'ProfessionalService';
}

export interface SiteContentData {
  identity: SiteIdentity;
  sections: SiteSectionConfig[];
  contact: SiteContactConfig;
  seo: SiteSeoConfig;
  portfolioCategories: string[];
}

export interface ServiceItem {
  id: string;
  siteId: string;
  title: string;
  description: string;
  mediaType?: 'image' | 'video';
  imageUrl: string;
  portfolioCategory: string;
  sortOrder: number;
  isActive: boolean;
}

export interface PortfolioItem {
  id: string;
  siteId: string;
  title: string;
  description: string;
  category: string;
  mediaType: 'image' | 'video';
  mediaUrl: string;
  thumbnailUrl: string;
  sortOrder: number;
  status: 'published' | 'draft';
  createdAt: string;
}

export interface MediaAsset {
  id: string;
  siteId: string;
  filename: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

export interface SiteVersion {
  id: string;
  siteId: string;
  versionNumber: number;
  label: string;
  snapshot: SiteContentData;
  createdBy: string;
  createdAt: string;
}

export interface ContactSubmission {
  id: string;
  siteId: string;
  name: string;
  email: string;
  phone?: string;
  serviceType: string;
  message: string;
  createdAt: string;
}

export interface SiteRecord {
  id: string;
  slug: string;
  name: string;
  domains: string[];
  isPublished: boolean;
  onboardingCompleted: boolean;
  draftData: SiteContentData;
  publishedData: SiteContentData;
  updatedAt: string;
  publishedAt: string | null;
}

export interface AdminUser {
  id: string;
  siteId: string;
  email: string;
  name: string;
  role: 'owner' | 'editor';
  passwordHash: string;
  createdAt: string;
}

export interface SessionPayload {
  userId: string;
  siteId: string;
  siteSlug: string;
  email: string;
  name: string;
  role: 'owner' | 'editor';
  exp: number;
}
