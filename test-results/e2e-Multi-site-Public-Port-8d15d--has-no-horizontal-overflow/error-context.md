# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: e2e.spec.ts >> Multi-site Public Portfolios & Security >> Mobile viewport has no horizontal overflow
- Location: tests\e2e.spec.ts:58:3

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: false
Received: true
```

# Page snapshot

```yaml
- generic [active] [ref=e1]:
  - generic [ref=e2]:
    - banner [ref=e3]:
      - generic [ref=e4]:
        - link "Joana Garcia" [ref=e5] [cursor=pointer]:
          - /url: "#inicio"
        - navigation [ref=e6]:
          - link "Inicio" [ref=e7] [cursor=pointer]:
            - /url: "#inicio"
          - link "Servicios" [ref=e8] [cursor=pointer]:
            - /url: "#servicios"
          - link "Portfolio" [ref=e9] [cursor=pointer]:
            - /url: "#portfolio"
          - link "Contacto" [ref=e10] [cursor=pointer]:
            - /url: "#contacto"
        - button "Abrir menú" [ref=e11]
    - main [ref=e13]:
      - generic [ref=e15]:
        - generic [ref=e16]:
          - paragraph [ref=e17]: Creadora audiovisual
          - heading "Joana Garcia" [level=1] [ref=e18]
          - paragraph [ref=e19]: Narrativa visual, dirección de fotografía y piezas audiovisuales con sensibilidad editorial y cinematográfica.
          - generic [ref=e20]:
            - link "Explorar trabajos" [ref=e21] [cursor=pointer]:
              - /url: "#portfolio"
            - link "Ver servicios" [ref=e25] [cursor=pointer]:
              - /url: "#servicios"
        - img "Retrato editorial de Joana Garcia (placeholder)" [ref=e28]
      - generic [ref=e30]:
        - generic [ref=e31]:
          - heading "Servicios" [level=2] [ref=e32]
          - paragraph [ref=e33]: Dirección creativa y producción audiovisual adaptada a cada historia.
        - generic [ref=e34]:
          - article [ref=e35]:
            - img "Contenido para redes sociales y marcas" [ref=e37]
            - heading "Contenido para redes sociales y marcas" [level=3] [ref=e38]
            - paragraph [ref=e39]: Piezas verticales y campañas editoriales pensadas para transmitir la identidad de tu marca con coherencia estética.
            - button "Ver trabajos" [ref=e40]
          - article [ref=e44]:
            - img "Bodas" [ref=e46]
            - heading "Bodas" [level=3] [ref=e47]
            - paragraph [ref=e48]: Películas de boda con mirada documental y cinematográfica, cuidando la luz natural, el sonido y la emoción real.
            - button "Ver trabajos" [ref=e49]
          - article [ref=e53]:
            - img "Comuniones y celebraciones" [ref=e55]
            - heading "Comuniones y celebraciones" [level=3] [ref=e56]
            - paragraph [ref=e57]: Recuerdos íntimos y luminosos de celebraciones familiares, con un estilo sereno y atemporal.
            - button "Ver trabajos" [ref=e58]
          - article [ref=e62]:
            - img "Videoclips y proyectos musicales" [ref=e64]
            - heading "Videoclips y proyectos musicales" [level=3] [ref=e65]
            - paragraph [ref=e66]: Dirección artística, rodaje y montaje rítmico para artistas y proyectos musicales con identidad propia.
            - button "Ver trabajos" [ref=e67]
          - article [ref=e71]:
            - img "Cobertura de eventos" [ref=e73]
            - heading "Cobertura de eventos" [level=3] [ref=e74]
            - paragraph [ref=e75]: Documentación audiovisual ágil y elegante de eventos culturales, presentaciones y encuentros profesionales.
            - button "Ver trabajos" [ref=e76]
      - generic [ref=e81]:
        - generic [ref=e82]:
          - generic [ref=e83]:
            - heading "Portfolio" [level=2] [ref=e84]
            - paragraph [ref=e85]: Selección de proyectos audiovisuales por categoría.
          - tablist "Filtrar portfolio" [ref=e86]:
            - tab "Todos" [selected] [ref=e87]
            - tab "Marcas/RRSS" [ref=e88]
            - tab "Bodas" [ref=e89]
            - tab "Comuniones" [ref=e90]
            - tab "Eventos" [ref=e91]
            - tab "Música/Videoclips" [ref=e92]
        - generic [ref=e93]:
          - button [ref=e94]:
            - img "Proyecto editorial de marca (Placeholder)" [ref=e96]
            - paragraph [ref=e97]: Marcas/RRSS
            - heading "Proyecto editorial de marca (Placeholder)" [level=3] [ref=e98]
            - paragraph [ref=e99]: Ejemplo de pieza para redes sociales y campaña de marca. Sustituir por vídeo o fotografía real desde el panel.
          - button [ref=e100]:
            - img "Película de boda (Placeholder)" [ref=e102]
            - paragraph [ref=e103]: Bodas
            - heading "Película de boda (Placeholder)" [level=3] [ref=e104]
            - paragraph [ref=e105]: Ejemplo de cobertura cinematográfica de boda. Sustituir por material real desde el panel de administración.
          - button [ref=e106]:
            - img "Celebración familiar (Placeholder)" [ref=e108]
            - paragraph [ref=e109]: Comuniones
            - heading "Celebración familiar (Placeholder)" [level=3] [ref=e110]
            - paragraph [ref=e111]: Ejemplo de reportaje de comunión o celebración. Sustituir por material real desde el panel.
          - button [ref=e112]:
            - img "Videoclip musical (Placeholder)" [ref=e114]
            - paragraph [ref=e115]: Música/Videoclips
            - heading "Videoclip musical (Placeholder)" [level=3] [ref=e116]
            - paragraph [ref=e117]: Ejemplo de dirección y montaje para proyecto musical. Sustituir por vídeo real desde el panel.
          - button [ref=e118]:
            - img "Cobertura de evento (Placeholder)" [ref=e120]
            - paragraph [ref=e121]: Eventos
            - heading "Cobertura de evento (Placeholder)" [level=3] [ref=e122]
            - paragraph [ref=e123]: Ejemplo de resumen audiovisual de evento. Sustituir por material real desde el panel.
      - generic [ref=e125]:
        - generic [ref=e126]:
          - heading "Contacto" [level=2] [ref=e127]
          - paragraph [ref=e128]: Cuéntame tu proyecto y diseñaremos la propuesta visual adecuada.
          - generic [ref=e129]:
            - link "contacto@joanagarcia.placeholder" [ref=e134] [cursor=pointer]:
              - /url: mailto:contacto@joanagarcia.placeholder
            - generic [ref=e135]: +34 000 000 000 (placeholder)
            - generic [ref=e138]: España (ubicacion configurable)
            - link "Instagram" [ref=e146] [cursor=pointer]:
              - /url: https://instagram.com/
        - generic [ref=e148]:
          - textbox [aria-hidden] [ref=e149]
          - generic [ref=e150]:
            - generic [ref=e151]:
              - text: Nombre *
              - textbox [required] [ref=e152]
            - generic [ref=e153]:
              - text: Email *
              - textbox [required] [ref=e154]
          - generic [ref=e155]:
            - generic [ref=e156]:
              - text: Teléfono (opcional)
              - textbox [ref=e157]
            - generic [ref=e158]:
              - text: Tipo de servicio
              - combobox [ref=e159]:
                - option "Contenido para redes sociales y marcas" [selected]
                - option "Bodas"
                - option "Comuniones y celebraciones"
                - option "Videoclips y proyectos musicales"
                - option "Cobertura de eventos"
                - option "Otro"
          - generic [ref=e160]:
            - text: Descripción del proyecto *
            - textbox [required] [ref=e161]
          - button "Enviar solicitud" [ref=e162]
    - contentinfo [ref=e163]:
      - generic [ref=e164]:
        - generic [ref=e165]:
          - paragraph [ref=e166]: Joana Garcia
          - paragraph [ref=e167]: España (ubicacion configurable)
        - generic [ref=e168]:
          - link "Inicio" [ref=e169] [cursor=pointer]:
            - /url: "#inicio"
          - link "Servicios" [ref=e170] [cursor=pointer]:
            - /url: "#servicios"
          - link "Portfolio" [ref=e171] [cursor=pointer]:
            - /url: "#portfolio"
          - link "Contacto" [ref=e172] [cursor=pointer]:
            - /url: "#contacto"
        - paragraph [ref=e173]: © 2026 Joana Garcia. Todos los derechos reservados.
  - alert [ref=e174]
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | test.describe('Multi-site Public Portfolios & Security', () => {
  4   |   test('Joana public site renders editorial layout, 5 services, filters, lightbox, and contact form', async ({
  5   |     page,
  6   |   }) => {
  7   |     const errors: string[] = [];
  8   |     page.on('pageerror', (err) => errors.push(err.message));
  9   | 
  10  |     await page.goto('/?site=joana');
  11  |     await expect(page.getByRole('heading', { name: 'Joana Garcia', level: 1 })).toBeVisible();
  12  |     await expect(page.getByText('Creadora audiovisual').first()).toBeVisible();
  13  | 
  14  |     // Verify 5 services
  15  |     await expect(
  16  |       page.getByRole('heading', { name: 'Contenido para redes sociales y marcas' })
  17  |     ).toBeVisible();
  18  |     await expect(page.getByRole('heading', { name: 'Bodas' })).toBeVisible();
  19  |     await expect(
  20  |       page.getByRole('heading', { name: 'Comuniones y celebraciones' })
  21  |     ).toBeVisible();
  22  |     await expect(
  23  |       page.getByRole('heading', { name: 'Videoclips y proyectos musicales' })
  24  |     ).toBeVisible();
  25  |     await expect(
  26  |       page.getByRole('heading', { name: 'Cobertura de eventos' })
  27  |     ).toBeVisible();
  28  | 
  29  |     // Portfolio filter
  30  |     await page.getByRole('tab', { name: 'Bodas' }).click();
  31  |     await expect(page.getByText('Película de boda (Placeholder)')).toBeVisible();
  32  | 
  33  |     // Lightbox modal
  34  |     await page.getByText('Película de boda (Placeholder)').click();
  35  |     await expect(page.getByRole('dialog')).toBeVisible();
  36  |     await page.getByRole('button', { name: 'Cerrar vista ampliada' }).click();
  37  |     await expect(page.getByRole('dialog')).toBeHidden();
  38  | 
  39  |     // Contact form submission
  40  |     await page.locator('#contacto input[type="text"]').nth(1).fill('Cliente Test');
  41  |     await page.locator('#contacto input[type="email"]').fill('cliente@ejemplo.com');
  42  |     await page.locator('#contacto textarea').fill('Consulta de prueba para boda.');
  43  |     await page.getByRole('button', { name: 'Enviar solicitud' }).click();
  44  |     await expect(page.getByRole('status')).toContainText('Mensaje enviado correctamente');
  45  | 
  46  |     expect(errors).toEqual([]);
  47  |   });
  48  | 
  49  |   test('Oscar public site renders independent identity without Joana references', async ({
  50  |     page,
  51  |   }) => {
  52  |     await page.goto('/?site=oscar');
  53  |     await expect(page.getByRole('heading', { name: 'Oscar', level: 1 })).toBeVisible();
  54  |     await expect(page.getByText('Portfolio personal').first()).toBeVisible();
  55  |     await expect(page.getByText('Joana Garcia')).toHaveCount(0);
  56  |   });
  57  | 
  58  |   test('Mobile viewport has no horizontal overflow', async ({ page }) => {
  59  |     await page.setViewportSize({ width: 390, height: 844 });
  60  |     await page.goto('/?site=joana');
  61  |     const overflow = await page.evaluate(
  62  |       () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  63  |     );
> 64  |     expect(overflow).toBe(false);
      |                      ^ Error: expect(received).toBe(expected) // Object.is equality
  65  |   });
  66  | 
  67  |   test('Unauthenticated admin API returns 401 and /admin redirects to login', async ({
  68  |     page,
  69  |     request,
  70  |   }) => {
  71  |     const apiRes = await request.get('/api/admin/site');
  72  |     expect(apiRes.status()).toBe(401);
  73  | 
  74  |     await page.goto('/admin');
  75  |     await expect(page).toHaveURL(/\/admin\/login/);
  76  |   });
  77  | 
  78  |   test('Setup, login, cross-site isolation (403), and CMS publish flow', async ({
  79  |     page,
  80  |     request,
  81  |   }) => {
  82  |     // Setup Joana owner account if not yet created
  83  |     const setupRes = await request.post('/api/auth/setup', {
  84  |       data: {
  85  |         name: 'Joana Admin',
  86  |         email: 'joana-test@ejemplo.local',
  87  |         password: 'ClaveSegura2026!',
  88  |         siteSlug: 'joana',
  89  |       },
  90  |     });
  91  |     expect([200, 403]).toContain(setupRes.status());
  92  | 
  93  |     // Login as Joana
  94  |     await page.goto('/admin/login?site=joana');
  95  |     await page.locator('input[type="email"]').fill('joana-test@ejemplo.local');
  96  |     await page.locator('input[type="password"]').fill('ClaveSegura2026!');
  97  |     await page.getByRole('button', { name: 'Entrar al panel' }).click();
  98  |     await expect(page).toHaveURL(/\/admin$/);
  99  | 
  100 |     // Cross-site access attempt to Oscar's siteId must be rejected with 403
  101 |     const crossRes = await page.request.get('/api/admin/site?siteId=site-oscar');
  102 |     expect(crossRes.status()).toBe(403);
  103 | 
  104 |     // Publish changes from CMS
  105 |     await page.getByRole('button', { name: 'Publicar cambios' }).click();
  106 |     await expect(page.getByText('Cambios publicados correctamente.')).toBeVisible();
  107 |   });
  108 | });
  109 | 
```