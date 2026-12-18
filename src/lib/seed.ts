import type {
  SiteRecord,
  ServiceItem,
  PortfolioItem,
  SiteContentData,
} from './types';

function makePlaceholderSvg(label: string, bg: string, fg: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">
    <rect width="1200" height="900" fill="${bg}"/>
    <rect x="48" y="48" width="1104" height="804" fill="none" stroke="${fg}" stroke-opacity="0.18" stroke-width="2"/>
    <text x="600" y="435" text-anchor="middle" font-family="Georgia, serif" font-size="30" fill="${fg}" fill-opacity="0.72">${label}</text>
    <text x="600" y="485" text-anchor="middle" font-family="sans-serif" font-size="16" letter-spacing="3" fill="${fg}" fill-opacity="0.45">PLACEHOLDER — SUSTITUIR POR MATERIAL REAL</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const JOANA_DEFAULT_CONTENT: SiteContentData = {
  identity: {
    brandName: 'Joana Garcia',
    profession: 'Creadora audiovisual',
    tagline:
      'Narrativa visual, dirección de fotografía y piezas audiovisuales con sensibilidad editorial y cinematográfica.',
    logoUrl: '',
    faviconUrl: '',
    preset: 'editorial-warm',
    colors: {
      background: '#F8F6F2',
      surface: '#EFECE6',
      text: '#1A1918',
      muted: '#6E655F',
      accent: '#8C7A6B',
      buttonBg: '#1A1918',
      buttonText: '#F8F6F2',
    },
    typography: {
      headingFont: 'cormorant',
      bodyFont: 'jakarta',
      headingScale: 'editorial',
      spacing: 'airy',
    },
    buttonStyle: 'sharp',
  },
  sections: [
    {
      id: 'hero',
      type: 'hero',
      enabled: true,
      order: 1,
      title: 'Joana Garcia',
      subtitle: 'Creadora audiovisual',
      description:
        'Narrativa visual, dirección de fotografía y piezas audiovisuales con sensibilidad editorial y cinematográfica.',
      imageUrl: makePlaceholderSvg('Retrato editorial de Joana Garcia', '#E8E2D8', '#1A1918'),
      imageAlt: 'Retrato editorial de Joana Garcia (placeholder)',
      primaryCtaLabel: 'Explorar trabajos',
      primaryCtaHref: '#portfolio',
      secondaryCtaLabel: 'Ver servicios',
      secondaryCtaHref: '#servicios',
    },
    {
      id: 'services',
      type: 'services',
      enabled: true,
      order: 2,
      title: 'Servicios',
      subtitle: 'Dirección creativa y producción audiovisual adaptada a cada historia.',
    },
    {
      id: 'portfolio',
      type: 'portfolio',
      enabled: true,
      order: 3,
      title: 'Portfolio',
      subtitle: 'Selección de proyectos audiovisuales por categoría.',
    },
    {
      id: 'contact',
      type: 'contact',
      enabled: true,
      order: 4,
      title: 'Contacto',
      subtitle: 'Cuéntame tu proyecto y diseñaremos la propuesta visual adecuada.',
    },
  ],
  contact: {
    email: 'contacto@joanagarcia.placeholder',
    phone: '+34 000 000 000 (placeholder)',
    location: 'España (ubicacion configurable)',
    instagram: 'https://instagram.com/',
    otherSocials: [],
    formEnabled: true,
    recipientEmail: '',
    legalText: '© 2026 Joana Garcia. Todos los derechos reservados.',
  },
  seo: {
    title: 'Joana Garcia — Creadora audiovisual',
    description:
      'Portfolio audiovisual de Joana Garcia: contenido para marcas, bodas, comuniones, videoclips y cobertura de eventos.',
    ogImage: '',
    indexable: true,
    structuredDataType: 'Person',
  },
  portfolioCategories: [
    'Marcas/RRSS',
    'Bodas',
    'Comuniones',
    'Eventos',
    'Música/Videoclips',
  ],
};

export const JOANA_DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'svc-joana-1',
    siteId: 'site-joana',
    title: 'Contenido para redes sociales y marcas',
    description:
      'Piezas verticales y campañas editoriales pensadas para transmitir la identidad de tu marca con coherencia estética.',
    imageUrl: makePlaceholderSvg('Servicio: Marcas y RRSS', '#EAE4DA', '#1A1918'),
    portfolioCategory: 'Marcas/RRSS',
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 'svc-joana-2',
    siteId: 'site-joana',
    title: 'Bodas',
    description:
      'Películas de boda con mirada documental y cinematográfica, cuidando la luz natural, el sonido y la emoción real.',
    imageUrl: makePlaceholderSvg('Servicio: Bodas', '#E5DDD2', '#1A1918'),
    portfolioCategory: 'Bodas',
    sortOrder: 2,
    isActive: true,
  },
  {
    id: 'svc-joana-3',
    siteId: 'site-joana',
    title: 'Comuniones y celebraciones',
    description:
      'Recuerdos íntimos y luminosos de celebraciones familiares, con un estilo sereno y atemporal.',
    imageUrl: makePlaceholderSvg('Servicio: Comuniones y celebraciones', '#ECE7DF', '#1A1918'),
    portfolioCategory: 'Comuniones',
    sortOrder: 3,
    isActive: true,
  },
  {
    id: 'svc-joana-4',
    siteId: 'site-joana',
    title: 'Videoclips y proyectos musicales',
    description:
      'Dirección artística, rodaje y montaje rítmico para artistas y proyectos musicales con identidad propia.',
    imageUrl: makePlaceholderSvg('Servicio: Videoclips y música', '#DFD8CE', '#1A1918'),
    portfolioCategory: 'Música/Videoclips',
    sortOrder: 4,
    isActive: true,
  },
  {
    id: 'svc-joana-5',
    siteId: 'site-joana',
    title: 'Cobertura de eventos',
    description:
      'Documentación audiovisual ágil y elegante de eventos culturales, presentaciones y encuentros profesionales.',
    imageUrl: makePlaceholderSvg('Servicio: Cobertura de eventos', '#E8E2D9', '#1A1918'),
    portfolioCategory: 'Eventos',
    sortOrder: 5,
    isActive: true,
  },
];

export const JOANA_DEFAULT_PORTFOLIO: PortfolioItem[] = [
  {
    id: 'pf-joana-1',
    siteId: 'site-joana',
    title: 'Proyecto editorial de marca (Placeholder)',
    description:
      'Ejemplo de pieza para redes sociales y campaña de marca. Sustituir por vídeo o fotografía real desde el panel.',
    category: 'Marcas/RRSS',
    mediaType: 'image',
    mediaUrl: makePlaceholderSvg('Marcas / RRSS — Proyecto 01', '#E7E0D6', '#1A1918'),
    thumbnailUrl: makePlaceholderSvg('Marcas / RRSS — Proyecto 01', '#E7E0D6', '#1A1918'),
    sortOrder: 1,
    status: 'published',
    createdAt: '2026-01-10T10:00:00.000Z',
  },
  {
    id: 'pf-joana-2',
    siteId: 'site-joana',
    title: 'Película de boda (Placeholder)',
    description:
      'Ejemplo de cobertura cinematográfica de boda. Sustituir por material real desde el panel de administración.',
    category: 'Bodas',
    mediaType: 'image',
    mediaUrl: makePlaceholderSvg('Bodas — Proyecto 02', '#E2DAD0', '#1A1918'),
    thumbnailUrl: makePlaceholderSvg('Bodas — Proyecto 02', '#E2DAD0', '#1A1918'),
    sortOrder: 2,
    status: 'published',
    createdAt: '2026-01-12T10:00:00.000Z',
  },
  {
    id: 'pf-joana-3',
    siteId: 'site-joana',
    title: 'Celebración familiar (Placeholder)',
    description:
      'Ejemplo de reportaje de comunión o celebración. Sustituir por material real desde el panel.',
    category: 'Comuniones',
    mediaType: 'image',
    mediaUrl: makePlaceholderSvg('Comuniones — Proyecto 03', '#ECE6DC', '#1A1918'),
    thumbnailUrl: makePlaceholderSvg('Comuniones — Proyecto 03', '#ECE6DC', '#1A1918'),
    sortOrder: 3,
    status: 'published',
    createdAt: '2026-01-14T10:00:00.000Z',
  },
  {
    id: 'pf-joana-4',
    siteId: 'site-joana',
    title: 'Videoclip musical (Placeholder)',
    description:
      'Ejemplo de dirección y montaje para proyecto musical. Sustituir por vídeo real desde el panel.',
    category: 'Música/Videoclips',
    mediaType: 'image',
    mediaUrl: makePlaceholderSvg('Música / Videoclips — Proyecto 04', '#DDD5CA', '#1A1918'),
    thumbnailUrl: makePlaceholderSvg('Música / Videoclips — Proyecto 04', '#DDD5CA', '#1A1918'),
    sortOrder: 4,
    status: 'published',
    createdAt: '2026-01-16T10:00:00.000Z',
  },
  {
    id: 'pf-joana-5',
    siteId: 'site-joana',
    title: 'Cobertura de evento (Placeholder)',
    description:
      'Ejemplo de resumen audiovisual de evento. Sustituir por material real desde el panel.',
    category: 'Eventos',
    mediaType: 'image',
    mediaUrl: makePlaceholderSvg('Eventos — Proyecto 05', '#E5DFD5', '#1A1918'),
    thumbnailUrl: makePlaceholderSvg('Eventos — Proyecto 05', '#E5DFD5', '#1A1918'),
    sortOrder: 5,
    status: 'published',
    createdAt: '2026-01-18T10:00:00.000Z',
  },
];

export const OSCAR_DEFAULT_CONTENT: SiteContentData = {
  identity: {
    brandName: 'Oscar',
    profession: 'Portfolio personal',
    tagline:
      'Diseño de sistemas digitales, arquitectura web y proyectos creativos con enfoque minimalista.',
    logoUrl: '',
    faviconUrl: '',
    preset: 'minimal-dark',
    colors: {
      background: '#111214',
      surface: '#1A1C20',
      text: '#F3F4F6',
      muted: '#9CA3AF',
      accent: '#D1D5DB',
      buttonBg: '#F3F4F6',
      buttonText: '#111214',
    },
    typography: {
      headingFont: 'space-grotesk',
      bodyFont: 'inter',
      headingScale: 'balanced',
      spacing: 'balanced',
    },
    buttonStyle: 'rounded',
  },
  sections: [
    {
      id: 'hero',
      type: 'hero',
      enabled: true,
      order: 1,
      title: 'Oscar',
      subtitle: 'Portfolio personal',
      description:
        'Diseño de sistemas digitales, arquitectura web y proyectos creativos con enfoque minimalista.',
      imageUrl: makePlaceholderSvg('Imagen principal de Oscar', '#1E2025', '#F3F4F6'),
      imageAlt: 'Imagen principal de Oscar (placeholder)',
      primaryCtaLabel: 'Ver proyectos',
      primaryCtaHref: '#portfolio',
      secondaryCtaLabel: 'Contacto',
      secondaryCtaHref: '#contacto',
    },
    {
      id: 'services',
      type: 'services',
      enabled: true,
      order: 2,
      title: 'Áreas de trabajo',
      subtitle: 'Especialidades y líneas de colaboración.',
    },
    {
      id: 'portfolio',
      type: 'portfolio',
      enabled: true,
      order: 3,
      title: 'Proyectos',
      subtitle: 'Selección de trabajos recientes.',
    },
    {
      id: 'contact',
      type: 'contact',
      enabled: true,
      order: 4,
      title: 'Contacto',
      subtitle: 'Disponible para nuevos proyectos y colaboraciones.',
    },
  ],
  contact: {
    email: 'contacto@oscar.placeholder',
    phone: '',
    location: 'España (ubicacion configurable)',
    instagram: '',
    otherSocials: [],
    formEnabled: true,
    recipientEmail: '',
    legalText: '© 2026 Oscar. Todos los derechos reservados.',
  },
  seo: {
    title: 'Oscar — Portfolio personal',
    description: 'Portfolio personal de Oscar: proyectos digitales, diseño y desarrollo.',
    ogImage: '',
    indexable: true,
    structuredDataType: 'Person',
  },
  portfolioCategories: ['Arquitectura Web', 'Producto Digital', 'Dirección Técnica'],
};

export const OSCAR_DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'svc-oscar-1',
    siteId: 'site-oscar',
    title: 'Arquitectura y desarrollo web',
    description:
      'Aplicaciones web rápidas, seguras y escalables diseñadas a medida.',
    imageUrl: makePlaceholderSvg('Oscar: Arquitectura Web', '#1E2025', '#F3F4F6'),
    portfolioCategory: 'Arquitectura Web',
    sortOrder: 1,
    isActive: true,
  },
  {
    id: 'svc-oscar-2',
    siteId: 'site-oscar',
    title: 'Producto digital y sistemas UX',
    description:
      'Interfaces limpias, sistemas de diseño y flujos pensados para el usuario.',
    imageUrl: makePlaceholderSvg('Oscar: Producto Digital', '#23262C', '#F3F4F6'),
    portfolioCategory: 'Producto Digital',
    sortOrder: 2,
    isActive: true,
  },
];

export const OSCAR_DEFAULT_PORTFOLIO: PortfolioItem[] = [
  {
    id: 'pf-oscar-1',
    siteId: 'site-oscar',
    title: 'Sistema de diseño modular (Placeholder)',
    description:
      'Ejemplo de proyecto de producto digital. Sustituir por proyecto real desde el panel.',
    category: 'Producto Digital',
    mediaType: 'image',
    mediaUrl: makePlaceholderSvg('Oscar — Proyecto 01', '#1D2026', '#F3F4F6'),
    thumbnailUrl: makePlaceholderSvg('Oscar — Proyecto 01', '#1D2026', '#F3F4F6'),
    sortOrder: 1,
    status: 'published',
    createdAt: '2026-01-15T10:00:00.000Z',
  },
];

export const INITIAL_SITES: SiteRecord[] = [
  {
    id: 'site-joana',
    slug: 'joana',
    name: 'Joana Garcia',
    domains: ['joana.localhost', 'joana.midominio.com'],
    isPublished: true,
    onboardingCompleted: true,
    draftData: JOANA_DEFAULT_CONTENT,
    publishedData: JOANA_DEFAULT_CONTENT,
    updatedAt: '2026-01-18T10:00:00.000Z',
    publishedAt: '2026-01-18T10:00:00.000Z',
  },
  {
    id: 'site-oscar',
    slug: 'oscar',
    name: 'Oscar',
    domains: ['oscar.localhost', 'oscar.midominio.com'],
    isPublished: true,
    onboardingCompleted: true,
    draftData: OSCAR_DEFAULT_CONTENT,
    publishedData: OSCAR_DEFAULT_CONTENT,
    updatedAt: '2026-01-18T10:00:00.000Z',
    publishedAt: '2026-01-18T10:00:00.000Z',
  },
];
