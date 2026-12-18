import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { deletePortfolioItem, listPortfolio, upsertPortfolioItem } from '@/lib/db';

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
    const item = upsertPortfolioItem(session.siteId, {
      id: body.id || `pf-${Date.now()}`,
      title: String(body.title || '').trim(),
      description: String(body.description || '').trim(),
      category: String(body.category || 'General'),
      mediaType: body.mediaType === 'video' ? 'video' : 'image',
      mediaUrl: String(body.mediaUrl || ''),
      thumbnailUrl: String(body.thumbnailUrl || body.mediaUrl || ''),
      sortOrder: Number(body.sortOrder ?? 0),
      status: body.status === 'published' ? 'published' : 'draft',
      createdAt: body.createdAt || new Date().toISOString(),
    });
    return NextResponse.json({ ok: true, item, portfolio: listPortfolio(session.siteId, false) });
  } catch {
    return NextResponse.json({ error: 'Error al guardar proyecto.' }, { status: 500 });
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

  const deleted = deletePortfolioItem(session.siteId, id);
  if (!deleted) {
    return NextResponse.json({ error: 'Proyecto no encontrado.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true, portfolio: listPortfolio(session.siteId, false) });
}
