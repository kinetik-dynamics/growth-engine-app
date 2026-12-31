import React, { useMemo, useState } from 'react';
import {
  Search,
  Heart,
  Eye,
  Bookmark,
  Trash2,
  X,
  ArrowUpRight,
  FolderHeart,
  Plus,
} from 'lucide-react';
import {
  FORMAT_ORDER,
  FORMAT_SPECS,
  type SavedTemplateDesign,
  type TemplateDefinition,
  type TemplateFormat,
} from '../templates/types';
import { getTemplateById } from '../templates/registry';
import { TemplateStage } from '../templates/TemplateStage';
import { INDUSTRIES, STYLES, industriesOf, mergeNames, stylesOf } from '../utils/templateFilters';

interface TemplateLibraryProps {
  templates: TemplateDefinition[];
  favorites: string[];
  savedDesigns: SavedTemplateDesign[];
  onToggleFavorite: (templateId: string) => void;
  onPreview: (template: TemplateDefinition, format: TemplateFormat) => void;
  onUseTemplate: (template: TemplateDefinition, format: TemplateFormat) => void;
  onOpenSavedDesign: (design: SavedTemplateDesign) => void;
  onDeleteSavedDesign: (designId: string) => void;
  onAddTemplate: () => void;
  /** Only for templates the user added. */
  onDeleteTemplate: (template: TemplateDefinition) => void;
}

/** One row of filters: a name, "all", and the choices with how many templates each would show. */
function FilterRow({ label, all, options, value, counts, activeClass, idleClass, onChange }: {
  label: string;
  all: string;
  options: string[];
  /** Empty for all. */
  value: string;
  counts: Map<string, number>;
  activeClass: string;
  idleClass: string;
  onChange: (value: string) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-col sm:flex-row sm:items-start gap-x-3 gap-y-1.5">
      <span className="w-16 shrink-0 sm:pt-2 text-[11px] font-semibold uppercase tracking-wider text-gray-500">{label}</span>
      <div className="flex flex-wrap items-center gap-1.5">
        {['', ...options].map(option => {
          const active = value === option;
          const count = counts.get(option) ?? 0;
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(option)}
              className={`px-3 py-1.5 rounded-full border text-xs font-medium transition-colors ${active ? activeClass : idleClass} ${
                !active && count === 0 ? 'opacity-50' : ''
              }`}
            >
              {option || all}
              <span className={`ml-1.5 tabular-nums text-[11px] ${active ? 'text-white/75' : 'text-gray-500'}`}>{count}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export const TemplateLibrary: React.FC<TemplateLibraryProps> = ({
  templates,
  favorites,
  savedDesigns,
  onToggleFavorite,
  onPreview,
  onUseTemplate,
  onOpenSavedDesign,
  onDeleteSavedDesign,
  onAddTemplate,
  onDeleteTemplate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeType, setActiveType] = useState<'all' | 'static' | 'animated'>('all');
  const [activeIndustry, setActiveIndustry] = useState('');
  const [activeStyle, setActiveStyle] = useState('');
  const [activeFormat, setActiveFormat] = useState<TemplateFormat | 'all'>('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [mineOnly, setMineOnly] = useState(false);
  const [viewMode, setViewMode] = useState<'library' | 'saved'>('library');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const typeCounts = useMemo(() => {
    let staticCount = 0;
    let animatedCount = 0;
    for (const t of templates) {
      if (t.templateType === 'animated') animatedCount++;
      else staticCount++;
    }
    return { all: templates.length, static: staticCount, animated: animatedCount };
  }, [templates]);

  // A picked name stays even when its last template was deleted, so it can be switched off.
  const industryNames = useMemo(() => mergeNames(INDUSTRIES, [...templates.flatMap(industriesOf), activeIndustry].filter(Boolean)), [templates, activeIndustry]);
  const styleNames = useMemo(() => mergeNames(STYLES, [...templates.flatMap(stylesOf), activeStyle].filter(Boolean)), [templates, activeStyle]);

  const { filteredTemplates, industryCounts, styleCounts } = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const industryCounts = new Map<string, number>();
    const styleCounts = new Map<string, number>();
    const count = (counts: Map<string, number>, names: string[]) => {
      for (const name of ['', ...names]) counts.set(name, (counts.get(name) ?? 0) + 1);
    };
    const filteredTemplates = templates.filter(t => {
      const kind = t.templateType === 'animated' ? 'animated' : 'static';
      if (activeType !== 'all' && kind !== activeType) return false;
      if (favoritesOnly && !favorites.includes(t.id)) return false;
      if (mineOnly && !t.custom) return false;
      if (activeFormat !== 'all' && !t.supportedFormats.includes(activeFormat)) return false;
      const industries = industriesOf(t);
      const styles = stylesOf(t);
      if (q) {
        const haystack = [
          t.name,
          t.category,
          ...styles,
          ...industries,
          kind,
          ...t.tags,
          t.defaultContent.headline || '',
          t.defaultContent.quote || '',
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      // Each row counts what its choices would show next to the choice in the other row.
      const inIndustry = !activeIndustry || industries.includes(activeIndustry);
      const inStyle = !activeStyle || styles.includes(activeStyle);
      if (inStyle) count(industryCounts, industries);
      if (inIndustry) count(styleCounts, styles);
      return inIndustry && inStyle;
    });
    return { filteredTemplates, industryCounts, styleCounts };
  }, [templates, searchQuery, activeType, activeIndustry, activeStyle, activeFormat, favoritesOnly, favorites, mineOnly]);

  const filteredSavedDesigns = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return savedDesigns.filter(d => {
      if (activeFormat !== 'all' && d.format !== activeFormat) return false;
      if (q) {
        const base = getTemplateById(d.templateId);
        const hay = `${d.name} ${base?.name || ''} ${base?.category || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [savedDesigns, searchQuery, activeFormat]);

  const clearFilters = () => {
    setSearchQuery('');
    setActiveType('all');
    setActiveIndustry('');
    setActiveStyle('');
    setActiveFormat('all');
    setFavoritesOnly(false);
    setMineOnly(false);
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    activeType !== 'all' ||
    activeIndustry !== '' ||
    activeStyle !== '' ||
    activeFormat !== 'all' ||
    favoritesOnly ||
    mineOnly;

  return (
    <div className="max-w-[1600px] mx-auto px-6 sm:px-8 py-8">
      {/* Top Page Heading & Clean Multi-Tier Filter Architecture */}
      <div className="flex flex-col gap-5">
        {/* ROW 1: Title & Personal Collections (Favorites + Saved) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 tracking-tight">Templates</h1>
            <p className="text-sm text-gray-500 mt-0.5">
              Still and moving designs for LinkedIn, Facebook, X and blog covers, stories and reels.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {/* Templates the user added */}
            <button
              type="button"
              aria-pressed={viewMode === 'library' && mineOnly}
              onClick={() => {
                setMineOnly(viewMode === 'saved' || !mineOnly);
                setViewMode('library');
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                viewMode === 'library' && mineOnly
                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                  : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <FolderHeart className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>My templates</span>
              <span className="tabular-nums text-[11px] opacity-70">{templates.filter(t => t.custom).length}</span>
            </button>

            {/* Favorites Filter */}
            <button
              type="button"
              onClick={() => {
                setViewMode('library');
                setFavoritesOnly(prev => !prev);
              }}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                viewMode === 'library' && favoritesOnly
                  ? 'bg-rose-50 border-rose-200 text-rose-700'
                  : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Heart
                className="w-3.5 h-3.5"
                fill={viewMode === 'library' && favoritesOnly ? 'currentColor' : 'none'}
                strokeWidth={1.75}
              />
              <span>Favorites</span>
              <span className="tabular-nums text-[11px] opacity-70">{favorites.length}</span>
            </button>

            {/* Saved Designs Switch */}
            <button
              type="button"
              onClick={() => setViewMode(prev => (prev === 'saved' ? 'library' : 'saved'))}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                viewMode === 'saved'
                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                  : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span>Saved</span>
              <span className="tabular-nums text-[11px] opacity-70">{savedDesigns.length}</span>
            </button>

            <button
              type="button"
              onClick={onAddTemplate}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-blue-600 bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" strokeWidth={2} />
              <span>Add new</span>
            </button>
          </div>
        </div>

        {/* ROW 2: Balanced Filter Toolbar — Type | Search | Aspect Ratio */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-3 pt-1">
          {/* Template Type Segmented Switch */}
          <div className="inline-flex items-center bg-white border border-gray-200 rounded-lg p-0.5 self-start shrink-0">
            {(
              [
                { id: 'all', label: 'All Templates', count: typeCounts.all },
                { id: 'static', label: 'Static', count: typeCounts.static },
                { id: 'animated', label: 'Animated', count: typeCounts.animated },
              ] as const
            ).map(tab => {
              const active = activeType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setViewMode('library');
                    setActiveType(tab.id);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md inline-flex items-center gap-1.5 transition-colors ${
                    active
                      ? 'bg-gray-900 text-white'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className={`tabular-nums text-[10px] ${active ? 'text-gray-300' : 'text-gray-400'}`}>
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.75}
            />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search templates..."
              className="w-full pl-9 pr-8 py-1.5 text-sm bg-white border border-gray-200 rounded-lg text-gray-900 placeholder:text-gray-400 focus:border-blue-500 focus:outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Aspect Ratio Segmented Filter */}
          <div className="inline-flex items-center bg-white border border-gray-200 rounded-lg p-0.5 self-start lg:ml-auto shrink-0">
            <button
              type="button"
              onClick={() => setActiveFormat('all')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md ${
                activeFormat === 'all'
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              All sizes
            </button>
            {FORMAT_ORDER.map(fmt => {
              const spec = FORMAT_SPECS[fmt];
              const active = activeFormat === fmt;
              return (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setActiveFormat(fmt)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md ${
                    active
                      ? 'bg-gray-900 text-white'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                  title={`${spec.label} (${spec.width} × ${spec.height})`}
                >
                  {spec.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* ROW 3: Who it is for, and how it looks */}
        {viewMode === 'library' && (
          <div className="flex flex-col gap-2.5 pt-4 border-t border-gray-200/70">
            <FilterRow
              label="Industry"
              all="All Industries"
              options={industryNames}
              value={activeIndustry}
              counts={industryCounts}
              activeClass="bg-blue-600 border-blue-600 text-white"
              idleClass="bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
              onChange={setActiveIndustry}
            />
            <FilterRow
              label="Style"
              all="All Styles"
              options={styleNames}
              value={activeStyle}
              counts={styleCounts}
              activeClass="bg-gray-900 border-gray-900 text-white"
              idleClass="bg-transparent border-transparent text-gray-600 hover:bg-gray-200/70 hover:text-gray-900"
              onChange={setActiveStyle}
            />
          </div>
        )}
      </div>

      {/* Subtle Results Count Bar */}
      <div className="mt-6 mb-5 flex items-center justify-between text-xs text-gray-500">
        <div>
          {viewMode === 'saved' ? (
            <span>
              <strong className="font-semibold text-gray-800 tabular-nums">{filteredSavedDesigns.length}</strong>{' '}
              saved {filteredSavedDesigns.length === 1 ? 'design' : 'designs'}
            </span>
          ) : (
            <span>
              Showing{' '}
              <strong className="font-semibold text-gray-800 tabular-nums">{filteredTemplates.length}</strong>{' '}
              of <span className="tabular-nums">{templates.length}</span> templates
            </span>
          )}
        </div>
        {viewMode === 'library' && hasActiveFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            Reset filters
          </button>
        )}
        {viewMode === 'saved' && (
          <button
            type="button"
            onClick={() => setViewMode('library')}
            className="text-blue-600 hover:text-blue-700 font-medium"
          >
            ← Back to all {templates.length} templates
          </button>
        )}
      </div>

      {/* SAVED DESIGNS GALLERY */}
      {viewMode === 'saved' ? (
        filteredSavedDesigns.length === 0 ? (
          <div className="py-24 text-center">
            <Bookmark className="w-8 h-8 text-gray-300 mx-auto mb-3" strokeWidth={1.5} />
            <p className="text-sm font-medium text-gray-700">No saved templates yet</p>
            <p className="text-xs text-gray-500 mt-1">
              Customize any template and click Save to keep reusable brand variations here.
            </p>
            <button
              type="button"
              onClick={() => setViewMode('library')}
              className="mt-5 px-4 py-2 rounded-lg bg-gray-900 text-white text-xs font-medium hover:bg-gray-800 transition-colors"
            >
              Browse Templates
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-7 gap-y-9">
            {filteredSavedDesigns.map(design => {
              const tpl = getTemplateById(design.templateId);
              if (!tpl) return null;
              const spec = FORMAT_SPECS[design.format];
              return (
                <div key={design.id} className="group flex flex-col">
                  <div className="relative aspect-square rounded-xl bg-[#eef0f3] p-4 flex items-center justify-center overflow-hidden transition-all duration-300 group-hover:bg-[#e5e8ed]">
                    <div className="w-full h-full flex items-center justify-center transition-transform duration-300 group-hover:scale-[1.015]">
                      <TemplateStage
                        template={tpl}
                        format={design.format}
                        content={design.content}
                        fitMode="contain"
                      />
                    </div>

                    {/* Hover actions */}
                    <div className="absolute inset-0 bg-gray-950/45 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2.5 p-4">
                      <button
                        type="button"
                        onClick={() => onOpenSavedDesign(design)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white text-gray-900 text-xs font-semibold shadow-sm hover:bg-gray-100 transition-colors"
                      >
                        <span>Edit Saved</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSavedDesign(design.id)}
                        className="p-2 rounded-lg bg-white/15 hover:bg-rose-600 text-white backdrop-blur-xs transition-colors"
                        title="Delete saved template"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="mt-3 flex items-baseline justify-between gap-2 px-0.5">
                    <div className="min-w-0">
                      <h3 className="text-sm font-medium text-gray-900 truncate">{design.name}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {spec.label} · {spec.width} × {spec.height}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )
      ) : filteredTemplates.length === 0 ? (
        /* EMPTY FILTER STATE */
        <div className="py-24 text-center">
          <p className="text-sm font-medium text-gray-700">
            {mineOnly && !templates.some(t => t.custom) ? "You haven't added a template yet" : 'No templates match your filters'}
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {mineOnly && !templates.some(t => t.custom)
              ? 'Click Add new to add HTML files or a whole folder.'
              : 'Try another industry, style or size, or clear your search.'}
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 px-4 py-2 rounded-lg bg-gray-900 text-white text-xs font-medium hover:bg-gray-800 transition-colors"
          >
            Show all {templates.length} templates
          </button>
        </div>
      ) : (
        /* MAIN VISUALLY FOCUSED TEMPLATE GALLERY */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-7 gap-y-9">
          {filteredTemplates.map(template => {
            const previewFormat: TemplateFormat =
              activeFormat !== 'all' && template.supportedFormats.includes(activeFormat)
                ? activeFormat
                : template.defaultFormat;
            const isFav = favorites.includes(template.id);
            const isAnimated = template.templateType === 'animated' && Boolean(template.animation);
            const formatsText = template.supportedFormats
              .map(f => FORMAT_SPECS[f].shortLabel)
              .join(' · ');

            return (
              <div
                key={template.id}
                className="group flex flex-col"
                onMouseEnter={() => {
                  if (isAnimated) setHoveredId(template.id);
                }}
                onMouseLeave={() => {
                  if (hoveredId === template.id) setHoveredId(null);
                }}
              >
                {/* Pure visual preview stage — no card borders or clutter */}
                <div className="relative aspect-square rounded-xl bg-[#eef0f3] p-4 flex items-center justify-center overflow-hidden transition-colors duration-300 group-hover:bg-[#e4e7ec]">
                  <div className="w-full h-full flex items-center justify-center transition-transform duration-300 group-hover:scale-[1.015]">
                    <TemplateStage
                      template={template}
                      format={previewFormat}
                      content={template.defaultContent}
                      fitMode="contain"
                      isHovered={hoveredId === template.id}
                    />
                  </div>

                  {/* Subtle Favorite Button */}
                  <button
                    type="button"
                    onClick={e => {
                      e.stopPropagation();
                      onToggleFavorite(template.id);
                    }}
                    aria-label={isFav ? 'Remove from favorites' : 'Add to favorites'}
                    className={`absolute top-3 right-3 z-20 p-2 rounded-full transition-all duration-200 ${
                      isFav
                        ? 'bg-white/95 text-rose-600 shadow-xs opacity-100'
                        : 'bg-gray-950/40 text-white hover:bg-white hover:text-rose-600 opacity-0 group-hover:opacity-100'
                    }`}
                  >
                    <Heart
                      className="w-3.5 h-3.5"
                      fill={isFav ? 'currentColor' : 'none'}
                      strokeWidth={2}
                    />
                  </button>

                  {template.custom && (
                    <button
                      type="button"
                      onClick={() => onDeleteTemplate(template)}
                      aria-label={`Delete ${template.name}`}
                      title="Delete template"
                      className="absolute top-3 left-3 z-20 p-2 rounded-full bg-gray-950/40 text-white hover:bg-rose-600 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-all duration-200"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={2} />
                    </button>
                  )}

                  {/* Hover Action Veil: Preview & Use Template */}
                  <div className="absolute inset-0 z-10 bg-gray-950/45 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-2.5 p-4">
                    <button
                      type="button"
                      onClick={() => onPreview(template, previewFormat)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white/95 hover:bg-white text-gray-900 text-xs font-medium shadow-sm transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
                      <span>Preview</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onUseTemplate(template, previewFormat)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-colors"
                    >
                      <span>Use Template</span>
                    </button>
                  </div>
                </div>

                {/* Minimal Gallery Metadata: Name + Supported Format */}
                <div className="mt-3 px-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-medium text-gray-900 tracking-tight truncate">
                      {template.name}
                    </h3>
                    {isAnimated && template.animation && (
                      <span className="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-blue-600">
                        Motion · {template.animation.duration}s
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">{formatsText}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
