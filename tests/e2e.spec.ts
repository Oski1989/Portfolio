import { test, expect } from '@playwright/test';

test.describe('Multi-site Public Portfolios & Security', () => {
  test('Joana public site renders editorial layout, 5 services, filters, lightbox, and contact form', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/?site=joana');
    await expect(page.getByRole('heading', { name: 'Joana Garcia', level: 1 })).toBeVisible();
    await expect(page.getByText('Creadora audiovisual').first()).toBeVisible();

    // Verify 5 services
    await expect(
      page.getByRole('heading', { name: 'Contenido para redes sociales y marcas' })
    ).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Bodas' })).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Comuniones y celebraciones' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Videoclips y proyectos musicales' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Cobertura de eventos' })
    ).toBeVisible();

    // Portfolio filter
    await page.getByRole('tab', { name: 'Bodas' }).click();
    await expect(page.getByText('Película de boda (Placeholder)')).toBeVisible();

    // Lightbox modal
    await page.getByText('Película de boda (Placeholder)').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByRole('button', { name: 'Cerrar vista ampliada' }).click();
    await expect(page.getByRole('dialog')).toBeHidden();

    // Contact form submission
    await page.locator('#contacto input[type="text"]').nth(1).fill('Cliente Test');
    await page.locator('#contacto input[type="email"]').fill('cliente@ejemplo.com');
    await page.locator('#contacto textarea').fill('Consulta de prueba para boda.');
    await page.getByRole('button', { name: 'Enviar solicitud' }).click();
    await expect(page.getByRole('status')).toContainText('Mensaje enviado correctamente');

    expect(errors).toEqual([]);
  });

  test('Oscar public site renders independent identity without Joana references', async ({
    page,
  }) => {
    await page.goto('/?site=oscar');
    await expect(page.getByRole('heading', { name: 'Oscar', level: 1 })).toBeVisible();
    await expect(page.getByText('Portfolio personal').first()).toBeVisible();
    await expect(page.getByText('Joana Garcia')).toHaveCount(0);
  });

  test('Mobile viewport has no horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/?site=joana');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  });

  test('Unauthenticated admin API returns 401 and /admin redirects to login', async ({
    page,
    request,
  }) => {
    const apiRes = await request.get('/api/admin/site');
    expect(apiRes.status()).toBe(401);

    await page.goto('/admin');
    await expect(page).toHaveURL(/\/admin\/login/);
  });

  test('Setup, login, cross-site isolation (403), and CMS publish flow', async ({
    page,
    request,
  }) => {
    // Setup Joana owner account if not yet created
    const setupRes = await request.post('/api/auth/setup', {
      data: {
        name: 'Joana Admin',
        email: 'joana-test@ejemplo.local',
        password: 'ClaveSegura2026!',
        siteSlug: 'joana',
      },
    });
    expect([200, 403]).toContain(setupRes.status());

    // Login as Joana
    await page.goto('/admin/login?site=joana');
    await page.locator('input[type="email"]').fill('joana-test@ejemplo.local');
    await page.locator('input[type="password"]').fill('ClaveSegura2026!');
    await page.getByRole('button', { name: 'Entrar al panel' }).click();
    await expect(page).toHaveURL(/\/admin$/);

    // Cross-site access attempt to Oscar's siteId must be rejected with 403
    const crossRes = await page.request.get('/api/admin/site?siteId=site-oscar');
    expect(crossRes.status()).toBe(403);

    // Publish changes from CMS
    await page.getByRole('button', { name: 'Publicar cambios' }).click();
    await expect(page.getByText('Cambios publicados correctamente.')).toBeVisible();
  });
});
