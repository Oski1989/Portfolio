import { NextResponse } from 'next/server';
import { createAdminUser, getUsersForSite, resolveSite } from '@/lib/db';
import { setSessionCookie } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { name, email, password, siteSlug } = await request.json();
    if (!name?.trim() || !email?.trim() || !password || String(password).length < 8) {
      return NextResponse.json(
        { error: 'Nombre, email y contraseña (mínimo 8 caracteres) son obligatorios.' },
        { status: 400 }
      );
    }

    const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
    const site = resolveSite({ host, slug: siteSlug });
    const existing = getUsersForSite(site.id);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: 'Este sitio ya tiene un administrador configurado.' },
        { status: 403 }
      );
    }

    const user = createAdminUser({
      siteId: site.id,
      email: String(email),
      name: String(name),
      password: String(password),
      role: 'owner',
    });

    await setSessionCookie({
      userId: user.id,
      siteId: site.id,
      siteSlug: site.slug,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Error al crear la cuenta.' }, { status: 500 });
  }
}
