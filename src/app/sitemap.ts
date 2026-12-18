import type { MetadataRoute } from 'next';
import { getCurrentSite } from '@/lib/site-context';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = await getCurrentSite();
  const domain = site.domains[0] || 'localhost:3000';
  const baseUrl = domain.startsWith('http') ? domain : `https://${domain}`;

  if (!site.publishedData.seo.indexable) {
    return [];
  }

  return [
    {
      url: baseUrl,
      lastModified: new Date(site.updatedAt),
      changeFrequency: 'weekly',
      priority: 1,
    },
  ];
}
