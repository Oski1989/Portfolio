import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { getSupabaseAdmin } from './supabase';
import type {
  AdminUser,
  ContactSubmission,
  MediaAsset,
  PortfolioItem,
  ServiceItem,
  SiteContentData,
  SiteRecord,
  SiteVersion,
} from './types';
import {
  INITIAL_SITES,
  JOANA_DEFAULT_PORTFOLIO,
  JOANA_DEFAULT_SERVICES,
  OSCAR_DEFAULT_PORTFOLIO,
  OSCAR_DEFAULT_SERVICES,
} from './seed';
import { hashPassword } from './auth';

interface StoreSchema {
  sites: SiteRecord[];
  users: AdminUser[];
  services: ServiceItem[];
  portfolio: PortfolioItem[];
  media: MediaAsset[];
  versions: SiteVersion[];
  contacts: ContactSubmission[];
}

const DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'portfolio-data')
  : path.join(process.cwd(), '.data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

function createInitialStore(): StoreSchema {
  const users: AdminUser[] = [];

  const joanaEmail = (process.env.ADMIN_SEED_JOANA_EMAIL || 'joana@portfolio.local').toLowerCase();
  const joanaPass = process.env.ADMIN_SEED_JOANA_PASSWORD || 'Joana2026!';
  users.push({
    id: 'user-joana-owner',
    siteId: 'site-joana',
    email: joanaEmail,
    name: 'Joana Garcia',
    role: 'owner',
    passwordHash: hashPassword(joanaPass),
    createdAt: new Date().toISOString(),
  });

  const oscarEmail = (process.env.ADMIN_SEED_OSCAR_EMAIL || 'oscar@portfolio.local').toLowerCase();
  const oscarPass = process.env.ADMIN_SEED_OSCAR_PASSWORD || 'Oscar2026!';
  users.push({
    id: 'user-oscar-owner',
    siteId: 'site-oscar',
    email: oscarEmail,
    name: 'Oscar',
    role: 'owner',
    passwordHash: hashPassword(oscarPass),
    createdAt: new Date().toISOString(),
  });

  return {
    sites: structuredClone(INITIAL_SITES),
    users,
    services: structuredClone([...JOANA_DEFAULT_SERVICES, ...OSCAR_DEFAULT_SERVICES]),
    portfolio: structuredClone([...JOANA_DEFAULT_PORTFOLIO, ...OSCAR_DEFAULT_PORTFOLIO]),
    media: [],
    versions: [],
    contacts: [],
  };
}

function readStore(): StoreSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createInitialStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  const raw = fs.readFileSync(STORE_PATH, 'utf8');
  return JSON.parse(raw) as StoreSchema;
}

export async function persistSitesToSupabase(): Promise<{ ok: boolean; error?: string }> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return { ok: true };
  const store = readStore();
  for (const site of store.sites) {
    const { error } = await supabase
      .from('sites')
      .upsert(
        {
          slug: site.slug,
          name: site.name,
          is_published: site.isPublished,
          onboarding_completed: site.onboardingCompleted,
          draft_data: site.draftData,
          published_data: site.publishedData,
          updated_at: site.updatedAt,
          published_at: site.publishedAt,
        },
        { onConflict: 'slug' }
      );
    if (error) {
      return { ok: false, error: error.message };
    }
  }
  return { ok: true };
}

function writeStore(store: StoreSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

export async function hydrateStoreFromSupabase(): Promise<void> {
  const supabase = getSupabaseAdmin();
  if (!supabase) return;
  try {
    const { data, error } = await supabase.from('sites').select('*');
    if (error || !data || data.length === 0) return;

    const store = readStore();
    for (const row of data) {
      const idx = store.sites.findIndex((s) => s.slug === row.slug);
      if (idx !== -1) {
        store.sites[idx] = {
          ...store.sites[idx],
          name: row.name ?? store.sites[idx].name,
          isPublished: Boolean(row.is_published),
          onboardingCompleted: Boolean(row.onboarding_completed),
          draftData: row.draft_data ?? store.sites[idx].draftData,
          publishedData: row.published_data ?? store.sites[idx].publishedData,
          updatedAt: row.updated_at ?? store.sites[idx].updatedAt,
          publishedAt: row.published_at ?? store.sites[idx].publishedAt,
        };
      }
    }
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
  } catch {
    // Fallback silently to local store
  }
}

export function resolveSite(params: { host?: string | null; slug?: string | null }): SiteRecord {
  const store = readStore();
  if (params.slug) {
    const bySlug = store.sites.find((s) => s.slug === params.slug);
    if (bySlug) return bySlug;
  }

  if (params.host) {
    const cleanHost = params.host.split(':')[0].toLowerCase();
    const byDomain = store.sites.find((s) =>
      s.domains.some((d) => d.toLowerCase() === cleanHost)
    );
    if (byDomain) return byDomain;

    const subdomain = cleanHost.split('.')[0];
    if (subdomain && subdomain !== 'www' && subdomain !== 'localhost') {
      const bySub = store.sites.find((s) => s.slug === subdomain);
      if (bySub) return bySub;
    }
  }

  return store.sites[0];
}

export function getSiteById(siteId: string): SiteRecord | null {
  const store = readStore();
  return store.sites.find((s) => s.id === siteId) ?? null;
}

export function getSiteBySlug(slug: string): SiteRecord | null {
  const store = readStore();
  return store.sites.find((s) => s.slug === slug) ?? null;
}

export function listSites(): SiteRecord[] {
  return readStore().sites;
}

export function createSite(input: {
  slug: string;
  name: string;
  domains: string[];
  content: SiteContentData;
}): SiteRecord {
  const store = readStore();
  if (store.sites.some((s) => s.slug === input.slug)) {
    throw new Error('Site slug already exists');
  }
  const now = new Date().toISOString();
  const site: SiteRecord = {
    id: `site-${crypto.randomUUID().slice(0, 8)}`,
    slug: input.slug,
    name: input.name,
    domains: input.domains,
    isPublished: false,
    onboardingCompleted: false,
    draftData: input.content,
    publishedData: input.content,
    updatedAt: now,
    publishedAt: null,
  };
  store.sites.push(site);
  writeStore(store);
  return site;
}

export function updateSiteDraft(
  siteId: string,
  draftData: SiteContentData,
  options?: { onboardingCompleted?: boolean; domains?: string[] }
): SiteRecord {
  const store = readStore();
  const idx = store.sites.findIndex((s) => s.id === siteId);
  if (idx === -1) throw new Error('Site not found');
  store.sites[idx] = {
    ...store.sites[idx],
    name: draftData.identity.brandName,
    draftData,
    domains: options?.domains ?? store.sites[idx].domains,
    onboardingCompleted:
      options?.onboardingCompleted ?? store.sites[idx].onboardingCompleted,
    updatedAt: new Date().toISOString(),
  };
  writeStore(store);
  return store.sites[idx];
}

export function publishSite(siteId: string, userEmail: string, label?: string): SiteRecord {
  const store = readStore();
  const idx = store.sites.findIndex((s) => s.id === siteId);
  if (idx === -1) throw new Error('Site not found');

  const site = store.sites[idx];
  const existingVersions = store.versions.filter((v) => v.siteId === siteId);
  const nextVersion = existingVersions.length + 1;

  store.versions.unshift({
    id: `ver-${crypto.randomUUID().slice(0, 8)}`,
    siteId,
    versionNumber: nextVersion,
    label: label || `Versión ${nextVersion}`,
    snapshot: structuredClone(site.draftData),
    createdBy: userEmail,
    createdAt: new Date().toISOString(),
  });

  const now = new Date().toISOString();
  store.sites[idx] = {
    ...site,
    isPublished: true,
    publishedData: structuredClone(site.draftData),
    publishedAt: now,
    updatedAt: now,
  };
  writeStore(store);
  return store.sites[idx];
}

export function listSiteVersions(siteId: string): SiteVersion[] {
  const store = readStore();
  return store.versions.filter((v) => v.siteId === siteId);
}

export function restoreSiteVersion(siteId: string, versionId: string): SiteRecord {
  const store = readStore();
  const version = store.versions.find((v) => v.id === versionId && v.siteId === siteId);
  if (!version) throw new Error('Version not found for this site');

  const idx = store.sites.findIndex((s) => s.id === siteId);
  if (idx === -1) throw new Error('Site not found');

  store.sites[idx] = {
    ...store.sites[idx],
    draftData: structuredClone(version.snapshot),
    updatedAt: new Date().toISOString(),
  };
  writeStore(store);
  return store.sites[idx];
}

// --- Users ---
export function getUsersForSite(siteId: string): AdminUser[] {
  return readStore().users.filter((u) => u.siteId === siteId);
}

export function findUserByEmailAndSite(email: string, siteId: string): AdminUser | null {
  const normalized = email.trim().toLowerCase();
  return (
    readStore().users.find((u) => u.email === normalized && u.siteId === siteId) ?? null
  );
}

export function createAdminUser(input: {
  siteId: string;
  email: string;
  name: string;
  password: string;
  role: 'owner' | 'editor';
}): AdminUser {
  const store = readStore();
  const normalized = input.email.trim().toLowerCase();
  if (store.users.some((u) => u.email === normalized && u.siteId === input.siteId)) {
    throw new Error('User already exists for this site');
  }
  const user: AdminUser = {
    id: `user-${crypto.randomUUID().slice(0, 8)}`,
    siteId: input.siteId,
    email: normalized,
    name: input.name.trim(),
    role: input.role,
    passwordHash: hashPassword(input.password),
    createdAt: new Date().toISOString(),
  };
  store.users.push(user);
  writeStore(store);
  return user;
}

// --- Services ---
export function listServices(siteId: string, onlyActive = false): ServiceItem[] {
  return readStore()
    .services.filter((s) => s.siteId === siteId && (!onlyActive || s.isActive))
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function upsertService(siteId: string, item: Omit<ServiceItem, 'siteId'>): ServiceItem {
  const store = readStore();
  const idx = store.services.findIndex((s) => s.id === item.id && s.siteId === siteId);
  const record: ServiceItem = { ...item, siteId };
  if (idx === -1) {
    store.services.push(record);
  } else {
    store.services[idx] = record;
  }
  writeStore(store);
  return record;
}

export function deleteService(siteId: string, serviceId: string): boolean {
  const store = readStore();
  const before = store.services.length;
  store.services = store.services.filter(
    (s) => !(s.id === serviceId && s.siteId === siteId)
  );
  if (store.services.length === before) return false;
  writeStore(store);
  return true;
}

// --- Portfolio ---
export function listPortfolio(siteId: string, onlyPublished = false): PortfolioItem[] {
  return readStore()
    .portfolio.filter(
      (p) => p.siteId === siteId && (!onlyPublished || p.status === 'published')
    )
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

export function upsertPortfolioItem(
  siteId: string,
  item: Omit<PortfolioItem, 'siteId'>
): PortfolioItem {
  const store = readStore();
  const idx = store.portfolio.findIndex((p) => p.id === item.id && p.siteId === siteId);
  const record: PortfolioItem = { ...item, siteId };
  if (idx === -1) {
    store.portfolio.push(record);
  } else {
    store.portfolio[idx] = record;
  }
  writeStore(store);
  return record;
}

export function deletePortfolioItem(siteId: string, itemId: string): boolean {
  const store = readStore();
  const before = store.portfolio.length;
  store.portfolio = store.portfolio.filter(
    (p) => !(p.id === itemId && p.siteId === siteId)
  );
  if (store.portfolio.length === before) return false;
  writeStore(store);
  return true;
}

// --- Media Assets (isolated by siteId) ---
export function listMediaAssets(siteId: string): MediaAsset[] {
  return readStore().media.filter((m) => m.siteId === siteId);
}

export function addMediaAsset(asset: MediaAsset): MediaAsset {
  const store = readStore();
  store.media.unshift(asset);
  writeStore(store);
  return asset;
}

export function deleteMediaAsset(siteId: string, assetId: string): boolean {
  const store = readStore();
  const before = store.media.length;
  store.media = store.media.filter((m) => !(m.id === assetId && m.siteId === siteId));
  if (store.media.length === before) return false;
  writeStore(store);
  return true;
}

// --- Contact Submissions ---
export function addContactSubmission(
  submission: Omit<ContactSubmission, 'id' | 'createdAt'>
): ContactSubmission {
  const store = readStore();
  const record: ContactSubmission = {
    ...submission,
    id: `msg-${crypto.randomUUID().slice(0, 8)}`,
    createdAt: new Date().toISOString(),
  };
  store.contacts.unshift(record);
  writeStore(store);
  return record;
}

export function listContactSubmissions(siteId: string): ContactSubmission[] {
  return readStore().contacts.filter((c) => c.siteId === siteId);
}
