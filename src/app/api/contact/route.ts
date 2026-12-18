import { NextResponse } from 'next/server';
import { addContactSubmission, getSiteById } from '@/lib/db';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { siteId, name, email, phone, serviceType, message, websiteUrl } = body ?? {};

    // Honeypot antispam check
    if (websiteUrl && String(websiteUrl).trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    if (!siteId || !name?.trim() || !email?.trim() || !message?.trim()) {
      return NextResponse.json(
        { error: 'Nombre, email y descripción son obligatorios.' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(String(email).trim())) {
      return NextResponse.json({ error: 'El email no es válido.' }, { status: 400 });
    }

    const site = getSiteById(String(siteId));
    if (!site) {
      return NextResponse.json({ error: 'Sitio no encontrado.' }, { status: 404 });
    }

    addContactSubmission({
      siteId: site.id,
      name: String(name).trim().slice(0, 120),
      email: String(email).trim().slice(0, 160),
      phone: phone ? String(phone).trim().slice(0, 40) : undefined,
      serviceType: serviceType ? String(serviceType).trim().slice(0, 120) : '',
      message: String(message).trim().slice(0, 3000),
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: 'Error al procesar la solicitud.' }, { status: 500 });
  }
}
