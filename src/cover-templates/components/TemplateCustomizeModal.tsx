import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  RotateCcw,
  LayoutGrid,
  X,
  Check,
  Upload,
  Loader2,
  Image as ImageIcon,
  Bookmark,
  Sparkles,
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
import { api, errorMessage, type CliStatus, type CoverPost } from '../../api';
import { loadAgents, rememberAgent, type CoverDesign } from '../../coverDesign';
import { platformSpec } from '../channels';
import { hasAiFields, writeTexts } from '../utils/covers';
import type { AnimatedExportProgress } from '../utils/exportAnimated';
import { readPicture } from '../utils/files';
import { renderCover } from '../utils/renderCover';
import { AnimatedStagePlayer, PlaybackControlsBar } from './AnimatedTemplatePlayer';

interface TemplateCustomizeModalProps {
  template: TemplateDefinition;
  initialFormat: TemplateFormat;
  initialContent?: TemplateContent;
  initialOutputFormat?: AnimatedOutputFormat;
  platform: string;
  /** What the AI writes the texts from. */
  post: CoverPost;
  /** Starts writing right away, for a template that was just picked. */
  autoWrite: boolean;
  onChangeTemplate: () => void;
  onCancel: () => void;
  onApplyToPost: (image: string, design: CoverDesign) => Promise<void>;
  onSaveTemplateForReuse: (design: SavedTemplateDesign) => Promise<void>;
}

const GROUP_META: Record<FieldGroup, { title: string; order: number }> = {
  content: { title: 'Text & Copy', order: 1 },
  metrics: { title: 'Statistics & Values', order: 2 },
  author: { title: 'Author & Attribution', order: 3 },
  media: { title: 'Visual Assets', order: 4 },
  style: { title: 'Palette & Accent', order: 5 },
};

export const TemplateCustomizeModal: React.FC<TemplateCustomizeModalProps> = ({
  template,
  initialFormat,
  initialContent,
  initialOutputFormat,
  platform,
  post,
  autoWrite,
  onChangeTemplate,
  onCancel,
  onApplyToPost,
  onSaveTemplateForReuse,
}) => {
  const channelSpec = platformSpec(platform);
  const isAnimated = template.templateType === 'animated' && Boolean(template.animation);

  // Formats supported by this template, prioritizing channel-compatible formats first
  const selectableFormats = useMemo(() => {
    const channelMatch = template.supportedFormats.filter(f =>
      channelSpec.supportedFormats.includes(f)
    );
    return channelMatch.length > 0 ? channelMatch : template.supportedFormats;
  }, [template.supportedFormats, channelSpec.supportedFormats]);

  const safeInitialFormat = selectableFormats.includes(initialFormat)
    ? initialFormat
    : selectableFormats[0];

  const [format, setFormat] = useState<TemplateFormat>(safeInitialFormat);
  const [outputFormat, setOutputFormat] = useState<AnimatedOutputFormat>(
    !isAnimated
      ? 'png'
      : initialOutputFormat && channelSpec.animatedOutputs.includes(initialOutputFormat)
      ? initialOutputFormat
      : channelSpec.defaultAnimatedFormat
  );
  const [content, setContent] = useState<TemplateContent>(() => ({
    ...template.defaultContent,
    ...(initialContent || {}),
  }));
  const [applying, setApplying] = useState(false);
  const [renderProgress, setRenderProgress] = useState<AnimatedExportProgress | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savedForReuse, setSavedForReuse] = useState(false);

  // Playback preview state for animated templates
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

  /* AI texts. A field the user already changed keeps their words. */
  const touched = useRef(new Set<string>());
  const [agents, setAgents] = useState<CliStatus[]>([]);
  const [agentId, setAgentId] = useState('');
  const [writing, setWriting] = useState(false);
  const writingRef = useRef(false);
  const canWrite = hasAiFields(template);

  const write = async (provider: string) => {
    if (writingRef.current) return;
    writingRef.current = true;
    setWriting(true);
    setError(null);
    try {
      const texts = await writeTexts(template, post, provider);
      if (!writingRef.current) return; // stopped, or closed
      const untouched = Object.entries(texts).filter(([key]) => !touched.current.has(key));
      setContent(prev => ({ ...prev, ...Object.fromEntries(untouched) }));
    } catch (err) {
      if (writingRef.current) setError(errorMessage(err));
    } finally {
      writingRef.current = false;
      setWriting(false);
    }
  };

  const stopWriting = () => {
    if (!writingRef.current) return;
    writingRef.current = false;
    setWriting(false);
    void api.cancelPlan();
  };

  useEffect(() => {
    if (!canWrite) return;
    let gone = false;
    void loadAgents()
      .then(({ installed, picked }) => {
        if (gone) return;
        setAgents(installed);
        setAgentId(picked);
        if (autoWrite && picked) void write(picked);
      })
      .catch(() => {});
    return () => {
      gone = true;
      stopWriting();
    };
  }, []);

  // Escape must not reach the app's dialog under this one.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') e.stopPropagation();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  const updateField = (key: string, value: string, maxLength?: number) => {
    touched.current.add(key);
    const bounded = maxLength ? value.slice(0, maxLength) : value;
    setContent(prev => ({ ...prev, [key]: bounded }));
  };

  const handleImageUpload = (key: string, file: File | null) => {
    if (!file) return;
    readPicture(file)
      .then(picture => setContent(prev => ({ ...prev, [key]: picture })))
      .catch(err => setError(errorMessage(err)));
  };

  const handleReset = () => {
    stopWriting();
    touched.current.clear();
    setContent({ ...template.defaultContent });
    setFormat(safeInitialFormat);
  };

  const handleSaveReuse = async () => {
    setError(null);
    try {
      await onSaveTemplateForReuse({
      id: `saved-${Date.now()}`,
      templateId: template.id,
      name: `${template.name} (${channelSpec.name})`,
      format,
      content: { ...content },
      updatedAt: new Date().toISOString(),
      });
    } catch (err) {
      setError(errorMessage(err));
      return;
    }
    setSavedForReuse(true);
    window.setTimeout(() => setSavedForReuse(false), 2000);
  };

  const handleApply = async () => {
    if (applying) return;
    stopWriting();
    setApplying(true);
    setError(null);
    const controller = new AbortController();
    abortRef.current = controller;
    const design = { templateId: template.id, templateName: template.name, format, outputFormat, content: { ...content } };
    try {
      const image = await renderCover(design, { signal: controller.signal, onProgress: setRenderProgress });
      await onApplyToPost(image, design);
    } catch (err) {
      setError(err instanceof DOMException && err.name === 'AbortError' ? 'Stopped.' : errorMessage(err));
    } finally {
      abortRef.current = null;
      setApplying(false);
      setRenderProgress(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/65 backdrop-blur-[2px] p-2 sm:p-5">
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Customize ${template.name}`}
        className="w-full max-w-[1440px] h-[92vh] bg-white rounded-xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden"
      >
        {/* Top Toolbar */}
        <header className="h-14 px-4 sm:px-5 border-b border-gray-200 bg-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="min-w-0">
              <div className="text-sm font-semibold text-gray-900 truncate">{template.name}</div>
              <div className="text-[11px] text-gray-500">
                {channelSpec.name} · {channelSpec.visualLabel}
              </div>
            </div>

            <div className="h-5 w-px bg-gray-200 hidden sm:block" />

            <button
              type="button"
              onClick={onChangeTemplate}
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-gray-700 hover:bg-gray-100 border border-gray-200"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-gray-500" />
              <span>Change Template</span>
            </button>
          </div>

          {/* Supported Aspect Ratio Selector */}
          <div className="hidden md:flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
            {selectableFormats.map(fmt => {
              const fSpec = FORMAT_SPECS[fmt];
              const active = fmt === format;
              return (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setFormat(fmt)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium flex items-center gap-1.5 ${
                    active ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-600 hover:text-gray-900'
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

          {/* Actions: Reset, Save for reuse, Cancel, Apply to Post */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
              title="Reset to Default"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">Reset to Default</span>
            </button>

            <button
              type="button"
              onClick={handleSaveReuse}
              className={`hidden xl:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium border ${
                savedForReuse
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
              title="Save customized template to library for future reuse"
            >
              {savedForReuse ? <Check className="w-3.5 h-3.5" /> : <Bookmark className="w-3.5 h-3.5" />}
              <span>{savedForReuse ? 'Saved' : 'Save Template'}</span>
            </button>

            <button
              type="button"
              onClick={onCancel}
              disabled={applying}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleApply}
              disabled={applying}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60"
            >
              {applying ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>
                    {renderProgress
                      ? `Rendering ${renderProgress.percent}%`
                      : isAnimated
                      ? `Rendering ${outputFormat.toUpperCase()}...`
                      : 'Rendering PNG...'}
                  </span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                  <span>Apply to Post</span>
                </>
              )}
            </button>
          </div>
        </header>

        {/* Focused Studio Body */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden">
          {/* Left Settings Panel: ONLY template's editable fields */}
          <aside className="w-full md:w-[340px] lg:w-[375px] bg-white border-b md:border-b-0 md:border-r border-gray-200 overflow-y-auto shrink-0 max-h-[40vh] md:max-h-none">
            <div className="p-5 space-y-6">
              {/* Mobile format switcher */}
              <div className="md:hidden">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-2">
                  Format
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectableFormats.map(fmt => (
                    <button
                      key={fmt}
                      type="button"
                      onClick={() => setFormat(fmt)}
                      className={`px-3 py-1.5 rounded-md text-xs font-medium border ${
                        fmt === format
                          ? 'bg-gray-900 text-white border-gray-900'
                          : 'bg-white text-gray-700 border-gray-200'
                      }`}
                    >
                      {FORMAT_SPECS[fmt].label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Channel-Specific Delivery Format Selector for Animated Templates */}
              {isAnimated && (
                <div className="space-y-2 pb-4 border-b border-gray-100">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                    Output Media ({channelSpec.name})
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(
                      [
                        { id: 'mp4', label: 'MP4 Video', sub: 'No sound' },
                        { id: 'gif', label: 'GIF Loop', sub: 'Animated' },
                        { id: 'png', label: 'PNG Poster', sub: 'Still frame' },
                      ] as const
                    ).filter(opt => channelSpec.animatedOutputs.includes(opt.id)).map(opt => {
                      const active = outputFormat === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={applying}
                          onClick={() => setOutputFormat(opt.id)}
                          className={`px-2 py-2 rounded-lg text-left border transition-colors ${
                            active
                              ? 'bg-blue-50 border-blue-500 text-blue-800'
                              : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                          }`}
                        >
                          <div className="text-[11px] font-semibold leading-tight">{opt.label}</div>
                          <div className="text-[10px] opacity-75 mt-0.5">{opt.sub}</div>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[11px] text-gray-500 leading-snug">
                    {channelSpec.mediaNote}
                  </p>
                </div>
              )}

              {canWrite && (
                <div className="rounded-lg border border-blue-100 bg-blue-50/60 p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-800">
                      {writing ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                      )}
                      <span role="status">{writing ? 'Writing the texts…' : 'Texts written by AI'}</span>
                    </span>
                    {agents.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          if (writing) return stopWriting();
                          touched.current.clear();
                          void write(agentId);
                        }}
                        className="text-xs font-medium text-blue-600 hover:text-blue-700"
                      >
                        {writing ? 'Stop' : 'Write again'}
                      </button>
                    )}
                  </div>
                  {agents.length > 0 ? (
                    <select
                      value={agentId}
                      disabled={writing}
                      aria-label="AI agent"
                      onChange={e => {
                        setAgentId(e.target.value);
                        rememberAgent(e.target.value);
                      }}
                      className="w-full px-2 py-1.5 text-xs bg-white border border-gray-200 rounded-md"
                    >
                      {agents.map(agent => (
                        <option key={agent.id} value={agent.id}>
                          {agent.name}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <p className="text-[11px] text-gray-500 leading-snug">
                      No AI agent found. Set one up in Settings, or write the texts below.
                    </p>
                  )}
                </div>
              )}

              {groupedFields.map(([group, fields]) => (
                <div key={group} className="space-y-4">
                  <div className="border-b border-gray-100 pb-1.5">
                    <h3 className="text-[11px] font-semibold uppercase tracking-wider text-gray-400">
                      {GROUP_META[group].title}
                    </h3>
                  </div>

                  {fields.map(field => {
                    const value = content[field.key] ?? '';

                    if (field.type === 'text' || field.type === 'stat') {
                      return (
                        <div key={field.key}>
                          <div className="flex items-center justify-between mb-1">
                            <label
                              htmlFor={`modal-field-${field.key}`}
                              className="text-xs font-medium text-gray-700"
                            >
                              {field.label}
                            </label>
                            {field.maxLength && (
                              <span className="text-[10px] tabular-nums text-gray-400">
                                {value.length}/{field.maxLength}
                              </span>
                            )}
                          </div>
                          <input
                            id={`modal-field-${field.key}`}
                            type="text"
                            value={value}
                            maxLength={field.maxLength}
                            onChange={e => updateField(field.key, e.target.value, field.maxLength)}
                            className={`w-full px-3 py-2 text-sm bg-gray-50/70 focus:bg-white border border-gray-200 rounded-lg text-gray-900 focus:border-blue-500 focus:outline-none ${
                              field.type === 'stat' ? 'font-semibold tabular-nums' : ''
                            }`}
                          />
                        </div>
                      );
                    }

                    if (field.type === 'textarea') {
                      return (
                        <div key={field.key}>
                          <div className="flex items-center justify-between mb-1">
                            <label
                              htmlFor={`modal-field-${field.key}`}
                              className="text-xs font-medium text-gray-700"
                            >
                              {field.label}
                            </label>
                            {field.maxLength && (
                              <span className="text-[10px] tabular-nums text-gray-400">
                                {value.length}/{field.maxLength}
                              </span>
                            )}
                          </div>
                          <textarea
                            id={`modal-field-${field.key}`}
                            rows={3}
                            value={value}
                            maxLength={field.maxLength}
                            onChange={e => updateField(field.key, e.target.value, field.maxLength)}
                            className="w-full px-3 py-2 text-sm bg-gray-50/70 focus:bg-white border border-gray-200 rounded-lg text-gray-900 focus:border-blue-500 focus:outline-none resize-none"
                          />
                        </div>
                      );
                    }

                    if (field.type === 'image') {
                      const isClearable =
                        field.key === 'productImage' ||
                        field.key === 'logoUrl' ||
                        field.key === 'artworkUrl';
                      return (
                        <div key={field.key} className="space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="text-xs font-medium text-gray-700">{field.label}</label>
                            {value && isClearable && (
                              <button
                                type="button"
                                onClick={() => updateField(field.key, '')}
                                className="text-[11px] text-gray-500 hover:text-rose-600 inline-flex items-center gap-1"
                              >
                                <X className="w-3 h-3" />{' '}
                                {field.key === 'artworkUrl' ? 'Restore original' : 'Reset'}
                              </button>
                            )}
                          </div>
                          <div className="flex items-center gap-2.5">
                            <div className="w-11 h-11 rounded-lg border border-gray-200 bg-gray-100 overflow-hidden shrink-0 flex items-center justify-center">
                              {value ? (
                                <img src={value} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <ImageIcon className="w-4 h-4 text-gray-400" />
                              )}
                            </div>
                            <label className="flex-1 cursor-pointer inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-dashed border-gray-300 bg-gray-50 hover:bg-gray-100 text-xs font-medium text-gray-700">
                              <Upload className="w-3.5 h-3.5 text-gray-500" />
                              <span>{value ? 'Upload replacement' : 'Upload image'}</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="sr-only"
                                onChange={e => handleImageUpload(field.key, e.target.files?.[0] || null)}
                              />
                            </label>
                          </div>

                          {field.imagePresets && field.imagePresets.length > 0 && (
                            <div className="grid grid-cols-5 gap-1.5 pt-1">
                              {field.imagePresets.map(preset => (
                                <button
                                  key={preset.url}
                                  type="button"
                                  onClick={() => updateField(field.key, preset.url)}
                                  title={preset.label}
                                  className={`aspect-square rounded-md overflow-hidden border-2 ${
                                    value === preset.url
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
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    }

                    if (field.type === 'toggle') {
                      const enabled = value !== 'false' && value !== '';
                      return (
                        <div key={field.key} className="flex items-center justify-between gap-3 py-0.5">
                          <label className="text-xs font-medium text-gray-700">{field.label}</label>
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
                                      ? 'border-gray-900 bg-gray-50 text-gray-900'
                                      : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                                  }`}
                                >
                                  <span className="text-xs font-medium">{opt.label}</span>
                                  {opt.swatches && opt.swatches.length > 0 && (
                                    <span className="flex items-center -space-x-1">
                                      {opt.swatches.map((hex, i) => (
                                        <span
                                          key={`${opt.value}-${i}`}
                                          className="w-3.5 h-3.5 rounded-full border border-white shadow-xs"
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
                            <span className="text-[11px] font-mono text-gray-400 uppercase">{value}</span>
                          </div>
                          <div className="flex items-center gap-2 flex-wrap">
                            {(field.swatches || []).map(hex => (
                              <button
                                key={hex}
                                type="button"
                                onClick={() => updateField(field.key, hex)}
                                title={hex}
                                className={`w-6 h-6 rounded-full border ${
                                  value.toLowerCase() === hex.toLowerCase()
                                    ? 'ring-2 ring-offset-2 ring-blue-600 border-black/15'
                                    : 'border-black/15'
                                }`}
                                style={{ backgroundColor: hex }}
                              />
                            ))}
                            {field.allowCustomColor !== false && (
                              <label className="w-6 h-6 rounded-full border border-gray-300 bg-white flex items-center justify-center cursor-pointer overflow-hidden relative">
                                <input
                                  type="color"
                                  value={value.startsWith('#') ? value : '#2563eb'}
                                  onChange={e => updateField(field.key, e.target.value)}
                                  className="opacity-0 absolute inset-0 cursor-pointer w-full h-full"
                                />
                                <span
                                  className="w-3.5 h-3.5 rounded-full"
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

          {/* Center Large Live Preview */}
          <div className="flex-1 bg-[#e9ecf0] flex flex-col min-w-0 min-h-0">
            {renderProgress && (
              <div className="mx-6 mt-4 px-4 py-3 rounded-xl bg-white border border-blue-200 shadow-xs space-y-2">
                <div className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 font-medium text-gray-800">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600" />
                    <span>{renderProgress.label}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="tabular-nums font-semibold text-blue-700">
                      {renderProgress.percent}%
                    </span>
                    <button
                      type="button"
                      onClick={() => abortRef.current?.abort()}
                      className="px-2 py-0.5 rounded bg-gray-100 hover:bg-rose-50 hover:text-rose-700 text-gray-600 text-[11px] font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
                <div className="h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 transition-all duration-150"
                    style={{ width: `${renderProgress.percent}%` }}
                  />
                </div>
              </div>
            )}

            {error && (
              <div role="alert" className="mx-6 mt-4 px-4 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
                <span>{error}</span>
                <button type="button" onClick={() => setError(null)}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex-1 min-h-0 p-6 sm:p-8 flex flex-col items-center justify-center gap-4">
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
            <div className="h-9 px-5 border-t border-gray-200/80 bg-white/80 flex items-center justify-between text-[11px] text-gray-500 shrink-0">
              <span>
                {isAnimated && template.animation
                  ? `Deterministic motion · ${template.animation.duration}s @ ${template.animation.fps} FPS`
                  : 'Layout & spacing locked to template system'}
              </span>
              <span className="tabular-nums font-medium text-gray-700">
                {spec.label} · {spec.width} × {spec.height} px
              </span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
