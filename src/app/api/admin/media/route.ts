import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth';
import { addMediaAsset, deleteMediaAsset, listMediaAssets } from '@/lib/db';

const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/svg+xml',
  'video/mp4',
  'video/webm',
]);
const MAX_SIZE_BYTES = 50 * 1024 * 1024; // 50MB

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: 'No autenticado.' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Archivo no recibido.' }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: 'Formato de archivo no permitido.' }, { status: 400 });
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json({ error: 'El archivo supera el límite de 50 MB.' }, { status: 400 });
    }

    const safeExt = path.extname(file.name).replace(/[^a-zA-Z0-9.]/g, '') || '.bin';
    const uniqueName = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${safeExt}`;
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', session.siteId);
    fs.mkdirSync(uploadDir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    fs.writeFileSync(path.join(uploadDir, uniqueName), buffer);

    const asset = addMediaAsset({
      id: `media-${crypto.randomUUID().slice(0, 8)}`,
      siteId: session.siteId,
      filename: file.name,
      url: `/uploads/${session.siteId}/${uniqueName}`,
      mimeType: file.type,
      sizeBytes: file.size,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true, asset, media: listMediaAssets(session.siteId) });
  } catch {
    return NextResponse.json({ error: 'Error al subir archivo.' }, { status: 500 });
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

  const deleted = deleteMediaAsset(session.siteId, id);
  if (!deleted) {
    return NextResponse.json({ error: 'Archivo no encontrado.' }, { status: 404 });
  }
  return NextResponse.json({ ok: true, media: listMediaAssets(session.siteId) });
}
