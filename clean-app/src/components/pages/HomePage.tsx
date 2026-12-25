import { useMemo, useRef, useState } from 'react';
import { ArrowRight, ClipboardPaste, Mail, Plus, Search, ShieldCheck, Sparkles, Star, Users } from 'lucide-react';
import { useT } from '../../i18n';
import { toggleFavorite, useFavorites } from '../../state/favorites-recents';
import {
  CATEGORY_METAS,
  getAllTools,
  getFeaturedTools,
  getToolsByCategory
} from '../../tools/registry';
import { CategoryIcon, GitHubLogoIcon } from '../layout/Icons';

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

  const featuredTools = getFeaturedTools(8);
  const [heroQuery, setHeroQuery] = useState('');

  const quickSearchResults = useMemo(() => {
    const q = heroQuery.trim().toLowerCase();
    if (!q) return [];
    return getAllTools().filter((tool) => {
      const meta = toolMeta(tool.slug);
      return (
        meta.name.toLowerCase().includes(q) ||
        tool.slug.toLowerCase().includes(q) ||
        tool.keywords.some((k) => k.toLowerCase().includes(q))
      );
    }).slice(0, 6);
  }, [heroQuery, toolMeta]);

  const QUICK_LAUNCH_SLUGS = [
    'merge-pdf',
    'image-compressor',
    'json-formatter',
    'qr-code-generator',
    'latex-editor',
    'aes-encrypt'
  ];

  return (
    <div className="px-4 sm:px-8 py-6 sm:py-8 max-w-6xl mx-auto space-y-10">
      {/* 2-Column Intuitive Hero Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.25fr_0.95fr] gap-6 lg:gap-8 items-start">
        {/* Left Hero Column */}
        <div className="space-y-5">
          {/* Eyebrow + Offline Tools Badge */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 font-mono-jk text-xs font-bold tracking-wider uppercase">
              <span
                className="w-2.5 h-2.5 rounded-full bg-[var(--accent-mint)] border border-[#111111] inline-block"
                aria-hidden="true"
              />
              <span>{t('home.eyebrow')}</span>
            </span>

            <span className="jk-pill jk-pill-yellow">
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t('home.usersBadge')}</span>
            </span>
          </div>

          {/* Display Headline */}
          <h1 className="text-4xl sm:text-5xl font-black uppercase tracking-tight leading-[0.98]">
            <span className="block">{t('home.headlinePart1')}</span>
            <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
              <span>{t('home.headlinePart2')}</span>
              <span className="jk-browser-highlight">{t('home.headlineHighlight')}</span>
            </span>
          </h1>

          {/* Subcopy */}
          <p className="text-base sm:text-lg leading-relaxed max-w-xl text-[var(--ink-muted)]">
            {t('home.subcopyPrefix')}{' '}
            <strong className="text-[var(--ink)] font-bold">{t('home.subcopyBold')}</strong>{' '}
            {t('home.subcopySuffix')}
          </p>

          {/* Instant Hero Tool Search + Quick Launch */}
          <div className="space-y-2.5 max-w-xl">
            <div className="relative">
              <Search
                className="w-4 h-4 absolute top-1/2 -translate-y-1/2 start-3.5 text-[var(--ink-muted)] pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={heroQuery}
                onChange={(e) => setHeroQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && quickSearchResults[0]) {
                    onNavigate(`/tools/${quickSearchResults[0].slug}/`);
                    setHeroQuery('');
                  } else if (e.key === 'Escape') {
                    setHeroQuery('');
                  }
                }}
                placeholder={t('nav.searchPlaceholder')}
                aria-label={t('nav.searchPlaceholder')}
                className="jk-input ps-10 pe-16 py-2.5 text-sm font-semibold"
              />
              <span className="hidden sm:inline-flex items-center gap-1 absolute top-1/2 -translate-y-1/2 end-3 text-[11px] font-mono-jk text-[var(--ink-muted)] pointer-events-none">
                <kbd className="jk-keycap">⌘</kbd>
                <kbd className="jk-keycap">K</kbd>
              </span>

              {quickSearchResults.length > 0 && (
                <div
                  className="absolute z-20 mt-1.5 w-full bg-[var(--surface)] jk-surface overflow-hidden"
                  role="listbox"
                >
                  {quickSearchResults.map((tool) => {
                    const meta = toolMeta(tool.slug);
                    const cat = CATEGORY_METAS.find((c) => c.id === tool.category) ?? CATEGORY_METAS[0];
                    return (
                      <button
                        key={tool.slug}
                        type="button"
                        onClick={() => {
                          onNavigate(`/tools/${tool.slug}/`);
                          setHeroQuery('');
                        }}
                        className="w-full flex items-center justify-between gap-3 px-3.5 py-2.5 text-start hover:bg-[var(--bg-subtle)] cursor-pointer border-b last:border-b-0 border-[var(--bg-subtle)]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className="w-6 h-6 shrink-0 inline-flex items-center justify-center"
                            style={{
                              backgroundColor: cat.accentVar,
                              color: '#111111',
                              border: '1.5px solid #111111',
                              borderRadius: '5px'
                            }}
                          >
                            <CategoryIcon category={tool.category} className="w-3.5 h-3.5" />
                          </span>
                          <div className="min-w-0">
                            <div className="text-sm font-extrabold truncate">{meta.name}</div>
                            <div className="text-xs text-[var(--ink-muted)] truncate">{meta.shortDesc}</div>
                          </div>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 shrink-0 text-[var(--ink-muted)]" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 font-mono-jk text-[11px] font-bold uppercase text-[var(--ink-muted)] me-1">
                <Sparkles className="w-3 h-3" aria-hidden="true" />
                <span>Quick:</span>
              </span>
              {QUICK_LAUNCH_SLUGS.map((slug) => {
                const meta = toolMeta(slug);
                return (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => onNavigate(`/tools/${slug}/`)}
                    className="px-2.5 py-1 text-xs font-bold bg-[var(--surface)] jk-tactile-sm cursor-pointer hover:bg-[var(--accent-yellow)] hover:text-[#111111]"
                    style={{ borderRadius: 'var(--radius-sm)' }}
                  >
                    {meta.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="https://github.com/amzmihon"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-extrabold jk-tactile-sm"
              style={{
                backgroundColor: 'var(--accent-yellow)',
                color: '#111111',
                border: '2px solid #111111',
                borderRadius: 'var(--radius-sm)'
              }}
            >
              <GitHubLogoIcon className="w-4 h-4" />
              <span>{t('home.ctaFollowX')}</span>
            </a>

            <button
              type="button"
              onClick={() => onNavigate('/contact/')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-extrabold bg-[var(--surface)] jk-tactile-sm cursor-pointer"
              style={{ borderRadius: 'var(--radius-sm)' }}
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span>{t('home.ctaContact')}</span>
            </button>
          </div>

          {/* Stats Strip */}
          <div
            className="grid grid-cols-3 pt-3"
            style={{ borderBlockStart: 'var(--border)' }}
          >
            <div className="pe-4">
              <div className="font-mono-jk text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                {t('home.statToolsLabel')}
              </div>
              <div className="text-2xl sm:text-3xl font-black tracking-tight">
                {t('home.statToolsValue')}
              </div>
            </div>
            <div
              className="px-4"
              style={{ borderInlineStart: 'var(--border)' }}
            >
              <div className="font-mono-jk text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                {t('home.statCategoriesLabel')}
              </div>
              <div className="text-2xl sm:text-3xl font-black tracking-tight">
                {t('home.statCategoriesValue')}
              </div>
            </div>
            <div
              className="ps-4"
              style={{ borderInlineStart: 'var(--border)' }}
            >
              <div className="font-mono-jk text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                {t('home.statUploadsLabel')}
              </div>
              <div className="text-2xl sm:text-3xl font-black tracking-tight">
                {t('home.statUploadsValue')}
              </div>
            </div>
          </div>
        </div>

        {/* Right Hero Column: Universal Dropzone + 3-Step Workflow */}
        <div className="space-y-4">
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
            className="jk-dropzone-striped p-5 sm:p-6 space-y-4"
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

            <div className="flex items-start justify-between gap-3">
              <div
                className="w-14 h-14 bg-white text-[#111111] flex items-center justify-center"
                style={{
                  border: '2px solid #111111',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: '3px 3px 0 #111111',
                  transform: 'rotate(-3deg)'
                }}
              >
                <Plus className="w-7 h-7 stroke-[2.5]" aria-hidden="true" />
              </div>

              <span
                className="px-2.5 py-1 bg-white text-[#111111] font-mono-jk text-[11px] font-extrabold uppercase tracking-wider"
                style={{
                  border: '2px solid #111111',
                  borderRadius: 'var(--radius-sm)'
                }}
              >
                {t('home.dropBadge')}
              </span>
            </div>

            <div>
              <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight leading-none">
                {t('home.dropTitle')}
              </h2>
              <p className="text-sm sm:text-base font-bold mt-1">{t('home.dropSubtitle')}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 text-sm font-extrabold bg-[#111111] text-white jk-tactile-sm cursor-pointer"
                  style={{
                    border: '2px solid #111111',
                    borderRadius: 'var(--radius-sm)'
                  }}
                >
                  {t('home.chooseFile')}
                </button>

                <button
                  type="button"
                  onClick={onTriggerPaste}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-extrabold bg-white text-[#111111] jk-tactile-sm cursor-pointer"
                  style={{
                    border: '2px solid #111111',
                    borderRadius: 'var(--radius-sm)'
                  }}
                >
                  <ClipboardPaste className="w-4 h-4" aria-hidden="true" />
                  <span>{t('home.pasteBtn')}</span>
                  <kbd className="jk-keycap">⌘</kbd>
                  <kbd className="jk-keycap">V</kbd>
                </button>
              </div>

              <span className="inline-flex items-center gap-1.5 font-mono-jk text-[11px] font-extrabold tracking-wider uppercase">
                <span
                  className="w-2 h-2 rounded-full bg-[var(--accent-mint)] border border-[#111111] inline-block"
                  aria-hidden="true"
                />
                <span>{t('home.nothingLeaves')}</span>
              </span>
            </div>
          </div>

          {/* Compact 3-Step Intuitive Workflow Card */}
          <div className="p-4 sm:p-5 bg-[var(--surface)] jk-surface space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono-jk text-[11px] font-extrabold uppercase tracking-wider text-[var(--ink-muted)]">
                How dotcraft works
              </span>
              <span className="jk-pill jk-pill-mint">
                <ShieldCheck className="w-3 h-3" aria-hidden="true" />
                <span>100% Client-Side</span>
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2.5 text-xs">
              <div className="p-2.5 bg-[var(--bg-subtle)] rounded border border-[var(--ink)]">
                <div className="font-mono-jk font-black text-[11px]">01 · DROP</div>
                <div className="text-[var(--ink-muted)] mt-0.5 leading-snug">Any file or clipboard text</div>
              </div>
              <div className="p-2.5 bg-[var(--bg-subtle)] rounded border border-[var(--ink)]">
                <div className="font-mono-jk font-black text-[11px]">02 · MATCH</div>
                <div className="text-[var(--ink-muted)] mt-0.5 leading-snug">Auto-routes to the right tool</div>
              </div>
              <div className="p-2.5 bg-[var(--bg-subtle)] rounded border border-[var(--ink)]">
                <div className="font-mono-jk font-black text-[11px]">03 · EXPORT</div>
                <div className="text-[var(--ink-muted)] mt-0.5 leading-snug">Instant local download</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Tools (shown as category batches register) */}
      {featuredTools.length > 0 && (
        <section aria-labelledby="featured-tools-heading" className="space-y-4">
          <h2 id="featured-tools-heading" className="text-xl font-black uppercase tracking-tight">
            {t('home.popularHeading')}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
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
                        className="w-7 h-7 inline-flex items-center justify-center"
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
        <div>
          <h2 id="categories-overview-heading" className="text-xl font-black uppercase tracking-tight">
            {t('home.categoriesHeading')}
          </h2>
          <p className="text-sm text-[var(--ink-muted)]">{t('home.categoriesSub')}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {CATEGORY_METAS.map((cat) => {
            const count = getToolsByCategory(cat.id).length;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate(`/${cat.id}/`)}
                className="p-4 text-start bg-[var(--surface)] jk-tactile cursor-pointer flex flex-col justify-between gap-3"
                style={{ borderRadius: 'var(--radius-md)' }}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-9 h-9 shrink-0 inline-flex items-center justify-center"
                      style={{
                        backgroundColor: cat.accentVar,
                        color: '#111111',
                        border: '2px solid #111111',
                        borderRadius: 'var(--radius-sm)'
                      }}
                    >
                      <CategoryIcon category={cat.id} className="w-4 h-4" />
                    </span>
                    <h3 className="text-base font-extrabold uppercase tracking-tight">
                      {t(`categories.${cat.id}.name`)}
                    </h3>
                  </div>
                  <span className="font-mono-jk text-xs font-bold px-2 py-0.5 bg-[var(--bg-subtle)] rounded border border-[var(--ink)]">
                    {count}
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
