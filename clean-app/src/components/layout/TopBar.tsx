import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ChevronDown, Globe, Menu, Moon, Search, Settings, Sun } from 'lucide-react';
import type { LocaleCode, ParsedRoute } from '../../types/tool';
import { SUPPORTED_LOCALES, useT } from '../../i18n';
import { toggleLightDarkTheme, usePreferences } from '../../state/preferences';
import { CATEGORY_METAS, getToolsByCategory } from '../../tools/registry';
import { resolveAssetUrl } from '../../utils/assets';
import { CategoryIcon } from './Icons';

export interface TopBarProps {
  route: ParsedRoute;
  viewLabel: string;
  toolHeaderSlot?: ReactNode;
  toolActionsSlot?: ReactNode;
  onNavigate: (canonicalPath: string) => void;
  onChangeLocale: (locale: LocaleCode) => void;
  onOpenCommandPalette: () => void;
  onOpenFilePicker: () => void;
  onTriggerPaste: () => void;
  onOpenMobileMenu: () => void;
}

const TOP_NAV_CATEGORIES = ['images', 'pdf', 'data', 'developer', 'security'] as const;

export function TopBar({
  route,
  toolHeaderSlot,
  toolActionsSlot,
  onNavigate,
  onChangeLocale,
  onOpenCommandPalette,
  onOpenMobileMenu
}: TopBarProps) {
  const { t, locale, toolMeta } = useT();
  const { resolvedTheme } = usePreferences();
  const isToolRoute = route.kind === 'tool' && Boolean(toolHeaderSlot);
  const [megaOpen, setMegaOpen] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!megaOpen) return;
    const onDown = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMegaOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [megaOpen]);

  const navigateAndClose = (path: string) => {
    setMegaOpen(false);
    onNavigate(path);
  };

  return (
    <header className="jk-topbar" ref={megaRef}>
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label={t('topBar.openMenu')}
          className="lg:hidden p-1.5 jk-tactile-sm bg-[var(--surface)] cursor-pointer shrink-0"
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          <Menu className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Brand Logo */}
        <button
          type="button"
          onClick={() => navigateAndClose('/')}
          className="inline-flex items-center gap-2 shrink-0 cursor-pointer group"
        >
          <img
            src={resolveAssetUrl('icon.svg')}
            alt=""
            className="w-7 h-7 rounded border-2 border-[#111111]"
          />
          <span className="font-black text-base tracking-tight uppercase group-hover:underline">
            dotcraft
          </span>
        </button>

        {isToolRoute ? (
          <div className="min-w-0 flex-1 flex items-center gap-2 pl-2 border-s-2 border-[var(--ink)]/20">
            {toolHeaderSlot}
          </div>
        ) : (
          <nav className="hidden lg:flex items-center gap-1 ml-2" aria-label="Primary">
            {TOP_NAV_CATEGORIES.map((catId) => {
              const active = route.kind === 'category' && route.category === catId;
              return (
                <button
                  key={catId}
                  type="button"
                  onClick={() => navigateAndClose(`/${catId}/`)}
                  className={`px-2.5 py-1.5 text-xs font-extrabold uppercase tracking-wide rounded cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#111111] text-white'
                      : 'hover:bg-[var(--bg-subtle)] text-[var(--ink)]'
                  }`}
                >
                  {t(`categories.${catId}.name`)}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setMegaOpen((v) => !v)}
              aria-expanded={megaOpen}
              className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-extrabold uppercase tracking-wide rounded cursor-pointer transition-colors ${
                megaOpen
                  ? 'bg-[var(--accent-yellow)] text-[#111111] border-2 border-[#111111]'
                  : 'hover:bg-[var(--bg-subtle)] text-[var(--ink)]'
              }`}
            >
              <span>All Tools</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${megaOpen ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
          </nav>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {toolActionsSlot}

        <button
          type="button"
          onClick={onOpenCommandPalette}
          aria-label={t('nav.searchPlaceholder')}
          title={`${t('nav.searchPlaceholder')} (⌘K)`}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-[var(--surface)] jk-tactile-sm cursor-pointer text-xs font-bold"
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          <Search className="w-3.5 h-3.5" aria-hidden="true" />
          <span className="hidden md:inline">{t('topBar.searchHint')}</span>
        </button>

        <label
          className="hidden sm:inline-flex items-center gap-1.5 bg-[var(--surface)] px-2 py-1 jk-tactile-sm cursor-pointer"
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          <Globe className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span className="sr-only">{t('topBar.languageLabel')}</span>
          <select
            aria-label={t('topBar.languageLabel')}
            value={locale}
            onChange={(e) => onChangeLocale(e.target.value as LocaleCode)}
            className="bg-transparent font-mono-jk text-xs font-bold uppercase focus:outline-none cursor-pointer"
          >
            {SUPPORTED_LOCALES.map((loc) => (
              <option key={loc.code} value={loc.code}>
                {loc.code.toUpperCase()} · {loc.nativeName}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() => toggleLightDarkTheme()}
          aria-label={t('topBar.toggleTheme')}
          title={t('topBar.toggleTheme')}
          data-testid="theme-toggle"
          className="p-1.5 bg-[var(--surface)] jk-tactile-sm cursor-pointer"
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="w-4 h-4" aria-hidden="true" />
          ) : (
            <Moon className="w-4 h-4" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={() => navigateAndClose('/settings/')}
          aria-label={t('topBar.settingsLabel')}
          title={t('topBar.settingsLabel')}
          className="p-1.5 bg-[var(--surface)] jk-tactile-sm cursor-pointer"
          style={{ borderRadius: 'var(--radius-sm)' }}
        >
          <Settings className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Mega-menu dropdown for all 12 categories (iLovePDF style) */}
      {megaOpen && (
        <div
          className="absolute left-0 right-0 top-full bg-[var(--surface)] border-b-2 border-[var(--ink)] shadow-xl z-40 px-6 py-5"
          role="region"
          aria-label="All tool categories"
        >
          <div className="max-w-6xl mx-auto grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {CATEGORY_METAS.map((cat) => {
              const tools = getToolsByCategory(cat.id);
              const previewTools = tools.slice(0, 4);
              return (
                <div key={cat.id} className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => navigateAndClose(`/${cat.id}/`)}
                    className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[var(--ink)] hover:underline cursor-pointer"
                  >
                    <span
                      className="w-5 h-5 inline-flex items-center justify-center rounded border border-[#111111] shrink-0"
                      style={{ backgroundColor: cat.accentVar, color: '#111111' }}
                    >
                      <CategoryIcon category={cat.id} className="w-3 h-3" />
                    </span>
                    <span>{t(`categories.${cat.id}.name`)}</span>
                    <span className="font-mono-jk text-[10px] text-[var(--ink-muted)]">
                      ({tools.length})
                    </span>
                  </button>
                  <ul className="space-y-0.5 pl-7">
                    {previewTools.map((tool) => (
                      <li key={tool.slug}>
                        <button
                          type="button"
                          onClick={() => navigateAndClose(`/tools/${tool.slug}/`)}
                          className="text-xs text-[var(--ink-muted)] hover:text-[var(--ink)] hover:underline text-start cursor-pointer truncate max-w-full block"
                        >
                          {toolMeta(tool.slug).name}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
