import React, { useEffect, useMemo, useState } from 'react';
import { X, Search, Heart, Bookmark, Sparkles } from 'lucide-react';
import {
  FORMAT_ORDER,
  FORMAT_SPECS,
  TEMPLATE_CATEGORIES,
  type SavedTemplateDesign,
  type TemplateCategory,
  type TemplateDefinition,
  type TemplateFormat,
} from '../templates/types';
import { getTemplateById } from '../templates/registry';
import { TemplateStage } from '../templates/TemplateStage';
import { platformSpec, suitsPlatform } from '../channels';

interface TemplatePickerModalProps {
  isOpen: boolean;
  templates: TemplateDefinition[];
  favorites: string[];
  savedDesigns: SavedTemplateDesign[];
  platform: string;
  initialCategory?: TemplateCategory | 'All';
  onToggleFavorite: (templateId: string) => void;
  onSelectTemplate: (template: TemplateDefinition, format: TemplateFormat) => void;
  onSelectSavedDesign: (design: SavedTemplateDesign) => void;
  onClose: () => void;
}

export const TemplatePickerModal: React.FC<TemplatePickerModalProps> = ({
  isOpen,
  templates,
  favorites,
  savedDesigns,
  platform,
  initialCategory = 'All',
  onToggleFavorite,
  onSelectTemplate,
  onSelectSavedDesign,
  onClose,
}) => {
  const channelSpec = platformSpec(platform);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<TemplateCategory | 'All'>(initialCategory);
  const [formatFilter, setFormatFilter] = useState<TemplateFormat | 'channel_compatible'>(
    'channel_compatible'
  );
  const [typeFilter, setTypeFilter] = useState<'all' | 'static' | 'animated'>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [tab, setTab] = useState<'presets' | 'saved'>('presets');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setCategory(initialCategory);
      setFormatFilter('channel_compatible');
      setTypeFilter('all');
      setSearch('');
      setFavoritesOnly(false);
      setTab('presets');
      setHoveredId(null);
    }
  }, [isOpen, platform, initialCategory]);

  useEffect(() => {
    if (!isOpen) return;
    // Runs before the app's own dialogs, which stay open.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [isOpen, onClose]);

  const compatibleFormats = channelSpec.supportedFormats;

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    return templates.filter(t => {
      const kind = t.templateType === 'animated' ? 'animated' : 'static';
      if (typeFilter !== 'all' && kind !== typeFilter) return false;
      // Automatically enforce channel format compatibility unless a specific format is chosen
      if (!suitsPlatform(t, channelSpec)) return false;
      if (formatFilter !== 'channel_compatible' && !t.supportedFormats.includes(formatFilter)) {
        return false;
      }
      if (favoritesOnly && !favorites.includes(t.id)) return false;
      if (category !== 'All' && t.category !== category) return false;
      if (q) {
        const hay = [
          t.name,
          t.category,
          kind,
          ...t.tags,
          t.defaultContent.headline || '',
          t.defaultContent.quote || '',
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [templates, channelSpec, typeFilter, formatFilter, favoritesOnly, favorites, category, search]);

  const filteredSaved = useMemo(() => {
    const q = search.trim().toLowerCase();
    return savedDesigns.filter(d => {
      if (compatibleFormats.includes('vertical')) {
        // The design is drawn again in the tall size, whatever it was saved in.
        const tpl = getTemplateById(d.templateId);
        if (!tpl || !suitsPlatform(tpl, channelSpec)) return false;
      } else if (formatFilter !== 'channel_compatible' && d.format !== formatFilter) return false;
      if (q) {
        const tpl = getTemplateById(d.templateId);
        const hay = `${d.name} ${tpl?.name || ''} ${tpl?.category || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [savedDesigns, channelSpec, formatFilter, search]);

  if (!isOpen) return null;

  const pickBestFormatForTemplate = (tpl: TemplateDefinition): TemplateFormat => {
    if (formatFilter !== 'channel_compatible' && tpl.supportedFormats.includes(formatFilter)) {
      return formatFilter;
    }
    if (tpl.supportedFormats.includes(channelSpec.defaultFormat)) {
      return channelSpec.defaultFormat;
    }
    const firstMatch = compatibleFormats.find(f => tpl.supportedFormats.includes(f));
    return firstMatch || tpl.defaultFormat;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/60 backdrop-blur-[2px] p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Choose a Template"
        className="w-full max-w-[1380px] h-[90vh] bg-white rounded-xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between gap-4 shrink-0 bg-white">
          <div className="flex items-center gap-3 min-w-0">
            <h2 className="text-base font-semibold text-gray-900 tracking-tight">
              Choose a Template
            </h2>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200 text-xs font-medium">
              <Sparkles className="w-3 h-3" />
              Filtered for {channelSpec.name} ({compatibleFormats.map(f => FORMAT_SPECS[f].shortLabel).join(', ')})
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
            aria-label="Close template picker"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Controls */}
        <div className="px-6 py-3.5 border-b border-gray-200 bg-gray-50/70 space-y-3 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Search */}
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder={`Search ${templates.length} templates by name or style...`}
                className="w-full pl-9 pr-8 py-1.5 text-sm bg-white border border-gray-200 rounded-lg text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Template Type Filter: All Templates | Static | Animated */}
              {!channelSpec.animatedOnly && <div className="inline-flex items-center bg-white border border-gray-200 rounded-lg p-0.5">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'static', label: 'Static' },
                    { id: 'animated', label: 'Animated' },
                  ] as const
                ).map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTab('presets');
                      setTypeFilter(item.id);
                      if (item.id === 'animated') setCategory('All');
                    }}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md ${
                      typeFilter === item.id
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>}

              {/* Aspect Ratio Filter (scoped to channel-supported formats) */}
              {compatibleFormats.length > 1 && <div className="inline-flex items-center bg-white border border-gray-200 rounded-lg p-0.5">
                <button
                  type="button"
                  onClick={() => setFormatFilter('channel_compatible')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md ${
                    formatFilter === 'channel_compatible'
                      ? 'bg-gray-900 text-white'
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  All {channelSpec.name}
                </button>
                {FORMAT_ORDER.filter(f => compatibleFormats.includes(f)).map(fmt => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() => setFormatFilter(fmt)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md ${
                      formatFilter === fmt
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {FORMAT_SPECS[fmt].shortLabel}
                  </button>
                ))}
              </div>}

              {/* Favorites */}
              <button
                type="button"
                onClick={() => {
                  setTab('presets');
                  setFavoritesOnly(prev => !prev);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${
                  tab === 'presets' && favoritesOnly
                    ? 'bg-rose-50 border-rose-200 text-rose-700'
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Heart
                  className="w-3.5 h-3.5"
                  fill={tab === 'presets' && favoritesOnly ? 'currentColor' : 'none'}
                />
                <span>Favorites</span>
                <span className="tabular-nums opacity-70">{favorites.length}</span>
              </button>

              {/* Saved Templates */}
              <button
                type="button"
                onClick={() => setTab(prev => (prev === 'saved' ? 'presets' : 'saved'))}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border ${
                  tab === 'saved'
                    ? 'bg-blue-50 border-blue-200 text-blue-700'
                    : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" />
                <span>Saved</span>
                <span className="tabular-nums opacity-70">{savedDesigns.length}</span>
              </button>
            </div>
          </div>

          {/* Category Strip */}
          {tab === 'presets' && (
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
              {(['All', ...TEMPLATE_CATEGORIES] as const).map(cat => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`shrink-0 px-3 py-1 rounded-full text-xs font-medium ${
                      active
                        ? 'bg-gray-900 text-white'
                        : 'text-gray-600 hover:bg-gray-200/70 hover:text-gray-900'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Scrollable Gallery Grid */}
        <div className="flex-1 overflow-y-auto p-6 bg-white">
          {tab === 'saved' ? (
            filteredSaved.length === 0 ? (
              <div className="py-20 text-center">
                <Bookmark className="w-8 h-8 text-gray-300 mx-auto mb-2" />
                <p className="text-sm font-medium text-gray-700">No saved templates yet</p>
                <p className="text-xs text-gray-500 mt-1">
                  Customize any template and save it to reuse across future posts.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {filteredSaved.map(design => {
                  const tpl = getTemplateById(design.templateId);
                  if (!tpl) return null;
                  return (
                    <div key={design.id} className="group flex flex-col">
                      <div className="relative aspect-square rounded-xl bg-[#eef0f3] p-3.5 flex items-center justify-center overflow-hidden">
                        <TemplateStage
                          template={tpl}
                          format={design.format}
                          content={design.content}
                          fitMode="contain"
                        />
                        <div className="absolute inset-0 bg-gray-950/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <button
                            type="button"
                            onClick={() => onSelectSavedDesign(design)}
                            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm"
                          >
                            Use Saved Template
                          </button>
                        </div>
                      </div>
                      <div className="mt-2.5">
                        <div className="text-sm font-medium text-gray-900 truncate">{design.name}</div>
                        <div className="text-xs text-gray-500">
                          {FORMAT_SPECS[design.format].label}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )
          ) : filteredTemplates.length === 0 ? (
            <div className="py-20 text-center">
              <p className="text-sm font-medium text-gray-700">No matching templates</p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setCategory('All');
                  setFormatFilter('channel_compatible');
                  setFavoritesOnly(false);
                }}
                className="mt-3 text-xs font-medium text-blue-600 hover:text-blue-700"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredTemplates.map(tpl => {
                const previewFmt = pickBestFormatForTemplate(tpl);
                const isFav = favorites.includes(tpl.id);
                const isAnimated = tpl.templateType === 'animated' && Boolean(tpl.animation);
                const formatsStr = tpl.supportedFormats
                  .filter(f => compatibleFormats.includes(f))
                  .map(f => FORMAT_SPECS[f].shortLabel)
                  .join(' · ');

                return (
                  <div
                    key={tpl.id}
                    className="group flex flex-col"
                    onMouseEnter={() => {
                      if (isAnimated) setHoveredId(tpl.id);
                    }}
                    onMouseLeave={() => {
                      if (hoveredId === tpl.id) setHoveredId(null);
                    }}
                  >
                    <div
                      onClick={() => onSelectTemplate(tpl, previewFmt)}
                      className="relative aspect-square rounded-xl bg-[#eef0f3] p-3.5 flex items-center justify-center overflow-hidden cursor-pointer group-hover:bg-[#e5e8ed]"
                    >
                      <div className="w-full h-full flex items-center justify-center transition-transform duration-200 group-hover:scale-[1.015]">
                        <TemplateStage
                          template={tpl}
                          format={previewFmt}
                          content={tpl.defaultContent}
                          fitMode="contain"
                          isHovered={hoveredId === tpl.id}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          onToggleFavorite(tpl.id);
                        }}
                        aria-label="Toggle favorite"
                        className={`absolute top-2.5 right-2.5 z-20 p-1.5 rounded-full ${
                          isFav
                            ? 'bg-white/95 text-rose-600 shadow-xs opacity-100'
                            : 'bg-gray-950/40 text-white hover:bg-white hover:text-rose-600 opacity-0 group-hover:opacity-100'
                        }`}
                      >
                        <Heart className="w-3.5 h-3.5" fill={isFav ? 'currentColor' : 'none'} />
                      </button>

                      <div className="absolute inset-0 z-10 bg-gray-950/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation();
                            onSelectTemplate(tpl, previewFmt);
                          }}
                          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm"
                        >
                          Use Template
                        </button>
                      </div>
                    </div>

                    <div className="mt-2.5 px-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-medium text-gray-900 truncate">{tpl.name}</h3>
                        {isAnimated && tpl.animation && (
                          <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-blue-600">
                            Motion · {tpl.animation.duration}s
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5 truncate">{formatsStr}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
