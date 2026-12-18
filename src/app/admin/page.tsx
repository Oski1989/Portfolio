import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth';
import {
  getSiteById,
  hydrateStoreFromSupabase,
  listContactSubmissions,
  listMediaAssets,
  listPortfolio,
  listServices,
  listSiteVersions,
} from '@/lib/db';
import { isSupabaseConfigured } from '@/lib/supabase';
import { AdminDashboard } from '@/components/admin/AdminDashboard';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  await hydrateStoreFromSupabase();
  const session = await getServerSession();
  if (!session) {
    redirect('/admin/login');
  }

  const site = getSiteById(session.siteId);
  if (!site) {
    redirect('/admin/login');
  }

  return (
    <AdminDashboard
      initialSite={site}
      initialServices={listServices(site.id, false)}
      initialPortfolio={listPortfolio(site.id, false)}
      initialMedia={listMediaAssets(site.id)}
      initialVersions={listSiteVersions(site.id)}
      initialContacts={listContactSubmissions(site.id)}
      user={{ email: session.email, name: session.name }}
      supabaseConnected={isSupabaseConfigured()}
    />
  );
}
