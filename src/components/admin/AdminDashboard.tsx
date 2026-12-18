'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Palette,
  FileText,
  Briefcase,
  Image as ImageIcon,
  FolderOpen,
  Mail,
  Search,
  History,
  Monitor,
  Tablet,
  Smartphone,
  Eye,
  Upload,
  Trash2,
  Plus,
  LogOut,
  Check,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Menu,
  X,
} from 'lucide-react';
import type {
  ContactSubmission,
  MediaAsset,
  PortfolioItem,
  ServiceItem,
  SiteContentData,
  SiteRecord,
  SiteVersion,
} from '@/lib/types';

type TabKey =
  | 'inicio'
  | 'identidad'
  | 'paginas'
  | 'servicios'
  | 'portfolio'
  | 'multimedia'
  | 'contacto'
  | 'seo'
  | 'publicacion';

interface AdminDashboardProps {
  initialSite: SiteRecord;
  initialServices: ServiceItem[];
  initialPortfolio: PortfolioItem[];
  initialMedia: MediaAsset[];
  initialVersions: SiteVersion[];
  initialContacts: ContactSubmission[];
  user: { email: string; name: string };
  supabaseConnected?: boolean;
}

export function AdminDashboard({
  initialSite,
  initialServices,
  initialPortfolio,
  initialMedia,
  initialVersions,
  initialContacts,
  user,
  supabaseConnected = false,
}: AdminDashboardProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>('inicio');
  const [site, setSite] = useState<SiteRecord>(initialSite);
  const [draft, setDraft] = useState<SiteContentData>(initialSite.draftData);
  const [services, setServices] = useState<ServiceItem[]>(initialServices);
  const [portfolio, setPortfolio] = useState<PortfolioItem[]>(initialPortfolio);
  const [media, setMedia] = useState<MediaAsset[]>(initialMedia);
  const [versions, setVersions] = useState<SiteVersion[]>(initialVersions);
  const [contacts] = useState<ContactSubmission[]>(initialContacts);

  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'dirty'>('saved');
  const [publishing, setPublishing] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [showPreviewPane, setShowPreviewPane] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [newCategory, setNewCategory] = useState('');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const isFirstRender = useRef(true);

  // Autosave draft with debounce
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setSaveState('dirty');
    const timer = setTimeout(async () => {
      setSaveState('saving');
      try {
        const res = await fetch('/api/admin/site', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ siteId: site.id, draftData: draft }),
        });
        if (res.ok) {
          const data = await res.json();
          setSite(data.site);
          setSaveState('saved');
        }
      } catch {
        setSaveState('dirty');
      }
    }, 800);
    return () => clearTimeout(timer);
  }, [draft, site.id]);

  async function handlePublish() {
    setPublishing(true);
    setStatusMessage('');
    try {
      await fetch('/api/admin/site', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ siteId: site.id, draftData: draft }),
      });
      const res = await fetch('/api/admin/site', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ siteId: site.id, action: 'publish' }),
      });
      const data = await res.json();
      if (res.ok) {
        setSite(data.site);
        setVersions(data.versions);
        setStatusMessage('Cambios publicados correctamente.');
      } else {
        setStatusMessage(data.error || 'Error al publicar cambios.');
      }
    } finally {
      setPublishing(false);
    }
  }

  async function handleRestoreVersion(versionId: string) {
    const res = await fetch('/api/admin/site', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ siteId: site.id, action: 'restore', versionId }),
    });
    const data = await res.json();
    if (res.ok) {
      setSite(data.site);
      setDraft(data.site.draftData);
      setStatusMessage('Versión restaurada en el borrador.');
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/admin/media', { method: 'POST', body: formData });
    const data = await res.json();
    if (res.ok) {
      setMedia(data.media);
      setStatusMessage('Archivo subido correctamente.');
    }
  }

  async function handleDeleteMedia(id: string) {
    const res = await fetch(`/api/admin/media?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (res.ok) setMedia(data.media);
  }

  async function handleSaveService(svc: ServiceItem) {
    const res = await fetch('/api/admin/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...svc, siteId: site.id }),
    });
    const data = await res.json();
    if (res.ok) setServices(data.services);
  }

  async function handleDeleteService(id: string) {
    const res = await fetch(`/api/admin/services?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (res.ok) setServices(data.services);
  }

  async function handleSavePortfolio(item: PortfolioItem) {
    const res = await fetch('/api/admin/portfolio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...item, siteId: site.id }),
    });
    const data = await res.json();
    if (res.ok) setPortfolio(data.portfolio);
  }

  async function handleDeletePortfolio(id: string) {
    const res = await fetch(`/api/admin/portfolio?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const data = await res.json();
    if (res.ok) setPortfolio(data.portfolio);
  }

  function moveSection(index: number, direction: -1 | 1) {
    const sorted = [...draft.sections].sort((a, b) => a.order - b.order);
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= sorted.length) return;
    const temp = sorted[index];
    sorted[index] = sorted[targetIndex];
    sorted[targetIndex] = temp;
    const reordered = sorted.map((s, idx) => ({ ...s, order: idx + 1 }));
    setDraft({ ...draft, sections: reordered });
  }

  const navItems: { key: TabKey; label: string; icon: React.ReactNode }[] = [
    { key: 'inicio', label: 'Inicio', icon: <LayoutDashboard className="h-4 w-4" /> },
    { key: 'identidad', label: 'Identidad visual', icon: <Palette className="h-4 w-4" /> },
    { key: 'paginas', label: 'Editor de páginas', icon: <FileText className="h-4 w-4" /> },
    { key: 'servicios', label: 'Servicios', icon: <Briefcase className="h-4 w-4" /> },
    { key: 'portfolio', label: 'Portfolio', icon: <ImageIcon className="h-4 w-4" /> },
    { key: 'multimedia', label: 'Biblioteca multimedia', icon: <FolderOpen className="h-4 w-4" /> },
    { key: 'contacto', label: 'Contacto y redes', icon: <Mail className="h-4 w-4" /> },
    { key: 'seo', label: 'SEO', icon: <Search className="h-4 w-4" /> },
    { key: 'publicacion', label: 'Publicación y versiones', icon: <History className="h-4 w-4" /> },
  ];

  const previewWidth =
    previewDevice === 'mobile' ? '390px' : previewDevice === 'tablet' ? '768px' : '100%';

  return (
    <div className="flex min-h-screen flex-col bg-stone-50 text-stone-900 md:flex-row">
      {/* Sidebar */}
      <aside
        className={`${
          mobileNavOpen ? 'fixed inset-y-0 left-0 z-50 flex' : 'hidden'
        } w-64 flex-col border-r border-stone-200 bg-white md:static md:flex`}
      >
        <div className="flex items-center justify-between border-b border-stone-200 px-5 py-5">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-widest text-stone-400">Panel privado</p>
            <h1 className="mt-1 truncate text-lg font-semibold text-stone-900">
              {draft.identity.brandName}
            </h1>
            <p className="truncate text-xs text-stone-500">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="p-1.5 text-stone-500 md:hidden"
            aria-label="Cerrar menú"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setActiveTab(item.key);
                setMobileNavOpen(false);
              }}
              className={`flex w-full items-center gap-3 rounded px-3 py-2.5 text-left text-sm transition-colors ${
                activeTab === item.key
                  ? 'bg-stone-900 font-medium text-white'
                  : 'text-stone-600 hover:bg-stone-100'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="border-t border-stone-200 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded px-3 py-2 text-sm text-stone-600 hover:bg-stone-100"
          >
            <LogOut className="h-4 w-4" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      {/* Main workspace */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar */}
        <header className="sticky top-0 z-30 flex flex-col gap-2.5 border-b border-stone-200 bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between md:px-6 md:py-4">
          <div className="flex min-w-0 flex-wrap items-center gap-2.5 text-xs text-stone-500">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded border border-stone-200 p-2 text-stone-700 md:hidden"
              aria-label="Abrir menú del panel"
            >
              <Menu className="h-4 w-4" />
            </button>
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                saveState === 'saved'
                  ? 'bg-emerald-500'
                  : saveState === 'saving'
                  ? 'bg-amber-500'
                  : 'bg-stone-400'
              }`}
            />
            <span>
              {saveState === 'saved'
                ? 'Borrador guardado'
                : saveState === 'saving'
                ? 'Guardando...'
                : 'Cambios pendientes'}
            </span>
            <span
              className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                supabaseConnected
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-amber-50 text-amber-700'
              }`}
            >
              {supabaseConnected ? 'Supabase conectado' : 'Modo local (sin Supabase)'}
            </span>
            {statusMessage && (
              <span className="ml-2 rounded bg-emerald-50 px-2.5 py-1 text-emerald-700">
                {statusMessage}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPreviewPane(!showPreviewPane)}
              className="inline-flex items-center gap-2 rounded border border-stone-300 px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
            >
              <Eye className="h-3.5 w-3.5" />
              {showPreviewPane ? 'Ocultar vista previa' : 'Vista previa responsive'}
            </button>

            <a
              href={`/?site=${site.slug}&preview=1`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded border border-stone-300 px-3.5 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
            >
              Abrir borrador
            </a>

            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing}
              className="inline-flex items-center gap-2 rounded bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:opacity-90 disabled:opacity-50"
            >
              <Check className="h-3.5 w-3.5" />
              {publishing ? 'Publicando...' : 'Publicar cambios'}
            </button>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">
          {/* Editor Panel */}
          <main className="flex-1 overflow-y-auto p-6 md:p-8">
            {activeTab === 'inicio' && (
              <div className="max-w-3xl space-y-6">
                <h2 className="text-2xl font-semibold">Resumen de la web</h2>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded border border-stone-200 bg-white p-5">
                    <p className="text-xs uppercase tracking-wider text-stone-400">Estado</p>
                    <p className="mt-2 text-lg font-medium">
                      {site.isPublished ? 'Publicada' : 'Borrador'}
                    </p>
                  </div>
                  <div className="rounded border border-stone-200 bg-white p-5">
                    <p className="text-xs uppercase tracking-wider text-stone-400">Servicios</p>
                    <p className="mt-2 text-lg font-medium">{services.length}</p>
                  </div>
                  <div className="rounded border border-stone-200 bg-white p-5">
                    <p className="text-xs uppercase tracking-wider text-stone-400">
                      Proyectos en portfolio
                    </p>
                    <p className="mt-2 text-lg font-medium">{portfolio.length}</p>
                  </div>
                </div>

                <div className="rounded border border-stone-200 bg-white p-6">
                  <h3 className="mb-3 text-base font-medium">Solicitudes de contacto recientes</h3>
                  {contacts.length === 0 ? (
                    <p className="text-sm text-stone-500">No hay solicitudes todavía.</p>
                  ) : (
                    <div className="space-y-3">
                      {contacts.slice(0, 5).map((c) => (
                        <div key={c.id} className="border-b border-stone-100 pb-3 text-sm">
                          <p className="font-medium">
                            {c.name} ({c.email})
                          </p>
                          <p className="text-xs text-stone-500">{c.serviceType}</p>
                          <p className="mt-1 text-stone-700">{c.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'identidad' && (
              <div className="max-w-2xl space-y-6">
                <h2 className="text-2xl font-semibold">Identidad visual</h2>

                <div className="rounded border border-stone-200 bg-white p-6">
                  <label className="mb-3 block text-xs font-medium uppercase text-stone-500">
                    Tema visual base
                  </label>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {(
                      [
                        {
                          id: 'editorial-warm',
                          name: 'Editorial Cálido',
                          desc: 'Beige, blanco roto y serif elegante',
                          colors: {
                            background: '#F8F6F2',
                            surface: '#EFECE6',
                            text: '#1A1918',
                            muted: '#6E655F',
                            accent: '#8C7A6B',
                            buttonBg: '#1A1918',
                            buttonText: '#F8F6F2',
                          },
                          headingFont: 'cormorant' as const,
                          bodyFont: 'jakarta' as const,
                          buttonStyle: 'sharp' as const,
                        },
                        {
                          id: 'minimal-dark',
                          name: 'Cinematográfico Oscuro',
                          desc: 'Negro carbón, contraste alto y moderno',
                          colors: {
                            background: '#111214',
                            surface: '#1A1C20',
                            text: '#F3F4F6',
                            muted: '#9CA3AF',
                            accent: '#D1D5DB',
                            buttonBg: '#F3F4F6',
                            buttonText: '#111214',
                          },
                          headingFont: 'space-grotesk' as const,
                          bodyFont: 'inter' as const,
                          buttonStyle: 'rounded' as const,
                        },
                        {
                          id: 'clean-studio',
                          name: 'Estudio Galería',
                          desc: 'Blanco puro, gris piedra y azul pizarra',
                          colors: {
                            background: '#FFFFFF',
                            surface: '#F4F4F5',
                            text: '#0F172A',
                            muted: '#64748B',
                            accent: '#334155',
                            buttonBg: '#0F172A',
                            buttonText: '#FFFFFF',
                          },
                          headingFont: 'playfair' as const,
                          bodyFont: 'dm-sans' as const,
                          buttonStyle: 'pill' as const,
                        },
                      ] as const
                    ).map((preset) => {
                      const isSelected = draft.identity.preset === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              identity: {
                                ...draft.identity,
                                preset: preset.id,
                                colors: { ...preset.colors },
                                typography: {
                                  ...draft.identity.typography,
                                  headingFont: preset.headingFont,
                                  bodyFont: preset.bodyFont,
                                },
                                buttonStyle: preset.buttonStyle,
                              },
                            })
                          }
                          className={`rounded border p-3 text-left transition-all ${
                            isSelected
                              ? 'border-stone-900 ring-2 ring-stone-900/20'
                              : 'border-stone-200 hover:border-stone-400'
                          }`}
                        >
                          <div className="mb-2 flex gap-1.5">
                            <span
                              style={{ backgroundColor: preset.colors.background }}
                              className="h-4 w-4 rounded-full border border-stone-300"
                            />
                            <span
                              style={{ backgroundColor: preset.colors.surface }}
                              className="h-4 w-4 rounded-full border border-stone-300"
                            />
                            <span
                              style={{ backgroundColor: preset.colors.buttonBg }}
                              className="h-4 w-4 rounded-full border border-stone-300"
                            />
                          </div>
                          <p className="text-xs font-semibold text-stone-900">{preset.name}</p>
                          <p className="mt-0.5 text-[11px] text-stone-500">{preset.desc}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4 rounded border border-stone-200 bg-white p-6">
                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase text-stone-500">
                      Nombre de marca
                    </label>
                    <input
                      type="text"
                      value={draft.identity.brandName}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          identity: { ...draft.identity, brandName: e.target.value },
                        })
                      }
                      className="w-full border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase text-stone-500">
                      Profesión o subtítulo
                    </label>
                    <input
                      type="text"
                      value={draft.identity.profession}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          identity: { ...draft.identity, profession: e.target.value },
                        })
                      }
                      className="w-full border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium uppercase text-stone-500">
                      Logotipo (URL o subir imagen)
                    </label>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        placeholder="https://... o selecciona de la biblioteca"
                        value={draft.identity.logoUrl}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            identity: { ...draft.identity, logoUrl: e.target.value },
                          })
                        }
                        className="flex-1 border border-stone-300 px-3 py-2 text-sm"
                      />
                      <label className="cursor-pointer rounded bg-stone-900 px-3 py-2 text-xs font-medium text-white">
                        Subir logo
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            const fd = new FormData();
                            fd.append('file', file);
                            const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
                            const data = await res.json();
                            if (res.ok && data.asset) {
                              setMedia(data.media);
                              setDraft({
                                ...draft,
                                identity: { ...draft.identity, logoUrl: data.asset.url },
                              });
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    {(
                      [
                        ['background', 'Fondo principal'],
                        ['surface', 'Fondo secundario'],
                        ['text', 'Color de texto'],
                        ['buttonBg', 'Color de botones'],
                      ] as const
                    ).map(([key, label]) => (
                      <div key={key}>
                        <label className="mb-1 block text-xs font-medium uppercase text-stone-500">
                          {label}
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="color"
                            value={draft.identity.colors[key]}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                identity: {
                                  ...draft.identity,
                                  colors: { ...draft.identity.colors, [key]: e.target.value },
                                },
                              })
                            }
                            className="h-9 w-12 cursor-pointer border border-stone-300"
                          />
                          <input
                            type="text"
                            value={draft.identity.colors[key]}
                            onChange={(e) =>
                              setDraft({
                                ...draft,
                                identity: {
                                  ...draft.identity,
                                  colors: { ...draft.identity.colors, [key]: e.target.value },
                                },
                              })
                            }
                            className="flex-1 border border-stone-300 px-3 py-1.5 text-sm uppercase"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium uppercase text-stone-500">
                        Tipografía de titulares
                      </label>
                      <select
                        value={draft.identity.typography.headingFont}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            identity: {
                              ...draft.identity,
                              typography: {
                                ...draft.identity.typography,
                                headingFont: e.target.value as SiteContentData['identity']['typography']['headingFont'],
                              },
                            },
                          })
                        }
                        className="w-full border border-stone-300 px-3 py-2 text-sm"
                      >
                        <option value="cormorant">Cormorant Garamond (Editorial)</option>
                        <option value="playfair">Playfair Display (Clásica)</option>
                        <option value="space-grotesk">Space Grotesk (Moderna)</option>
                        <option value="inter">Inter (Minimalista)</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium uppercase text-stone-500">
                        Estilo de botones
                      </label>
                      <select
                        value={draft.identity.buttonStyle}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            identity: {
                              ...draft.identity,
                              buttonStyle: e.target.value as SiteContentData['identity']['buttonStyle'],
                            },
                          })
                        }
                        className="w-full border border-stone-300 px-3 py-2 text-sm"
                      >
                        <option value="sharp">Recto (Editorial)</option>
                        <option value="rounded">Suave</option>
                        <option value="pill">Redondeado</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'paginas' && (
              <div className="max-w-3xl space-y-6">
                <h2 className="text-2xl font-semibold">Editor de páginas y secciones</h2>
                {[...draft.sections]
                  .sort((a, b) => a.order - b.order)
                  .map((section, idx) => (
                    <div
                      key={section.id}
                      className="space-y-4 rounded border border-stone-200 bg-white p-6"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="checkbox"
                            checked={section.enabled}
                            onChange={(e) => {
                              const updated = draft.sections.map((s) =>
                                s.id === section.id ? { ...s, enabled: e.target.checked } : s
                              );
                              setDraft({ ...draft, sections: updated });
                            }}
                          />
                          <span className="font-medium capitalize">{section.type}</span>
                        </div>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            onClick={() => moveSection(idx, -1)}
                            className="rounded border border-stone-200 p-1.5 hover:bg-stone-100"
                            aria-label="Subir sección"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSection(idx, 1)}
                            className="rounded border border-stone-200 p-1.5 hover:bg-stone-100"
                            aria-label="Bajar sección"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs uppercase text-stone-500">
                          Titular
                        </label>
                        <input
                          type="text"
                          value={section.title}
                          onChange={(e) => {
                            const updated = draft.sections.map((s) =>
                              s.id === section.id ? { ...s, title: e.target.value } : s
                            );
                            setDraft({ ...draft, sections: updated });
                          }}
                          className="w-full border border-stone-300 px-3 py-2 text-sm"
                        />
                      </div>

                      {section.description !== undefined && (
                        <div>
                          <label className="mb-1 block text-xs uppercase text-stone-500">
                            Descripción
                          </label>
                          <textarea
                            rows={2}
                            value={section.description}
                            onChange={(e) => {
                              const updated = draft.sections.map((s) =>
                                s.id === section.id ? { ...s, description: e.target.value } : s
                              );
                              setDraft({ ...draft, sections: updated });
                            }}
                            className="w-full border border-stone-300 px-3 py-2 text-sm"
                          />
                        </div>
                      )}

                      {section.type === 'hero' && (
                        <div>
                          <label className="mb-1 block text-xs uppercase text-stone-500">
                            Fotografía principal (Hero)
                          </label>
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              placeholder="URL de imagen o sube una foto"
                              value={section.imageUrl || ''}
                              onChange={(e) => {
                                const updated = draft.sections.map((s) =>
                                  s.id === section.id ? { ...s, imageUrl: e.target.value } : s
                                );
                                setDraft({ ...draft, sections: updated });
                              }}
                              className="flex-1 border border-stone-300 px-3 py-2 text-sm"
                            />
                            <label className="cursor-pointer rounded bg-stone-900 px-3 py-2 text-xs font-medium text-white">
                              Subir foto
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={async (e) => {
                                  const file = e.target.files?.[0];
                                  if (!file) return;
                                  const fd = new FormData();
                                  fd.append('file', file);
                                  const res = await fetch('/api/admin/media', {
                                    method: 'POST',
                                    body: fd,
                                  });
                                  const data = await res.json();
                                  if (res.ok && data.asset) {
                                    setMedia(data.media);
                                    const updated = draft.sections.map((s) =>
                                      s.id === section.id ? { ...s, imageUrl: data.asset.url } : s
                                    );
                                    setDraft({ ...draft, sections: updated });
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            )}

            {activeTab === 'servicios' && (
              <div className="max-w-3xl space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-semibold">Servicios</h2>
                  <button
                    type="button"
                    onClick={() =>
                      handleSaveService({
                        id: `svc-${Date.now()}`,
                        siteId: site.id,
                        title: 'Nuevo servicio',
                        description: 'Descripción del servicio.',
                        imageUrl: '',
                        portfolioCategory: draft.portfolioCategories[0] || '',
                        sortOrder: services.length + 1,
                        isActive: true,
                      })
                    }
                    className="inline-flex items-center gap-2 rounded bg-stone-900 px-4 py-2 text-xs font-medium text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Añadir servicio
                  </button>
                </div>

                {services.map((svc) => (
                  <div
                    key={svc.id}
                    className="space-y-3 rounded border border-stone-200 bg-white p-5"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <input
                        type="text"
                        value={svc.title}
                        onChange={(e) =>
                          setServices(
                            services.map((s) =>
                              s.id === svc.id ? { ...s, title: e.target.value } : s
                            )
                          )
                        }
                        className="flex-1 border border-stone-300 px-3 py-1.5 text-sm font-medium"
                      />
                      <select
                        value={svc.mediaType || 'image'}
                        onChange={(e) =>
                          setServices(
                            services.map((s) =>
                              s.id === svc.id
                                ? { ...s, mediaType: e.target.value as 'image' | 'video' }
                                : s
                            )
                          )
                        }
                        className="border border-stone-300 px-2.5 py-1.5 text-xs"
                      >
                        <option value="image">Imagen</option>
                        <option value="video">Vídeo de YouTube</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleSaveService(svc)}
                        className="rounded bg-stone-900 px-3 py-1.5 text-xs text-white"
                      >
                        Guardar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteService(svc.id)}
                        className="rounded border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                        aria-label="Eliminar servicio"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {(svc.mediaType || 'image') === 'video' ? (
                      <input
                        type="url"
                        placeholder="URL de YouTube (ej. https://www.youtube.com/watch?v=...)"
                        value={svc.imageUrl}
                        onChange={(e) =>
                          setServices(
                            services.map((s) =>
                              s.id === svc.id ? { ...s, imageUrl: e.target.value } : s
                            )
                          )
                        }
                        className="w-full border border-stone-300 px-3 py-1.5 text-sm"
                      />
                    ) : (
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          placeholder="URL de imagen del servicio"
                          value={svc.imageUrl}
                          onChange={(e) =>
                            setServices(
                              services.map((s) =>
                                s.id === svc.id ? { ...s, imageUrl: e.target.value } : s
                              )
                            )
                          }
                          className="flex-1 border border-stone-300 px-3 py-1.5 text-sm"
                        />
                        <label className="cursor-pointer rounded bg-stone-900 px-3 py-1.5 text-xs text-white">
                          Subir foto
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const fd = new FormData();
                              fd.append('file', file);
                              const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
                              const data = await res.json();
                              if (res.ok && data.asset) {
                                setMedia(data.media);
                                setServices(
                                  services.map((s) =>
                                    s.id === svc.id ? { ...s, imageUrl: data.asset.url } : s
                                  )
                                );
                              }
                            }}
                          />
                        </label>
                      </div>
                    )}
                    <textarea
                      rows={2}
                      value={svc.description}
                      onChange={(e) =>
                        setServices(
                          services.map((s) =>
                            s.id === svc.id ? { ...s, description: e.target.value } : s
                          )
                        )
                      }
                      className="w-full border border-stone-300 px-3 py-1.5 text-sm"
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'portfolio' && (
              <div className="max-w-3xl space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-semibold">Portfolio</h2>
                  <button
                    type="button"
                    onClick={() =>
                      handleSavePortfolio({
                        id: `pf-${Date.now()}`,
                        siteId: site.id,
                        title: 'Nuevo proyecto',
                        description: 'Descripción del proyecto.',
                        category: draft.portfolioCategories[0] || 'General',
                        mediaType: 'image',
                        mediaUrl: media[0]?.url || '',
                        thumbnailUrl: media[0]?.url || '',
                        sortOrder: portfolio.length + 1,
                        status: 'draft',
                        createdAt: new Date().toISOString(),
                      })
                    }
                    className="inline-flex items-center gap-2 rounded bg-stone-900 px-4 py-2 text-xs font-medium text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Añadir proyecto
                  </button>
                </div>

                {/* Category Manager */}
                <div className="rounded border border-stone-200 bg-white p-5">
                  <p className="mb-3 text-xs font-medium uppercase text-stone-500">
                    Categorías del portfolio
                  </p>
                  <div className="mb-3 flex flex-wrap gap-2">
                    {draft.portfolioCategories.map((cat) => (
                      <span
                        key={cat}
                        className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-800"
                      >
                        {cat}
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              portfolioCategories: draft.portfolioCategories.filter(
                                (c) => c !== cat
                              ),
                            })
                          }
                          className="text-stone-400 hover:text-red-600"
                          aria-label={`Eliminar categoría ${cat}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Nueva categoría (ej. Bodas)"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="flex-1 border border-stone-300 px-3 py-1.5 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const clean = newCategory.trim();
                        if (!clean || draft.portfolioCategories.includes(clean)) return;
                        setDraft({
                          ...draft,
                          portfolioCategories: [...draft.portfolioCategories, clean],
                        });
                        setNewCategory('');
                      }}
                      className="rounded bg-stone-900 px-4 py-1.5 text-xs font-medium text-white"
                    >
                      Añadir categoría
                    </button>
                  </div>
                </div>

                {portfolio.map((item) => (
                  <div
                    key={item.id}
                    className="space-y-3 rounded border border-stone-200 bg-white p-5"
                  >
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          setPortfolio(
                            portfolio.map((p) =>
                              p.id === item.id ? { ...p, title: e.target.value } : p
                            )
                          )
                        }
                        className="flex-1 border border-stone-300 px-3 py-1.5 text-sm font-medium"
                      />
                      <select
                        value={item.category}
                        onChange={(e) =>
                          setPortfolio(
                            portfolio.map((p) =>
                              p.id === item.id ? { ...p, category: e.target.value } : p
                            )
                          )
                        }
                        className="border border-stone-300 px-2.5 py-1.5 text-xs"
                      >
                        {draft.portfolioCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                      <select
                        value={item.mediaType}
                        onChange={(e) =>
                          setPortfolio(
                            portfolio.map((p) =>
                              p.id === item.id
                                ? { ...p, mediaType: e.target.value as 'image' | 'video' }
                                : p
                            )
                          )
                        }
                        className="border border-stone-300 px-2.5 py-1.5 text-xs"
                      >
                        <option value="image">Imagen</option>
                        <option value="video">Vídeo de YouTube</option>
                      </select>
                      <select
                        value={item.status}
                        onChange={(e) =>
                          setPortfolio(
                            portfolio.map((p) =>
                              p.id === item.id
                                ? { ...p, status: e.target.value as 'published' | 'draft' }
                                : p
                            )
                          )
                        }
                        className="border border-stone-300 px-2.5 py-1.5 text-xs"
                      >
                        <option value="published">Publicado</option>
                        <option value="draft">Borrador</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleSavePortfolio(item)}
                        className="rounded bg-stone-900 px-3 py-1.5 text-xs text-white"
                      >
                        Guardar
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeletePortfolio(item.id)}
                        className="rounded border border-red-200 p-1.5 text-red-600 hover:bg-red-50"
                        aria-label="Eliminar proyecto"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    {item.mediaType === 'image' && (
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          placeholder="URL de imagen del proyecto"
                          value={item.mediaUrl}
                          onChange={(e) =>
                            setPortfolio(
                              portfolio.map((p) =>
                                p.id === item.id
                                  ? { ...p, mediaUrl: e.target.value, thumbnailUrl: e.target.value }
                                  : p
                              )
                            )
                          }
                          className="flex-1 border border-stone-300 px-3 py-1.5 text-sm"
                        />
                        <label className="cursor-pointer rounded bg-stone-900 px-3 py-1.5 text-xs text-white">
                          Subir foto
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const fd = new FormData();
                              fd.append('file', file);
                              const res = await fetch('/api/admin/media', { method: 'POST', body: fd });
                              const data = await res.json();
                              if (res.ok && data.asset) {
                                setMedia(data.media);
                                setPortfolio(
                                  portfolio.map((p) =>
                                    p.id === item.id
                                      ? { ...p, mediaUrl: data.asset.url, thumbnailUrl: data.asset.url }
                                      : p
                                  )
                                );
                              }
                            }}
                          />
                        </label>
                      </div>
                    )}
                    {item.mediaType === 'video' && (
                      <input
                        type="url"
                        placeholder="URL de YouTube (ej. https://www.youtube.com/watch?v=...)"
                        value={item.mediaUrl}
                        onChange={(e) =>
                          setPortfolio(
                            portfolio.map((p) =>
                              p.id === item.id ? { ...p, mediaUrl: e.target.value } : p
                            )
                          )
                        }
                        className="w-full border border-stone-300 px-3 py-1.5 text-sm"
                      />
                    )}
                    <textarea
                      rows={2}
                      value={item.description}
                      onChange={(e) =>
                        setPortfolio(
                          portfolio.map((p) =>
                            p.id === item.id ? { ...p, description: e.target.value } : p
                          )
                        )
                      }
                      className="w-full border border-stone-300 px-3 py-1.5 text-sm"
                    />
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'multimedia' && (
              <div className="max-w-4xl space-y-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-semibold">Biblioteca multimedia</h2>
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded bg-stone-900 px-4 py-2 text-xs font-medium text-white">
                    <Upload className="h-3.5 w-3.5" />
                    Subir archivo
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                {media.length === 0 ? (
                  <p className="text-sm text-stone-500">
                    No has subido archivos multimedia todavía.
                  </p>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-3">
                    {media.map((asset) => (
                      <div
                        key={asset.id}
                        className="overflow-hidden rounded border border-stone-200 bg-white p-3"
                      >
                        <div className="mb-2 aspect-video bg-stone-100">
                          {asset.mimeType.startsWith('video/') ? (
                            <video src={asset.url} className="h-full w-full object-cover" />
                          ) : (
                            <img
                              src={asset.url}
                              alt={asset.filename}
                              className="h-full w-full object-cover"
                            />
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-xs text-stone-600">
                            {asset.filename}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteMedia(asset.id)}
                            className="text-red-600 hover:opacity-75"
                            aria-label="Eliminar archivo"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'contacto' && (
              <div className="max-w-2xl space-y-4">
                <h2 className="text-2xl font-semibold">Contacto y redes</h2>
                <div className="space-y-4 rounded border border-stone-200 bg-white p-6">
                  <div>
                    <label className="mb-1 block text-xs uppercase text-stone-500">Email</label>
                    <input
                      type="email"
                      value={draft.contact.email}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          contact: { ...draft.contact, email: e.target.value },
                        })
                      }
                      className="w-full border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs uppercase text-stone-500">
                      Ubicación
                    </label>
                    <input
                      type="text"
                      value={draft.contact.location}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          contact: { ...draft.contact, location: e.target.value },
                        })
                      }
                      className="w-full border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs uppercase text-stone-500">
                      Instagram URL
                    </label>
                    <input
                      type="url"
                      value={draft.contact.instagram}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          contact: { ...draft.contact, instagram: e.target.value },
                        })
                      }
                      className="w-full border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'seo' && (
              <div className="max-w-2xl space-y-4">
                <h2 className="text-2xl font-semibold">SEO y buscadores</h2>
                <div className="space-y-4 rounded border border-stone-200 bg-white p-6">
                  <div>
                    <label className="mb-1 block text-xs uppercase text-stone-500">
                      Título SEO
                    </label>
                    <input
                      type="text"
                      value={draft.seo.title}
                      onChange={(e) =>
                        setDraft({ ...draft, seo: { ...draft.seo, title: e.target.value } })
                      }
                      className="w-full border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs uppercase text-stone-500">
                      Descripción SEO
                    </label>
                    <textarea
                      rows={3}
                      value={draft.seo.description}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          seo: { ...draft.seo, description: e.target.value },
                        })
                      }
                      className="w-full border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={draft.seo.indexable}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          seo: { ...draft.seo, indexable: e.target.checked },
                        })
                      }
                    />
                    Permitir indexación en buscadores (Google)
                  </label>
                </div>
              </div>
            )}

            {activeTab === 'publicacion' && (
              <div className="max-w-2xl space-y-6">
                <h2 className="text-2xl font-semibold">Historial de versiones</h2>
                {versions.length === 0 ? (
                  <p className="text-sm text-stone-500">
                    Aún no hay versiones publicadas. Pulsa &quot;Publicar cambios&quot; para
                    crear la primera versión.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {versions.map((v) => (
                      <div
                        key={v.id}
                        className="flex items-center justify-between rounded border border-stone-200 bg-white p-4"
                      >
                        <div>
                          <p className="text-sm font-medium">{v.label}</p>
                          <p className="text-xs text-stone-500">
                            {new Date(v.createdAt).toLocaleString('es-ES')} — {v.createdBy}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRestoreVersion(v.id)}
                          className="inline-flex items-center gap-1.5 rounded border border-stone-300 px-3 py-1.5 text-xs font-medium hover:bg-stone-50"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Restaurar
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </main>

          {/* Responsive Live Preview Pane */}
          {showPreviewPane && (
            <aside className="flex w-[45%] flex-col border-l border-stone-200 bg-stone-200 p-4">
              <div className="mb-3 flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  className={`rounded p-2 ${
                    previewDevice === 'desktop' ? 'bg-stone-900 text-white' : 'bg-white'
                  }`}
                  aria-label="Vista escritorio"
                >
                  <Monitor className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('tablet')}
                  className={`rounded p-2 ${
                    previewDevice === 'tablet' ? 'bg-stone-900 text-white' : 'bg-white'
                  }`}
                  aria-label="Vista tablet"
                >
                  <Tablet className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  className={`rounded p-2 ${
                    previewDevice === 'mobile' ? 'bg-stone-900 text-white' : 'bg-white'
                  }`}
                  aria-label="Vista móvil"
                >
                  <Smartphone className="h-4 w-4" />
                </button>
              </div>
              <div className="flex flex-1 justify-center overflow-auto">
                <iframe
                  title="Vista previa"
                  src={`/?site=${site.slug}&preview=1`}
                  style={{ width: previewWidth }}
                  className="h-full border border-stone-300 bg-white shadow-sm transition-all"
                />
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}
