import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  RotateCcw,
  Download,
  Save,
  Check,
  Upload,
  X,
  Loader2,
  Image as ImageIcon,
  Film,
  Sparkles,
  FileImage,
} from 'lucide-react';
import {
  FORMAT_SPECS,
  type AnimatedOutputFormat,
  type EditableFieldSchema,
  type FieldGroup,
  type SavedTemplateDesign,
  type TemplateContent,
  type TemplateDefinition,
  type TemplateFormat,
} from '../templates/types';
import { TemplateStage } from '../templates/TemplateStage';
import { api, errorMessage } from '../../api';
import type { AnimatedExportProgress } from '../utils/exportAnimated';
import { readPicture } from '../utils/files';
import { renderCover } from '../utils/renderCover';
import { AnimatedStagePlayer, PlaybackControlsBar } from './AnimatedTemplatePlayer';

interface TemplateCustomizerProps {
  template: TemplateDefinition;
  initialFormat: TemplateFormat;
  initialContent?: TemplateContent;
  existingSavedDesign?: SavedTemplateDesign | null;
  onBack: () => void;
  onSaveDesign: (design: SavedTemplateDesign) => Promise<void>;
}

const GROUP_META: Record<FieldGroup, { title: string; order: number }> = {
  content: { title: 'Text & Copy', order: 1 },
  metrics: { title: 'Statistics & Values', order: 2 },
  author: { title: 'Author & Attribution', order: 3 },
  media: { title: 'Visual Assets', order: 4 },
  style: { title: 'Palette & Accent', order: 5 },
};

export const TemplateCustomizer: React.FC<TemplateCustomizerProps> = ({
  template,
  initialFormat,
  initialContent,
  existingSavedDesign,
  onBack,
  onSaveDesign,
}) => {
  const safeFormat = template.supportedFormats.includes(initialFormat)
    ? initialFormat
    : template.defaultFormat;

  const [format, setFormat] = useState<TemplateFormat>(safeFormat);
  const [content, setContent] = useState<TemplateContent>(() => ({
    ...template.defaultContent,
    ...(initialContent || {}),
  }));
  const [designName, setDesignName] = useState(
    existingSavedDesign?.name || template.name
  );
  const [designId, setDesignId] = useState(
    existingSavedDesign?.id || `saved-${Date.now()}`
  );
  const [exporting, setExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState<AnimatedExportProgress | null>(null);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [justSaved, setJustSaved] = useState(false);

  // Playback preview state for animated templates
  const isAnimated = template.templateType === 'animated' && Boolean(template.animation);
  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);

  const abortRef = useRef<AbortController | null>(null);

  const spec = FORMAT_SPECS[format];

  const groupedFields = useMemo(() => {
    const groups = new Map<FieldGroup, EditableFieldSchema[]>();
    for (const field of template.fields) {
      const list = groups.get(field.group) || [];
      list.push(field);
      groups.set(field.group, list);
    }
    return Array.from(groups.entries()).sort(
      (a, b) => GROUP_META[a[0]].order - GROUP_META[b[0]].order
    );
  }, [template.fields]);

  const updateField = (key: string, value: string, maxLength?: number) => {
    const bounded = maxLength ? value.slice(0, maxLength) : value;
    setContent(prev => ({ ...prev, [key]: bounded }));
  };

  const handleImageUpload = (key: string, file: File | null) => {
    if (!file) return;
    readPicture(file)
      .then(picture => setContent(prev => ({ ...prev, [key]: picture })))
      .catch(err => setExportError(errorMessage(err)));
  };

  const handleReset = () => {
    setContent({ ...template.defaultContent });
    setFormat(template.defaultFormat);
  };

  const handleSave = async () => {
    const saved: SavedTemplateDesign = {
      id: designId,
      templateId: template.id,
      name: designName.trim() || template.name,
      format,
      content: { ...content },
      updatedAt: new Date().toISOString(),
    };
    setExportError(null);
    try {
      await onSaveDesign(saved);
    } catch (err) {
      setExportError(errorMessage(err));
      return;
    }
    setDesignId(saved.id);
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 2000);
  };

  /** Asks where to save the file. */
  const saveFile = async (extension: string, dataUrl: string) => {
    const slug = (designName || template.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'template';
    await api.saveMedia(`${slug}-${format}.${extension}`, dataUrl);
  };

  const handleDownload = async () => {
    if (exporting) return;
    setExporting(true);
    setExportError(null);
    try {
      await saveFile('png', await renderCover({ templateId: template.id, format, outputFormat: 'png', content }));
    } catch (err) {
      setExportError(errorMessage(err));
    } finally {
      setExporting(false);
    }
  };

  const handleAnimatedExport = async (outputFormat: AnimatedOutputFormat) => {
    if (exporting || !isAnimated) return;
    setExportMenuOpen(false);
    setExporting(true);
    setExportError(null);
    setExportProgress({
      phase: 'preparing',
      percent: 2,
      currentFrame: 0,
      totalFrames: 1,
      label: `Preparing ${outputFormat.toUpperCase()} render...`,
    });
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const file = await renderCover(
        { templateId: template.id, format, outputFormat, content },
        { signal: controller.signal, onProgress: setExportProgress }
      );
      await saveFile(outputFormat, file);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setExportError('Export cancelled.');
      } else {
        setExportError(errorMessage(err));
      }
    } finally {
      abortRef.current = null;
      setExporting(false);
      setExportProgress(null);
    }
  };

  const handleCancelExport = () => {
    abortRef.current?.abort();
  };

  const isModified = useMemo(() => {
    return Object.keys(template.defaultContent).some(
      k => (content[k] ?? '') !== (template.defaultContent[k] ?? '')
    );
  }, [content, template.defaultContent]);

  return (
    <div className="fixed inset-0 flex flex-col bg-gray-50 overflow-hidden">
      {/* Top Toolbar */}
      <header className="h-14 bg-white border-b border-gray-200 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0 z-20">
        {/* Left: Back + Editable Design Name */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100 transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
            <span className="hidden sm:inline">Templates</span>
          </button>

          <div className="h-5 w-px bg-gray-200 shrink-0" />

          <div className="flex flex-col min-w-[140px]">
            <input
              type="text"
              value={designName}
              onChange={e => setDesignName(e.target.value.slice(0, 48))}
              aria-label="Design title"
              className="text-sm font-semibold text-gray-900 bg-transparent border border-transparent hover:border-gray-200 focus:border-blue-500 focus:bg-white rounded px-1.5 py-0.5 focus:outline-none truncate w-[170px] sm:w-[230px]"
            />
          </div>
        </div>

        {/* Center: Format Selector */}
        <div className="hidden md:flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
          {template.supportedFormats.map(fmt => {
            const fSpec = FORMAT_SPECS[fmt];
            const active = fmt === format;
            return (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormat(fmt)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
                  active
                    ? 'bg-white text-gray-900 shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <span>{fSpec.shortLabel}</span>
                <span className="text-[10px] text-gray-400 tabular-nums">
                  {fSpec.width}×{fSpec.height}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Reset, Save, Download */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleReset}
            disabled={!isModified && format === template.defaultFormat}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            title="Reset all fields to template defaults"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.75} />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              justSaved
                ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
            }`}
          >
            {justSaved ? (
              <>
                <Check className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Save className="w-3.5 h-3.5" strokeWidth={1.75} />
                <span>Save</span>
              </>
            )}
          </button>

          {isAnimated ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setExportMenuOpen(prev => !prev)}
                disabled={exporting}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60 transition-colors"
              >
                {exporting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>{exportProgress ? `${exportProgress.percent}%` : 'Rendering...'}</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>Export</span>
                  </>
                )}
              </button>

              {exportMenuOpen && !exporting && (
                <div className="absolute right-0 mt-2 w-60 bg-white rounded-xl shadow-xl border border-gray-200 py-1.5 z-40">
                  <button
                    type="button"
                    onClick={() => handleAnimatedExport('mp4')}
                    className="w-full px-3.5 py-2.5 text-left hover:bg-gray-50 flex items-start gap-2.5"
                  >
                    <Film className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-gray-900">MP4 Video (H.264)</div>
                      <div className="text-[11px] text-gray-500">
                        {spec.width}×{spec.height} · 30 FPS · Silent
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAnimatedExport('gif')}
                    className="w-full px-3.5 py-2.5 text-left hover:bg-gray-50 flex items-start gap-2.5"
                  >
                    <Sparkles className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-gray-900">Animated GIF</div>
                      <div className="text-[11px] text-gray-500">Looping web & blog cover</div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAnimatedExport('png')}
                    className="w-full px-3.5 py-2.5 text-left hover:bg-gray-50 flex items-start gap-2.5 border-t border-gray-100 mt-1 pt-2"
                  >
                    <FileImage className="w-4 h-4 text-gray-500 mt-0.5 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-gray-900">Static PNG Poster</div>
                      <div className="text-[11px] text-gray-500">High-res hero still frame</div>
                    </div>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={handleDownload}
              disabled={exporting}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60 transition-colors"
            >
              {exporting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Exporting...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" strokeWidth={2} />
                  <span>Download PNG</span>
                </>
              )}
            </button>
          )}
        </div>
      </header>

      {/* Main Studio Body */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
        {/* Left Panel: Schema-Driven Editable Properties */}
        <aside className="w-full md:w-[320px] lg:w-[360px] xl:w-[390px] bg-white border-b md:border-b-0 md:border-r border-gray-200 overflow-y-auto shrink-0 max-h-[42vh] md:max-h-none">
          <div className="p-5 space-y-6">
            {/* Mobile Format Selector */}
            <div className="md:hidden">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-2">
                Output Format
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {template.supportedFormats.map(fmt => {
                  const fSpec = FORMAT_SPECS[fmt];
                  const active = fmt === format;
                  return (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setFormat(fmt)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium border text-left transition-colors ${
                        active
                          ? 'bg-gray-900 text-white border-gray-900'
                          : 'bg-white text-gray-700 border-gray-200'
                      }`}
                    >
                      <div>{fSpec.label}</div>
                      <div className={`text-[10px] tabular-nums ${active ? 'text-gray-300' : 'text-gray-400'}`}>
                        {fSpec.width} × {fSpec.height}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {groupedFields.map(([group, fields]) => (
              <div key={group} className="space-y-4">
                <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                  <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    {GROUP_META[group].title}
                  </h3>
                </div>

                {fields.map(field => {
                  const value = content[field.key] ?? '';

                  if (field.type === 'text' || field.type === 'stat') {
                    const overNear =
                      field.maxLength && value.length >= Math.floor(field.maxLength * 0.9);
                    return (
                      <div key={field.key}>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor={`field-${field.key}`}
                            className="text-xs font-medium text-gray-700"
                          >
                            {field.label}
                          </label>
                          {field.maxLength && (
                            <span
                              className={`text-[10px] tabular-nums ${
                                overNear ? 'text-amber-600 font-medium' : 'text-gray-400'
                              }`}
                            >
                              {value.length}/{field.maxLength}
                            </span>
                          )}
                        </div>
                        <input
                          id={`field-${field.key}`}
                          type="text"
                          value={value}
                          maxLength={field.maxLength}
                          placeholder={field.placeholder}
                          onChange={e => updateField(field.key, e.target.value, field.maxLength)}
                          className={`w-full px-3 py-2 text-sm bg-gray-50/70 focus:bg-white border border-gray-200 rounded-lg text-gray-900 focus:border-blue-500 focus:outline-none transition-colors ${
                            field.type === 'stat' ? 'font-semibold tabular-nums' : ''
                          }`}
                        />
                      </div>
                    );
                  }

                  if (field.type === 'textarea') {
                    const overNear =
                      field.maxLength && value.length >= Math.floor(field.maxLength * 0.9);
                    return (
                      <div key={field.key}>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor={`field-${field.key}`}
                            className="text-xs font-medium text-gray-700"
                          >
                            {field.label}
                          </label>
                          {field.maxLength && (
                            <span
                              className={`text-[10px] tabular-nums ${
                                overNear ? 'text-amber-600 font-medium' : 'text-gray-400'
                              }`}
                            >
                              {value.length}/{field.maxLength}
                            </span>
                          )}
                        </div>
                        <textarea
                          id={`field-${field.key}`}
                          rows={3}
                          value={value}
                          maxLength={field.maxLength}
                          placeholder={field.placeholder}
                          onChange={e => updateField(field.key, e.target.value, field.maxLength)}
                          className="w-full px-3 py-2 text-sm bg-gray-50/70 focus:bg-white border border-gray-200 rounded-lg text-gray-900 focus:border-blue-500 focus:outline-none transition-colors resize-none leading-relaxed"
                        />
                      </div>
                    );
                  }

                  if (field.type === 'image') {
                    const isClearable = field.key === 'logoUrl' || field.key === 'artworkUrl';
                    return (
                      <div key={field.key} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-medium text-gray-700">{field.label}</label>
                          {isClearable && value && (
                            <button
                              type="button"
                              onClick={() => updateField(field.key, '')}
                              className="text-[11px] text-gray-500 hover:text-rose-600 inline-flex items-center gap-1"
                            >
                              <X className="w-3 h-3" />
                              {field.key === 'artworkUrl' ? 'Restore original' : 'Remove'}
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-2.5">
                          <div className="w-12 h-12 rounded-lg border border-gray-200 bg-gray-100 overflow-hidden shrink-0 flex items-center justify-center">
                            {value ? (
                              <img src={value} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <ImageIcon className="w-4 h-4 text-gray-400" />
                            )}
                          </div>
                          <label className="flex-1 cursor-pointer inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border border-dashed border-gray-300 bg-gray-50/60 hover:bg-gray-100 text-xs font-medium text-gray-700 transition-colors">
                            <Upload className="w-3.5 h-3.5 text-gray-500" />
                            <span>{value ? 'Replace image' : 'Upload image'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={e =>
                                handleImageUpload(field.key, e.target.files?.[0] || null)
                              }
                            />
                          </label>
                        </div>

                        {/* Curated Studio Photo Presets */}
                        {field.imagePresets && field.imagePresets.length > 0 && (
                          <div className="grid grid-cols-5 gap-1.5 pt-1">
                            {field.imagePresets.map(preset => {
                              const selected = value === preset.url;
                              return (
                                <button
                                  key={preset.url}
                                  type="button"
                                  onClick={() => updateField(field.key, preset.url)}
                                  title={preset.label}
                                  className={`relative aspect-square rounded-md overflow-hidden border-2 transition-all ${
                                    selected
                                      ? 'border-blue-600 ring-2 ring-blue-100'
                                      : 'border-transparent hover:border-gray-300'
                                  }`}
                                >
                                  <img
                                    src={preset.url}
                                    alt={preset.label}
                                    className="w-full h-full object-cover"
                                  />
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  }

                  if (field.type === 'toggle') {
                    const enabled = value !== 'false' && value !== '';
                    return (
                      <div key={field.key} className="flex items-center justify-between gap-3 py-0.5">
                        <div>
                          <label className="text-xs font-medium text-gray-700">{field.label}</label>
                          {field.helperText && (
                            <p className="text-[11px] text-gray-400 mt-0.5">{field.helperText}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={enabled}
                          onClick={() => updateField(field.key, enabled ? 'false' : 'true')}
                          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                            enabled ? 'bg-gray-900' : 'bg-gray-200'
                          }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
                              enabled ? 'translate-x-4.5' : 'translate-x-0.5'
                            }`}
                          />
                        </button>
                      </div>
                    );
                  }

                  if (field.type === 'select' && field.options && field.options.length > 0) {
                    return (
                      <div key={field.key} className="space-y-2">
                        <label className="text-xs font-medium text-gray-700 block">{field.label}</label>
                        <div className="grid grid-cols-1 gap-1.5">
                          {field.options.map(opt => {
                            const active = value === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() =>
                                  setContent(prev => ({
                                    ...prev,
                                    [field.key]: opt.value,
                                    ...(opt.recommendedValues || {}),
                                  }))
                                }
                                className={`flex items-center justify-between px-3 py-2 rounded-lg border text-left transition-all ${
                                  active
                                    ? 'border-gray-900 bg-gray-50 text-gray-900 ring-1 ring-gray-900/10'
                                    : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                                }`}
                              >
                                <span className="text-xs font-medium">{opt.label}</span>
                                {opt.swatches && opt.swatches.length > 0 && (
                                  <span className="flex items-center -space-x-1">
                                    {opt.swatches.map((hex, i) => (
                                      <span
                                        key={`${opt.value}-${i}`}
                                        className="w-4 h-4 rounded-full border border-white shadow-xs"
                                        style={{ backgroundColor: hex }}
                                      />
                                    ))}
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    );
                  }

                  if (field.type === 'color') {
                    return (
                      <div key={field.key} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-medium text-gray-700">{field.label}</label>
                          <span className="text-[11px] font-mono text-gray-400 uppercase">
                            {value}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap">
                          {(field.swatches || []).map(hex => {
                            const active = value.toLowerCase() === hex.toLowerCase();
                            return (
                              <button
                                key={hex}
                                type="button"
                                onClick={() => updateField(field.key, hex)}
                                title={hex}
                                className={`w-7 h-7 rounded-full border transition-transform ${
                                  active
                                    ? 'ring-2 ring-offset-2 ring-blue-600 scale-105 border-black/15'
                                    : 'border-black/15 hover:scale-105'
                                }`}
                                style={{ backgroundColor: hex }}
                              />
                            );
                          })}
                          {field.allowCustomColor !== false && (
                            <label
                              title="Custom color"
                              className="w-7 h-7 rounded-full border border-gray-300 bg-white flex items-center justify-center cursor-pointer overflow-hidden relative hover:border-gray-400"
                            >
                              <input
                                type="color"
                                value={value.startsWith('#') ? value : '#2563eb'}
                                onChange={e => updateField(field.key, e.target.value)}
                                className="opacity-0 absolute inset-0 cursor-pointer w-full h-full"
                              />
                              <span
                                className="w-4 h-4 rounded-full border border-black/10"
                                style={{
                                  background:
                                    'conic-gradient(#ef4444, #f59e0b, #10b981, #3b82f6, #8b5cf6, #ef4444)',
                                }}
                              />
                            </label>
                          )}
                        </div>
                      </div>
                    );
                  }

                  return null;
                })}
              </div>
            ))}
          </div>
        </aside>

        {/* Center Canvas Stage */}
        <section className="flex-1 bg-[#e9ecf0] relative flex flex-col min-w-0 min-h-0">
          {exportProgress && (
            <div className="mx-6 mt-4 px-4 py-3 rounded-xl bg-white border border-blue-200 shadow-xs space-y-2">
              <div className="flex items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-2 font-medium text-gray-800">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                  <span>{exportProgress.label}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="tabular-nums font-semibold text-blue-700">
                    {exportProgress.percent}%
                  </span>
                  <button
                    type="button"
                    onClick={handleCancelExport}
                    className="px-2 py-0.5 rounded bg-gray-100 hover:bg-rose-50 hover:text-rose-700 text-gray-600 text-[11px] font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
              <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 transition-all duration-150"
                  style={{ width: `${exportProgress.percent}%` }}
                />
              </div>
            </div>
          )}

          {exportError && (
            <div className="mx-6 mt-4 px-4 py-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
              <span>{exportError}</span>
              <button type="button" onClick={() => setExportError(null)}>
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="flex-1 min-h-0 p-6 sm:p-8 lg:p-10 flex flex-col items-center justify-center gap-4">
            <div className="flex-1 w-full min-h-0 flex items-center justify-center">
              {isAnimated ? (
                <AnimatedStagePlayer
                  template={template}
                  format={format}
                  content={content}
                  isPlaying={isPlaying}
                  currentTime={currentTime}
                  onTimeChange={setCurrentTime}
                  onPlayingChange={setIsPlaying}
                />
              ) : (
                <TemplateStage
                  template={template}
                  format={format}
                  content={content}
                  fitMode="contain"
                />
              )}
            </div>

            {isAnimated && template.animation && (
              <PlaybackControlsBar
                duration={template.animation.duration}
                fps={template.animation.fps}
                seamlessLoop={template.animation.seamlessLoop}
                isPlaying={isPlaying}
                currentTime={currentTime}
                onTogglePlay={() => setIsPlaying(p => !p)}
                onRestart={() => {
                  setCurrentTime(0);
                  setIsPlaying(true);
                }}
                onScrub={t => {
                  setIsPlaying(false);
                  setCurrentTime(t);
                }}
              />
            )}
          </div>

          {/* Subtle Bottom Dimension Bar */}
          <div className="h-10 px-6 border-t border-gray-200/80 bg-white/75 backdrop-blur-xs flex items-center justify-between text-[11px] text-gray-500 shrink-0">
            <div className="flex items-center gap-2">
              <span className="font-medium text-gray-700">{template.category}</span>
              <span>·</span>
              <span>
                {isAnimated && template.animation
                  ? `Deterministic motion · ${template.animation.duration}s @ ${template.animation.fps} FPS`
                  : 'Layout & spacing locked to brand system'}
              </span>
            </div>
            <div className="tabular-nums font-medium text-gray-700">
              {spec.label} · {spec.width} × {spec.height} px ({spec.ratioLabel})
            </div>
          </div>
        </section>
      </div>

    </div>
  );
};
