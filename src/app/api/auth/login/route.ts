import { NextResponse } from 'next/server';
import { findUserByEmailAndSite, resolveSite } from '@/lib/db';
import { setSessionCookie, verifyPassword } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const { email, password, siteSlug } = await request.json();
    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email y contraseña obligatorios.' },
        { status: 400 }
      );
    }

    const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
    const site = resolveSite({ host, slug: siteSlug });
    const user = findUserByEmailAndSite(String(email), site.id);

    if (!user || !verifyPassword(String(password), user.passwordHash)) {
      return NextResponse.json(
        { error: 'Credenciales incorrectas.' },
        { status: 401 }
      );
    }

    await setSessionCookie({
      userId: user.id,
      siteId: site.id,
      siteSlug: site.slug,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    return NextResponse.json({
      ok: true,
      user: { email: user.email, name: user.name, role: user.role, siteSlug: site.slug },
    });
  } catch {
    return NextResponse.json({ error: 'Error al iniciar sesión.' }, { status: 500 });
  }
}
