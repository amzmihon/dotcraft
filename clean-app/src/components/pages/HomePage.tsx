import { useMemo, useRef, useState } from 'react';
import { ArrowRight, ClipboardPaste, Search, ShieldCheck, Star, Upload } from 'lucide-react';
import { useT } from '../../i18n';
import { toggleFavorite, useFavorites } from '../../state/favorites-recents';
import {
  CATEGORY_METAS,
  getAllTools,
  getFeaturedTools,
  getToolsByCategory
} from '../../tools/registry';
import { CategoryIcon } from '../layout/Icons';

export interface HomePageProps {
  onNavigate: (canonicalPath: string) => void;
  onFilePicked: (file: File, source: 'drop' | 'pick' | 'paste') => void;
  onTriggerPaste: () => void;
}

export function HomePage({
  onNavigate,
  onFilePicked,
  onTriggerPaste
}: HomePageProps) {
  const { t, toolMeta } = useT();
  const favorites = useFavorites();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [heroQuery, setHeroQuery] = useState('');

  const featuredTools = getFeaturedTools(8);

  const quickSearchResults = useMemo(() => {
    const q = heroQuery.trim().toLowerCase();
    if (!q) return [];
    return getAllTools()
      .filter((tool) => {
        const meta = toolMeta(tool.slug);
        return (
          meta.name.toLowerCase().includes(q) ||
          tool.slug.toLowerCase().includes(q) ||
          tool.keywords.some((k) => k.toLowerCase().includes(q))
        );
      })
      .slice(0, 8);
  }, [heroQuery, toolMeta]);

  const QUICK_LAUNCH_SLUGS = [
    'merge-pdf',
    'image-compressor',
    'json-formatter',
    'qr-code-generator',
    'latex-editor',
    'aes-encrypt'
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (quickSearchResults[0]) {
      onNavigate(`/tools/${quickSearchResults[0].slug}/`);
      setHeroQuery('');
    }
  };

  return (
    <div
      data-drag-over={dragOver ? 'true' : 'false'}
      onDragOver={(e) => {
        e.preventDefault();
        setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        const dropped = e.dataTransfer.files?.[0];
        if (dropped) onFilePicked(dropped, 'drop');
      }}
      className="px-4 sm:px-8 py-8 sm:py-12 max-w-6xl mx-auto space-y-12"
    >
      <input
        ref={fileInputRef}
        type="file"
        aria-label={t('home.chooseFile')}
        className="sr-only"
        onChange={(e) => {
          const picked = e.target.files?.[0];
          if (picked) onFilePicked(picked, 'pick');
          e.target.value = '';
        }}
      />

      {/* Centered, Intuitive Hero with Big Title & Search Button */}
      <section className="max-w-3xl mx-auto text-center space-y-6">
        <div className="inline-flex items-center gap-2 jk-pill jk-pill-mint">
          <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{t('home.usersBadge')} · 100% Client-Side</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black uppercase tracking-tight leading-[1.02]">
          <span>{t('home.headlinePart1')} </span>
          <span className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>{t('home.headlinePart2')}</span>
            <span className="jk-browser-highlight">{t('home.headlineHighlight')}</span>
          </span>
        </h1>

        <p className="text-base sm:text-lg leading-relaxed max-w-2xl mx-auto text-[var(--ink-muted)]">
          {t('home.subcopyPrefix')}{' '}
          <strong className="text-[var(--ink)] font-bold">{t('home.subcopyBold')}</strong>{' '}
          {t('home.subcopySuffix')}
        </p>

        {/* Big Search Bar + Search Button */}
        <form onSubmit={handleSearchSubmit} className="relative max-w-2xl mx-auto text-start">
          <div className="flex items-stretch gap-2">
            <div className="relative flex-1">
              <Search
                className="w-5 h-5 absolute top-1/2 -translate-y-1/2 start-4 text-[var(--ink-muted)] pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') setHeroQuery('');
                }}
                placeholder={t('nav.searchPlaceholder')}
                aria-label={t('nav.searchPlaceholder')}
                className="jk-input ps-11 pe-4 py-3.5 text-base font-semibold"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 sm:px-6 py-3.5 text-sm sm:text-base font-extrabold jk-tactile-sm cursor-pointer shrink-0"
              style={{
                backgroundColor: 'var(--accent-yellow)',
                color: '#111111',
                border: '2px solid #111111',
                borderRadius: 'var(--radius-sm)'
              }}
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Search</span>
            </button>
          </div>

          {quickSearchResults.length > 0 && (
            <div
              className="absolute z-20 mt-1.5 w-full bg-[var(--surface)] jk-surface overflow-hidden text-start"
              role="listbox"
            >
              {quickSearchResults.map((tool) => {
                const cat = CATEGORY_METAS.find((c) => c.id === tool.category) ?? CATEGORY_METAS[0];
                const meta = toolMeta(tool.slug);
                return (
                  <button
                    key={tool.slug}
                    type="button"
                    role="option"
                    onClick={() => {
                      onNavigate(`/tools/${tool.slug}/`);
                      setHeroQuery('');
                    }}
                    className="w-full px-4 py-2.5 text-start flex items-center justify-between gap-2 hover:bg-[var(--bg-subtle)] cursor-pointer border-b border-[var(--bg-subtle)] last:border-b-0"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold truncate">{meta.name}</div>
                      <div className="text-xs text-[var(--ink-muted)] truncate">{meta.shortDesc}</div>
                    </div>
                    <span
                      className="text-[10px] font-mono-jk font-bold px-1.5 py-0.5 shrink-0 border border-[#111111] rounded"
                      style={{ backgroundColor: cat.accentVar, color: '#111111' }}
                    >
                      {t(`categories.${tool.category}.name`)}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </form>

        {/* Quick Launch Chips + Compact Drop/Paste Actions */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {QUICK_LAUNCH_SLUGS.map((slug) => {
            const meta = toolMeta(slug);
            return (
              <button
                key={slug}
                type="button"
                onClick={() => onNavigate(`/tools/${slug}/`)}
                className="px-3 py-1.5 text-xs font-bold bg-[var(--surface)] jk-tactile-sm cursor-pointer hover:bg-[var(--accent-yellow)] hover:text-[#111111]"
                style={{ borderRadius: 'var(--radius-sm)' }}
              >
                {meta.name}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-extrabold bg-[#111111] text-white jk-tactile-sm cursor-pointer"
            style={{ borderRadius: 'var(--radius-sm)' }}
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('home.chooseFile')}</span>
          </button>
          <button
            type="button"
            onClick={onTriggerPaste}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[var(--surface)] jk-tactile-sm cursor-pointer"
            style={{ borderRadius: 'var(--radius-sm)' }}
          >
            <ClipboardPaste className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t('home.pasteAction')}</span>
          </button>
        </div>
      </section>

      {/* Popular Tools Grid */}
      {featuredTools.length > 0 && (
        <section aria-labelledby="featured-tools-heading" className="space-y-4">
          <h2 id="featured-tools-heading" className="text-xl font-black uppercase tracking-tight">
            {t('home.popularHeading')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {featuredTools.map((tool) => {
              const cat = CATEGORY_METAS.find((c) => c.id === tool.category) ?? CATEGORY_METAS[0];
              const meta = toolMeta(tool.slug);
              const starred = favorites.includes(tool.slug);
              return (
                <div
                  key={tool.slug}
                  className="p-4 bg-[var(--surface)] jk-tactile flex flex-col justify-between gap-3"
                  style={{ borderRadius: 'var(--radius-md)' }}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="w-8 h-8 inline-flex items-center justify-center"
                        style={{
                          backgroundColor: cat.accentVar,
                          color: '#111111',
                          border: '1.5px solid #111111',
                          borderRadius: '6px'
                        }}
                      >
                        <CategoryIcon category={tool.category} className="w-4 h-4" />
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(tool.slug)}
                        aria-label={starred ? t('toolShell.favoriteRemove') : t('toolShell.favoriteAdd')}
                        className="p-1 cursor-pointer"
                      >
                        <Star
                          className="w-4 h-4"
                          fill={starred ? 'var(--accent-yellow)' : 'none'}
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate(`/tools/${tool.slug}/`)}
                      className="block text-start font-extrabold text-sm hover:underline cursor-pointer"
                    >
                      {meta.name}
                    </button>
                    <p className="text-xs text-[var(--ink-muted)] line-clamp-2">
                      {meta.shortDesc}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 12 Categories Overview Grid */}
      <section aria-labelledby="categories-overview-heading" className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 id="categories-overview-heading" className="text-xl font-black uppercase tracking-tight">
              {t('home.categoriesHeading')}
            </h2>
            <p className="text-sm text-[var(--ink-muted)]">{t('home.categoriesSub')}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATEGORY_METAS.map((cat) => {
            const count = getToolsByCategory(cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate(`/${cat.id}/`)}
                className="p-5 text-start bg-[var(--surface)] jk-tactile cursor-pointer flex flex-col justify-between gap-3 group"
                style={{ borderRadius: 'var(--radius-md)' }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="w-10 h-10 shrink-0 inline-flex items-center justify-center"
                      style={{
                        backgroundColor: cat.accentVar,
                        color: '#111111',
                        border: '2px solid #111111',
                        borderRadius: 'var(--radius-sm)'
                      }}
                    >
                      <CategoryIcon category={cat.id} className="w-5 h-5" />
                    </span>
                    <h3 className="text-base font-extrabold uppercase tracking-tight group-hover:underline">
                      {t(`categories.${cat.id}.name`)}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 font-mono-jk text-xs font-bold px-2 py-0.5 bg-[var(--bg-subtle)] rounded border border-[var(--ink)]">
                    <span>{count}</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </span>
                </div>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  {t(`categories.${cat.id}.description`)}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
