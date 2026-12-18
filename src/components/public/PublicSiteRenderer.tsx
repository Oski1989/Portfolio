'use client';

import React, { useMemo, useState } from 'react';
import { Menu, X, Play, ArrowUpRight, Mail, MapPin, Phone, Globe } from 'lucide-react';
import type { PortfolioItem, ServiceItem, SiteContentData } from '@/lib/types';

interface PublicSiteRendererProps {
  siteId: string;
  content: SiteContentData;
  services: ServiceItem[];
  portfolio: PortfolioItem[];
  isPreview?: boolean;
}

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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('Todos');
  const [selectedItem, setSelectedItem] = useState<PortfolioItem | null>(null);

  // Contact form state
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    phone: '',
    serviceType: services[0]?.title || '',
    message: '',
    websiteUrl: '', // honeypot
  });
  const [formStatus, setFormStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [formFeedback, setFormFeedback] = useState('');

  const orderedSections = useMemo(
    () => [...sections].filter((s) => s.enabled).sort((a, b) => a.order - b.order),
    [sections]
  );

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

  const sectionPadding =
    identity.typography.spacing === 'airy'
      ? 'py-24 md:py-32'
      : identity.typography.spacing === 'compact'
      ? 'py-14 md:py-20'
      : 'py-20 md:py-28';

  const headingFont = HEADING_FONT_MAP[identity.typography.headingFont];
  const bodyFont = BODY_FONT_MAP[identity.typography.bodyFont];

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
        body: JSON.stringify({
          siteId,
          ...formState,
        }),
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

  function handleServiceExplore(category: string) {
    setActiveCategory(category || 'Todos');
    const el = document.getElementById('portfolio');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div
      style={{
        backgroundColor: identity.colors.background,
        color: identity.colors.text,
        fontFamily: bodyFont,
      }}
      className="min-h-screen overflow-x-hidden transition-colors duration-300"
    >
      {isPreview && (
        <div className="sticky top-0 z-50 bg-amber-900 text-amber-50 text-xs tracking-widest uppercase py-2 px-4 text-center">
          Modo previsualización privada — Cambios aún no publicados
        </div>
      )}

      {/* Header */}
      <header
        style={{
          borderColor: `${identity.colors.text}18`,
          backgroundColor: `${identity.colors.background}E6`,
        }}
        className="sticky top-0 z-40 border-b backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-12">
          <a
            href="#inicio"
            style={{ fontFamily: headingFont }}
            className="flex items-center gap-3 text-2xl font-medium tracking-tight"
          >
            {identity.logoUrl ? (
              <img
                src={identity.logoUrl}
                alt={identity.brandName}
                className="h-8 w-auto object-contain"
              />
            ) : null}
            <span>{identity.brandName}</span>
          </a>

          <nav className="hidden items-center gap-9 text-sm tracking-wide md:flex">
            <a href="#inicio" className="opacity-80 transition-opacity hover:opacity-100">
              Inicio
            </a>
            <a href="#servicios" className="opacity-80 transition-opacity hover:opacity-100">
              Servicios
            </a>
            <a href="#portfolio" className="opacity-80 transition-opacity hover:opacity-100">
              Portfolio
            </a>
            <a href="#contacto" className="opacity-80 transition-opacity hover:opacity-100">
              Contacto
            </a>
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
            style={{ borderColor: `${identity.colors.text}18` }}
            className="border-t px-6 py-6 md:hidden"
          >
            <div className="flex flex-col gap-5 text-base">
              <a href="#inicio" onClick={() => setMobileMenuOpen(false)}>
                Inicio
              </a>
              <a href="#servicios" onClick={() => setMobileMenuOpen(false)}>
                Servicios
              </a>
              <a href="#portfolio" onClick={() => setMobileMenuOpen(false)}>
                Portfolio
              </a>
              <a href="#contacto" onClick={() => setMobileMenuOpen(false)}>
                Contacto
              </a>
            </div>
          </nav>
        )}
      </header>

      <main>
        {orderedSections.map((section) => {
          if (section.type === 'hero') {
            return (
              <section
                key={section.id}
                id="inicio"
                className="mx-auto max-w-7xl px-6 py-16 md:px-12 md:py-24"
              >
                <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-16">
                  <div className="order-2 lg:order-1 lg:col-span-6">
                    <p
                      style={{ color: identity.colors.muted }}
                      className="mb-4 text-xs font-medium uppercase tracking-[0.22em]"
                    >
                      {section.subtitle || identity.profession}
                    </p>
                    <h1
                      style={{ fontFamily: headingFont }}
                      className="mb-6 text-5xl font-normal leading-[1.06] tracking-tight sm:text-6xl lg:text-7xl"
                    >
                      {section.title || identity.brandName}
                    </h1>
                    <p
                      style={{ color: identity.colors.muted }}
                      className="mb-10 max-w-lg text-base leading-relaxed md:text-lg"
                    >
                      {section.description || identity.tagline}
                    </p>
                    <div className="flex flex-wrap items-center gap-4">
                      {section.primaryCtaLabel && (
                        <a
                          href={section.primaryCtaHref || '#portfolio'}
                          style={{
                            backgroundColor: identity.colors.buttonBg,
                            color: identity.colors.buttonText,
                            borderRadius: buttonRadius,
                          }}
                          className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-medium tracking-wide transition-opacity hover:opacity-90"
                        >
                          {section.primaryCtaLabel}
                          <ArrowUpRight className="h-4 w-4" />
                        </a>
                      )}
                      {section.secondaryCtaLabel && (
                        <a
                          href={section.secondaryCtaHref || '#servicios'}
                          style={{
                            borderColor: `${identity.colors.text}35`,
                            borderRadius: buttonRadius,
                          }}
                          className="inline-flex items-center border px-7 py-3.5 text-sm font-medium tracking-wide transition-colors hover:opacity-80"
                        >
                          {section.secondaryCtaLabel}
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="order-1 lg:order-2 lg:col-span-6">
                    <div
                      style={{ backgroundColor: identity.colors.surface }}
                      className="relative aspect-[4/5] w-full overflow-hidden"
                    >
                      {section.imageUrl ? (
                        <img
                          src={section.imageUrl}
                          alt={section.imageAlt || identity.brandName}
                          className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
                        />
                      ) : null}
                    </div>
                  </div>
                </div>
              </section>
            );
          }

          if (section.type === 'services') {
            return (
              <section
                key={section.id}
                id="servicios"
                style={{ backgroundColor: identity.colors.surface }}
                className={sectionPadding}
              >
                <div className="mx-auto max-w-7xl px-6 md:px-12">
                  <div className="mb-14 max-w-2xl">
                    <h2
                      style={{ fontFamily: headingFont }}
                      className="mb-4 text-4xl font-normal tracking-tight md:text-5xl"
                    >
                      {section.title}
                    </h2>
                    {section.subtitle && (
                      <p style={{ color: identity.colors.muted }} className="text-base md:text-lg">
                        {section.subtitle}
                      </p>
                    )}
                  </div>

                  <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-3">
                    {services.map((service) => (
                      <article key={service.id} className="group flex flex-col">
                        <div
                          style={{ backgroundColor: identity.colors.background }}
                          className="mb-5 aspect-[4/3] w-full overflow-hidden"
                        >
                          {service.imageUrl ? (
                            <img
                              src={service.imageUrl}
                              alt={service.title}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                            />
                          ) : null}
                        </div>
                        <h3
                          style={{ fontFamily: headingFont }}
                          className="mb-2 text-2xl font-normal"
                        >
                          {service.title}
                        </h3>
                        <p
                          style={{ color: identity.colors.muted }}
                          className="mb-4 flex-1 text-sm leading-relaxed"
                        >
                          {service.description}
                        </p>
                        {service.portfolioCategory && (
                          <button
                            type="button"
                            onClick={() => handleServiceExplore(service.portfolioCategory)}
                            className="inline-flex items-center gap-1.5 self-start text-xs font-medium uppercase tracking-[0.15em] opacity-80 transition-opacity hover:opacity-100"
                          >
                            Ver trabajos
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              </section>
            );
          }

          if (section.type === 'portfolio') {
            const categories = ['Todos', ...portfolioCategories];
            return (
              <section key={section.id} id="portfolio" className={sectionPadding}>
                <div className="mx-auto max-w-7xl px-6 md:px-12">
                  <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
                    <div>
                      <h2
                        style={{ fontFamily: headingFont }}
                        className="mb-3 text-4xl font-normal tracking-tight md:text-5xl"
                      >
                        {section.title}
                      </h2>
                      {section.subtitle && (
                        <p style={{ color: identity.colors.muted }} className="text-base">
                          {section.subtitle}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filtrar portfolio">
                      {categories.map((cat) => {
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
                              borderRadius: buttonRadius,
                            }}
                            className="border px-4 py-2 text-xs font-medium tracking-wide transition-colors"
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
                    <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                      {filteredPortfolio.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedItem(item)}
                          className="group text-left"
                        >
                          <div
                            style={{ backgroundColor: identity.colors.surface }}
                            className="relative mb-4 aspect-[4/3] w-full overflow-hidden"
                          >
                            <img
                              src={item.thumbnailUrl || item.mediaUrl}
                              alt={item.title}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                            />
                            {item.mediaType === 'video' && (
                              <span className="absolute inset-0 flex items-center justify-center bg-black/25">
                                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/90 text-black">
                                  <Play className="h-5 w-5 fill-current" />
                                </span>
                              </span>
                            )}
                          </div>
                          <p
                            style={{ color: identity.colors.muted }}
                            className="mb-1 text-xs uppercase tracking-[0.15em]"
                          >
                            {item.category}
                          </p>
                          <h3
                            style={{ fontFamily: headingFont }}
                            className="mb-1 text-xl font-normal"
                          >
                            {item.title}
                          </h3>
                          <p
                            style={{ color: identity.colors.muted }}
                            className="line-clamp-2 text-sm"
                          >
                            {item.description}
                          </p>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            );
          }

          if (section.type === 'contact') {
            return (
              <section
                key={section.id}
                id="contacto"
                style={{ backgroundColor: identity.colors.surface }}
                className={sectionPadding}
              >
                <div className="mx-auto grid max-w-7xl gap-12 px-6 md:grid-cols-12 md:px-12">
                  <div className="md:col-span-5">
                    <h2
                      style={{ fontFamily: headingFont }}
                      className="mb-4 text-4xl font-normal tracking-tight md:text-5xl"
                    >
                      {section.title}
                    </h2>
                    {section.subtitle && (
                      <p style={{ color: identity.colors.muted }} className="mb-8 text-base leading-relaxed">
                        {section.subtitle}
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

                  <div className="md:col-span-7">
                    {contact.formEnabled && (
                      <form onSubmit={handleContactSubmit} className="space-y-5">
                        {/* Honeypot antispam field */}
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

                        <div className="grid gap-5 sm:grid-cols-2">
                          <div>
                            <label className="mb-1.5 block text-xs uppercase tracking-wider opacity-75">
                              Nombre *
                            </label>
                            <input
                              type="text"
                              required
                              value={formState.name}
                              onChange={(e) =>
                                setFormState({ ...formState, name: e.target.value })
                              }
                              style={{
                                backgroundColor: identity.colors.background,
                                borderColor: `${identity.colors.text}24`,
                              }}
                              className="w-full border px-4 py-3 text-sm outline-none focus:border-current"
                            />
                          </div>
                          <div>
                            <label className="mb-1.5 block text-xs uppercase tracking-wider opacity-75">
                              Email *
                            </label>
                            <input
                              type="email"
                              required
                              value={formState.email}
                              onChange={(e) =>
                                setFormState({ ...formState, email: e.target.value })
                              }
                              style={{
                                backgroundColor: identity.colors.background,
                                borderColor: `${identity.colors.text}24`,
                              }}
                              className="w-full border px-4 py-3 text-sm outline-none focus:border-current"
                            />
                          </div>
                        </div>

                        <div className="grid gap-5 sm:grid-cols-2">
                          <div>
                            <label className="mb-1.5 block text-xs uppercase tracking-wider opacity-75">
                              Teléfono (opcional)
                            </label>
                            <input
                              type="tel"
                              value={formState.phone}
                              onChange={(e) =>
                                setFormState({ ...formState, phone: e.target.value })
                              }
                              style={{
                                backgroundColor: identity.colors.background,
                                borderColor: `${identity.colors.text}24`,
                              }}
                              className="w-full border px-4 py-3 text-sm outline-none focus:border-current"
                            />
                          </div>
                          <div>
                            <label className="mb-1.5 block text-xs uppercase tracking-wider opacity-75">
                              Tipo de servicio
                            </label>
                            <select
                              value={formState.serviceType}
                              onChange={(e) =>
                                setFormState({ ...formState, serviceType: e.target.value })
                              }
                              style={{
                                backgroundColor: identity.colors.background,
                                borderColor: `${identity.colors.text}24`,
                              }}
                              className="w-full border px-4 py-3 text-sm outline-none focus:border-current"
                            >
                              {services.map((s) => (
                                <option key={s.id} value={s.title}>
                                  {s.title}
                                </option>
                              ))}
                              <option value="Otro">Otro</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="mb-1.5 block text-xs uppercase tracking-wider opacity-75">
                            Descripción del proyecto *
                          </label>
                          <textarea
                            required
                            rows={4}
                            value={formState.message}
                            onChange={(e) =>
                              setFormState({ ...formState, message: e.target.value })
                            }
                            style={{
                              backgroundColor: identity.colors.background,
                              borderColor: `${identity.colors.text}24`,
                            }}
                            className="w-full border px-4 py-3 text-sm outline-none focus:border-current"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={formStatus === 'submitting'}
                          style={{
                            backgroundColor: identity.colors.buttonBg,
                            color: identity.colors.buttonText,
                            borderRadius: buttonRadius,
                          }}
                          className="px-8 py-3.5 text-sm font-medium tracking-wide transition-opacity hover:opacity-90 disabled:opacity-50"
                        >
                          {formStatus === 'submitting' ? 'Enviando...' : 'Enviar solicitud'}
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
            );
          }

          return null;
        })}
      </main>

      {/* Footer */}
      <footer
        style={{ borderColor: `${identity.colors.text}18` }}
        className="border-t py-12 text-sm"
      >
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-6 md:flex-row md:items-center md:px-12">
          <div>
            <p style={{ fontFamily: headingFont }} className="text-xl font-medium">
              {identity.brandName}
            </p>
            <p style={{ color: identity.colors.muted }} className="mt-1 text-xs">
              {contact.location}
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-xs opacity-80">
            <a href="#inicio">Inicio</a>
            <a href="#servicios">Servicios</a>
            <a href="#portfolio">Portfolio</a>
            <a href="#contacto">Contacto</a>
          </div>
          <p style={{ color: identity.colors.muted }} className="text-xs">
            {contact.legalText}
          </p>
        </div>
      </footer>

      {/* Lightbox Modal */}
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
