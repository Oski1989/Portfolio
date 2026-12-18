import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { deleteService, listServices, upsertService } from '@/lib/db';

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (body.siteId && body.siteId !== session.siteId) {
      return NextResponse.json({ error: 'Acceso denegado.' }, { status: 403 });
    }
    const item = upsertService(session.siteId, {
      id: body.id || `svc-${Date.now()}`,
      title: String(body.title || '').trim(),
      description: String(body.description || '').trim(),
      mediaType: body.mediaType === 'video' ? 'video' : 'image',
      imageUrl: String(body.imageUrl || ''),
      portfolioCategory: String(body.portfolioCategory || ''),
      sortOrder: Number(body.sortOrder ?? 0),
      isActive: Boolean(body.isActive ?? true),
    });
    return NextResponse.json({ ok: true, item, services: listServices(session.siteId, false) });
  } catch {
    return NextResponse.json({ error: 'Error al guardar servicio.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'ID requerido.' }, { status: 400 });
  }

  const deleted = deleteService(session.siteId, id);
  if (!deleted) {
    return NextResponse.json({ error: 'Servicio no encontrado.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true, services: listServices(session.siteId, false) });
}
