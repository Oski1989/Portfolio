import type { MetadataRoute } from 'next';
import { getCurrentSite } from '@/lib/site-context';

export const dynamic = 'force-dynamic';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const site = await getCurrentSite();
  const domain = site.domains[0] || 'localhost:3000';
  const baseUrl = domain.startsWith('http') ? domain : `https://${domain}`;

  return {
    rules: {
      userAgent: '*',
      allow: site.publishedData.seo.indexable ? '/' : undefined,
      disallow: site.publishedData.seo.indexable ? ['/admin', '/api/'] : '/',
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
