import type { Metadata } from 'next';
import { getCurrentSite } from '@/lib/site-context';
import { hydrateStoreFromSupabase, listPortfolio, listServices } from '@/lib/db';
import { requireSiteSession } from '@/lib/auth';
import { PublicSiteRenderer } from '@/components/public/PublicSiteRenderer';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ site?: string; preview?: string }>;
}

export async function generateMetadata({ searchParams }: PageProps): Promise<Metadata> {
  const params = await searchParams;
  const site = await getCurrentSite(params.site);
  const seo = site.publishedData.seo;

  return {
    title: seo.title || site.name,
    description: seo.description,
    robots: seo.indexable ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: {
      title: seo.title || site.name,
      description: seo.description,
      images: seo.ogImage ? [{ url: seo.ogImage }] : undefined,
    },
  };
}

export default async function HomePage({ searchParams }: PageProps) {
  await hydrateStoreFromSupabase();
  const params = await searchParams;
  const site = await getCurrentSite(params.site);

  let isPreview = false;
  let content = site.publishedData;

  if (params.preview === '1') {
    const session = await requireSiteSession(site.id);
    if (session) {
      isPreview = true;
      content = site.draftData;
    }
  }

  const services = listServices(site.id, true);
  const portfolio = listPortfolio(site.id, !isPreview);

  return (
    <PublicSiteRenderer
      siteId={site.id}
      content={content}
      services={services}
      portfolio={portfolio}
      isPreview={isPreview}
    />
  );
}
