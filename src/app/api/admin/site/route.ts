import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import {
  getSiteById,
  hydrateStoreFromSupabase,
  listContactSubmissions,
  listMediaAssets,
  listPortfolio,
  listServices,
  listSiteVersions,
  persistSitesToSupabase,
  publishSite,
  restoreSiteVersion,
  updateSiteDraft,
} from '@/lib/db';

export async function GET(request: Request) {
  await hydrateStoreFromSupabase();
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const requestedSiteId = searchParams.get('siteId');
  if (requestedSiteId && requestedSiteId !== session.siteId) {
    return NextResponse.json({ error: 'Acceso denegado a otro sitio.' }, { status: 403 });
  }

  const site = getSiteById(session.siteId);
  if (!site) {
    return NextResponse.json({ error: 'Sitio no encontrado.' }, { status: 404 });
  }

  return NextResponse.json({
    site,
    services: listServices(site.id, false),
    portfolio: listPortfolio(site.id, false),
    media: listMediaAssets(site.id),
    versions: listSiteVersions(site.id),
    contacts: listContactSubmissions(site.id),
  });
}

export async function PATCH(request: Request) {
  await hydrateStoreFromSupabase();
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (body.siteId && body.siteId !== session.siteId) {
      return NextResponse.json({ error: 'Acceso denegado a otro sitio.' }, { status: 403 });
    }

    const updated = updateSiteDraft(session.siteId, body.draftData, {
      onboardingCompleted: body.onboardingCompleted,
      domains: body.domains,
    });
    const sync = await persistSitesToSupabase();
    if (!sync.ok) {
      return NextResponse.json({ error: `Supabase: ${sync.error}` }, { status: 500 });
    }
    return NextResponse.json({ ok: true, site: updated });
  } catch {
    return NextResponse.json({ error: 'Error al guardar borrador.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  await hydrateStoreFromSupabase();
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (body.siteId && body.siteId !== session.siteId) {
      return NextResponse.json({ error: 'Acceso denegado a otro sitio.' }, { status: 403 });
    }

    if (body.action === 'publish') {
      const site = publishSite(session.siteId, session.email, body.label);
      const sync = await persistSitesToSupabase();
      if (!sync.ok) {
        return NextResponse.json({ error: `Supabase: ${sync.error}` }, { status: 500 });
      }
      return NextResponse.json({
        ok: true,
        site,
        versions: listSiteVersions(session.siteId),
      });
    }

    if (body.action === 'restore' && body.versionId) {
      const site = restoreSiteVersion(session.siteId, String(body.versionId));
      await persistSitesToSupabase();
      return NextResponse.json({ ok: true, site });
    }

    return NextResponse.json({ error: 'Acción no válida.' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: 'Error en la operación.' }, { status: 500 });
  }
}
