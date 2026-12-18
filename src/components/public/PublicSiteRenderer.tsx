'use client';

import React, { useMemo, useState } from 'react';
import {
  Menu,
  X,
  Play,
  ArrowRight,
  Mail,
  MapPin,
  Phone,
  Globe,
} from 'lucide-react';
import type { PortfolioItem, ServiceItem, SiteContentData } from '@/lib/types';

interface PublicSiteRendererProps {
  siteId: string;
  content: SiteContentData;
  services: ServiceItem[];
  portfolio: PortfolioItem[];
  isPreview?: boolean;
}

type ViewTab = 'inicio' | 'servicios' | 'portfolio' | 'contacto';

const HEADING_FONT_MAP: Record<SiteContentData['identity']['typography']['headingFont'], string> = {
  cormorant: 'var(--font-cormorant), Georgia, serif',
  playfair: 'var(--font-playfair), Georgia, serif',
  inter: 'var(--font-inter), sans-serif',
  'space-grotesk': 'var(--font-space-grotesk), sans-serif',
};

const BODY_FONT_MAP: Record<SiteContentData['identity']['typography']['bodyFont'], string> = {
  jakarta: 'var(--font-jakarta), sans-serif',
  inter: 'var(--font-inter), sans-serif',
  'dm-sans': 'var(--font-dm-sans), sans-serif',
};

function getYouTubeEmbedUrl(url: string): string | null {
  try {
    const parsed = new URL(url);
    let videoId = '';
    if (parsed.hostname.includes('youtu.be')) {
      videoId = parsed.pathname.slice(1);
    } else if (parsed.pathname.includes('/embed/')) {
      videoId = parsed.pathname.split('/embed/')[1]?.split('/')[0] || '';
    } else if (parsed.pathname.includes('/shorts/')) {
      videoId = parsed.pathname.split('/shorts/')[1]?.split('/')[0] || '';
    } else {
      videoId = parsed.searchParams.get('v') || '';
    }
    return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}` : null;
  } catch {
    return null;
  }
}

export function PublicSiteRenderer({
  siteId,
  content,
  services,
  portfolio,
  isPreview = false,
}: PublicSiteRendererProps) {
  const { identity, sections, contact, portfolioCategories } = content;
  const [activeView, setActiveView] = useState<ViewTab>('inicio');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('Todos');
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);

  const [formState, setFormState] = useState({
    name: '',
    email: '',
    phone: '',
    serviceType: services[0]?.title || '',
    message: '',
    websiteUrl: '',
  });
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [formFeedback, setFormFeedback] = useState('');

  const heroSection = sections.find((s) => s.type === 'hero');
  const servicesSection = sections.find((s) => s.type === 'services');
  const portfolioSection = sections.find((s) => s.type === 'portfolio');
  const contactSection = sections.find((s) => s.type === 'contact');

  const filteredPortfolio = useMemo(() => {
    if (activeCategory === 'Todos') return portfolio;
    return portfolio.filter((item) => item.category === activeCategory);
  }, [portfolio, activeCategory]);

  const buttonRadius =
    identity.buttonStyle === 'pill'
      ? '9999px'
      : identity.buttonStyle === 'rounded'
      ? '0.375rem'
      : '0px';

  const headingFont = HEADING_FONT_MAP[identity.typography.headingFont];
  const bodyFont = BODY_FONT_MAP[identity.typography.bodyFont];

  const initials = identity.brandName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  function navigateTo(view: ViewTab, category?: string) {
    if (category) setActiveCategory(category);
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!formState.name.trim() || !formState.email.trim() || !formState.message.trim()) {
      setFormStatus('error');
      setFormFeedback('Por favor, completa los campos obligatorios.');
      return;
    }
    setFormStatus('submitting');
    setFormFeedback('');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ siteId, ...formState }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormStatus('error');
        setFormFeedback(data.error || 'No se pudo enviar el mensaje.');
        return;
      }
      setFormStatus('success');
      setFormFeedback('Mensaje enviado correctamente. Gracias por contactar.');
      setFormState({
        name: '',
        email: '',
        phone: '',
        serviceType: services[0]?.title || '',
        message: '',
        websiteUrl: '',
      });
    } catch {
      setFormStatus('error');
      setFormFeedback('Error de conexión al enviar el formulario.');
    }
  }

  const navLinks: { key: ViewTab; label: string }[] = [
    { key: 'inicio', label: 'Inicio' },
    { key: 'servicios', label: 'Servicios' },
    { key: 'portfolio', label: 'Portfolio' },
    { key: 'contacto', label: 'Contacto' },
  ];

  return (
    <div
      style={{
        backgroundColor: identity.colors.background,
        color: identity.colors.text,
        fontFamily: bodyFont,
      }}
      className="flex min-h-screen flex-col overflow-x-hidden transition-colors duration-300"
    >
      {/* Fixed Header — always positioned at top with high-contrast bar */}
      <header
        style={{
          borderColor: `${identity.colors.background}25`,
          backgroundColor: identity.colors.text,
          color: identity.colors.background,
        }}
        className="fixed left-0 right-0 top-0 z-50 border-b shadow-md"
      >
        {isPreview && (
          <div className="bg-amber-900 px-4 py-1.5 text-center text-[11px] uppercase tracking-widest text-amber-50">
            Modo previsualización privada — Cambios aún no publicados
          </div>
        )}
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 md:px-12">
          <button
            type="button"
            onClick={() => navigateTo('inicio')}
            className="flex items-center gap-3 text-left"
          >
            {identity.logoUrl ? (
              <img
                src={identity.logoUrl}
                alt={identity.brandName}
                className="h-8 w-auto object-contain"
              />
            ) : (
              <span
                style={{ fontFamily: headingFont }}
                className="text-2xl font-normal tracking-tight"
              >
                {initials}
              </span>
            )}
            <span className="text-xs font-medium uppercase tracking-[0.22em]">
              {identity.brandName}
            </span>
          </button>

          <nav className="hidden items-center gap-8 text-sm md:flex">
            {navLinks.map((item) => {
              const isActive = activeView === item.key;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigateTo(item.key)}
                  style={{
                    borderColor: isActive ? identity.colors.background : 'transparent',
                  }}
                  className={`border-b-2 pb-1 transition-opacity ${
                    isActive ? 'font-medium opacity-100' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <nav
            style={{
              borderColor: `${identity.colors.background}25`,
              backgroundColor: identity.colors.text,
              color: identity.colors.background,
            }}
            className="border-t px-6 py-5 shadow-lg md:hidden"
          >
            <div className="flex flex-col gap-4 text-sm">
              {navLinks.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigateTo(item.key)}
                  className={`text-left ${
                    activeView === item.key ? 'font-semibold' : 'opacity-75'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </nav>
        )}
      </header>

      {/* Main Content Area (offset for fixed header) */}
      <main className={`flex-1 ${isPreview ? 'pt-24' : 'pt-16'}`}>
        {/* VIEW 1: INICIO */}
        {activeView === 'inicio' && (
          <section className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl items-center px-6 py-10 md:px-12">
            <div className="grid w-full items-center gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-6">
                <div
                  style={{ backgroundColor: identity.colors.surface }}
                  className="relative aspect-[4/3] w-full overflow-hidden lg:aspect-[5/4]"
                >
                  {heroSection?.imageUrl ? (
                    <img
                      src={heroSection.imageUrl}
                      alt={heroSection.imageAlt || identity.brandName}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
              </div>

              <div className="lg:col-span-6">
                <h1
                  style={{ fontFamily: headingFont }}
                  className="mb-3 text-5xl font-normal leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl"
                >
                  {heroSection?.title || identity.brandName}
                </h1>
                <p
                  style={{ color: identity.colors.muted }}
                  className="mb-6 text-xs font-medium uppercase tracking-[0.28em]"
                >
                  {heroSection?.subtitle || identity.profession}
                </p>
                <div
                  style={{ backgroundColor: `${identity.colors.text}30` }}
                  className="mb-6 h-px w-12"
                />
                <p
                  style={{ color: identity.colors.muted }}
                  className="mb-8 max-w-lg text-base leading-relaxed"
                >
                  {heroSection?.description || identity.tagline}
                </p>
                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => navigateTo('portfolio')}
                    style={{
                      backgroundColor: identity.colors.buttonBg,
                      color: identity.colors.buttonText,
                      borderRadius: buttonRadius,
                    }}
                    className="inline-flex items-center gap-2.5 px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] transition-opacity hover:opacity-90"
                  >
                    {heroSection?.primaryCtaLabel || 'Ver portfolio'}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('servicios')}
                    style={{
                      borderColor: `${identity.colors.text}35`,
                      borderRadius: buttonRadius,
                    }}
                    className="inline-flex items-center border px-6 py-3.5 text-xs font-medium uppercase tracking-[0.16em] transition-opacity hover:opacity-75"
                  >
                    {heroSection?.secondaryCtaLabel || 'Mis servicios'}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* VIEW 2: SERVICIOS */}
        {activeView === 'servicios' && (
          <section className="mx-auto max-w-7xl px-6 py-16 md:px-12 md:py-24">
            <div className="mb-14 text-center">
              <p
                style={{ color: identity.colors.muted }}
                className="mb-2 text-xs font-medium uppercase tracking-[0.25em]"
              >
                {servicesSection?.title || 'Servicios'}
              </p>
              <h2
                style={{ fontFamily: headingFont }}
                className="text-4xl font-normal tracking-tight md:text-5xl"
              >
                {servicesSection?.subtitle || '¿Qué puedo hacer por ti?'}
              </h2>
            </div>

            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-5">
              {services.map((service) => (
                <article
                  key={service.id}
                  style={{ borderColor: `${identity.colors.text}14` }}
                  className="flex flex-col border-t pt-6 text-center"
                >
                  {service.imageUrl && (
                    <div
                      style={{ backgroundColor: identity.colors.surface }}
                      className="mb-5 aspect-[4/3] w-full overflow-hidden"
                    >
                      {service.mediaType === 'video' ? (
                        <iframe
                          src={getYouTubeEmbedUrl(service.imageUrl) || service.imageUrl}
                          title={service.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="h-full w-full border-0"
                        />
                      ) : (
                        <img
                          src={service.imageUrl}
                          alt={service.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                  )}
                  <h3 className="mb-2 text-sm font-semibold tracking-wide">{service.title}</h3>
                  <p
                    style={{ color: identity.colors.muted }}
                    className="mb-4 flex-1 text-xs leading-relaxed"
                  >
                    {service.description}
                  </p>
                  {service.portfolioCategory && (
                    <button
                      type="button"
                      onClick={() => navigateTo('portfolio', service.portfolioCategory)}
                      className="mx-auto text-[11px] font-medium uppercase tracking-[0.16em] underline underline-offset-4 opacity-75 hover:opacity-100"
                    >
                      Ver trabajos
                    </button>
                  )}
                </article>
              ))}
            </div>
          </section>
        )}

        {/* VIEW 3: PORTFOLIO */}
        {activeView === 'portfolio' && (
          <section className="mx-auto max-w-7xl px-6 py-16 md:px-12 md:py-24">
            <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p
                  style={{ color: identity.colors.muted }}
                  className="mb-2 text-xs font-medium uppercase tracking-[0.25em]"
                >
                  {portfolioSection?.title || 'Portfolio'}
                </p>
                <h2
                  style={{ fontFamily: headingFont }}
                  className="text-4xl font-normal tracking-tight md:text-5xl"
                >
                  {portfolioSection?.subtitle || 'Trabajos destacados'}
                </h2>
              </div>

              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrar portfolio">
                {['Todos', ...portfolioCategories].map((cat) => {
                  const isActive = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCategory(cat)}
                      style={{
                        backgroundColor: isActive ? identity.colors.buttonBg : 'transparent',
                        color: isActive ? identity.colors.buttonText : identity.colors.text,
                        borderColor: `${identity.colors.text}28`,
                      }}
                      className="rounded-full border px-4 py-1.5 text-xs font-medium transition-colors"
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            {filteredPortfolio.length === 0 ? (
              <p style={{ color: identity.colors.muted }} className="py-12 text-sm">
                No hay proyectos publicados en esta categoría todavía.
              </p>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {filteredPortfolio.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="group text-left"
                  >
                    <div
                      style={{ backgroundColor: identity.colors.surface }}
                      className="relative mb-3 aspect-video w-full overflow-hidden rounded"
                    >
                      <img
                        src={item.thumbnailUrl || item.mediaUrl}
                        alt={item.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      {item.mediaType === 'video' && (
                        <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-black/75 text-white">
                            <Play className="h-4 w-4 fill-current" />
                          </span>
                        </span>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold">{item.title}</h3>
                    <p style={{ color: identity.colors.muted }} className="text-xs">
                      {item.category}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </section>
        )}

        {/* VIEW 4: CONTACTO */}
        {activeView === 'contacto' && (
          <section className="mx-auto max-w-7xl px-6 py-16 md:px-12 md:py-24">
            <div className="grid items-start gap-12 md:grid-cols-12">
              <div className="md:col-span-5">
                <p
                  style={{ color: identity.colors.muted }}
                  className="mb-2 text-xs font-medium uppercase tracking-[0.25em]"
                >
                  {contactSection?.title || 'Contacto'}
                </p>
                <h2
                  style={{ fontFamily: headingFont }}
                  className="mb-4 text-4xl font-normal tracking-tight md:text-5xl"
                >
                  Hablemos de tu proyecto
                </h2>
                {contactSection?.subtitle && (
                  <p
                    style={{ color: identity.colors.muted }}
                    className="mb-8 text-sm leading-relaxed"
                  >
                    {contactSection.subtitle}
                  </p>
                )}

                <div className="space-y-4 text-sm">
                  {contact.email && (
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 opacity-70" />
                      <a href={`mailto:${contact.email}`} className="hover:underline">
                        {contact.email}
                      </a>
                    </div>
                  )}
                  {contact.phone && (
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 opacity-70" />
                      <span>{contact.phone}</span>
                    </div>
                  )}
                  {contact.location && (
                    <div className="flex items-center gap-3">
                      <MapPin className="h-4 w-4 opacity-70" />
                      <span>{contact.location}</span>
                    </div>
                  )}
                  {contact.instagram && (
                    <div className="flex items-center gap-3">
                      <Globe className="h-4 w-4 opacity-70" />
                      <a
                        href={contact.instagram}
                        target="_blank"
                        rel="noreferrer"
                        className="hover:underline"
                      >
                        Instagram
                      </a>
                    </div>
                  )}
                </div>
              </div>

              <div
                style={{ backgroundColor: identity.colors.surface }}
                className="rounded p-6 md:col-span-7 md:p-10"
              >
                <h3
                  style={{ fontFamily: headingFont }}
                  className="mb-6 text-2xl font-normal"
                >
                  Solicita tu presupuesto
                </h3>
                {contact.formEnabled && (
                  <form onSubmit={handleContactSubmit} className="space-y-4">
                    <input
                      type="text"
                      name="websiteUrl"
                      value={formState.websiteUrl}
                      onChange={(e) =>
                        setFormState({ ...formState, websiteUrl: e.target.value })
                      }
                      tabIndex={-1}
                      autoComplete="off"
                      className="hidden"
                      aria-hidden="true"
                    />

                    <div className="grid gap-4 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        placeholder="Nombre *"
                        value={formState.name}
                        onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                        style={{
                          backgroundColor: identity.colors.background,
                          borderColor: `${identity.colors.text}20`,
                        }}
                        className="w-full rounded border px-4 py-3 text-sm outline-none focus:border-current"
                      />
                      <input
                        type="email"
                        required
                        placeholder="Email *"
                        value={formState.email}
                        onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                        style={{
                          backgroundColor: identity.colors.background,
                          borderColor: `${identity.colors.text}20`,
                        }}
                        className="w-full rounded border px-4 py-3 text-sm outline-none focus:border-current"
                      />
                    </div>

                    <select
                      value={formState.serviceType}
                      onChange={(e) =>
                        setFormState({ ...formState, serviceType: e.target.value })
                      }
                      style={{
                        backgroundColor: identity.colors.background,
                        borderColor: `${identity.colors.text}20`,
                      }}
                      className="w-full rounded border px-4 py-3 text-sm outline-none focus:border-current"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.title}>
                          {s.title}
                        </option>
                      ))}
                      <option value="Otro">Otro</option>
                    </select>

                    <textarea
                      required
                      rows={4}
                      placeholder="Cuéntame tu idea o los detalles del evento *"
                      value={formState.message}
                      onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                      style={{
                        backgroundColor: identity.colors.background,
                        borderColor: `${identity.colors.text}20`,
                      }}
                      className="w-full rounded border px-4 py-3 text-sm outline-none focus:border-current"
                    />

                    <button
                      type="submit"
                      disabled={formStatus === 'submitting'}
                      style={{
                        backgroundColor: identity.colors.buttonBg,
                        color: identity.colors.buttonText,
                        borderRadius: buttonRadius,
                      }}
                      className="inline-flex w-full items-center justify-center gap-2 py-3.5 text-xs font-medium uppercase tracking-[0.18em] transition-opacity hover:opacity-90 disabled:opacity-50"
                    >
                      {formStatus === 'submitting' ? 'Enviando...' : 'Enviar solicitud'}
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    {formFeedback && (
                      <p
                        role="status"
                        className={`text-sm ${
                          formStatus === 'error' ? 'text-red-600' : 'text-emerald-700'
                        }`}
                      >
                        {formFeedback}
                      </p>
                    )}
                  </form>
                )}
              </div>
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer
        style={{ borderColor: `${identity.colors.text}14` }}
        className="border-t py-6 text-xs"
      >
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-6 md:flex-row md:items-center md:px-12">
          <span style={{ color: identity.colors.muted }}>{contact.legalText}</span>
          <span style={{ color: identity.colors.muted }}>{contact.location}</span>
        </div>
      </footer>

      {/* Lightbox Modal (Images & YouTube Embeds) */}
      {selectedItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedItem.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 md:p-10"
          onClick={() => setSelectedItem(null)}
        >
          <div
            style={{
              backgroundColor: identity.colors.background,
              color: identity.colors.text,
            }}
            className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto p-6 md:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Cerrar vista ampliada"
              onClick={() => setSelectedItem(null)}
              className="absolute right-4 top-4 p-2 opacity-70 hover:opacity-100"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-6 aspect-video w-full overflow-hidden bg-black">
              {selectedItem.mediaType === 'video' ? (
                <iframe
                  src={getYouTubeEmbedUrl(selectedItem.mediaUrl) || selectedItem.mediaUrl}
                  title={selectedItem.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              ) : (
                <img
                  src={selectedItem.mediaUrl}
                  alt={selectedItem.title}
                  className="h-full w-full object-contain"
                />
              )}
            </div>

            <p
              style={{ color: identity.colors.muted }}
              className="mb-1 text-xs uppercase tracking-[0.15em]"
            >
              {selectedItem.category}
            </p>
            <h3 style={{ fontFamily: headingFont }} className="mb-2 text-3xl font-normal">
              {selectedItem.title}
            </h3>
            <p style={{ color: identity.colors.muted }} className="text-sm leading-relaxed">
              {selectedItem.description}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
