import { headers } from 'next/headers';
import { resolveSite } from './db';
import type { SiteRecord } from './types';

export async function getCurrentSite(explicitSlug?: string | null): Promise<SiteRecord> {
  const hdrs = await headers();
  const host = hdrs.get('x-forwarded-host') || hdrs.get('host');
  const headerSlug = hdrs.get('x-site-slug');
  return resolveSite({
    host,
    slug: explicitSlug || headerSlug,
  });
}
