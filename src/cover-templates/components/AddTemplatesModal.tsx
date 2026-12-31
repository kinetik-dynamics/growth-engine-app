import { AlertCircle, Check, Download, FileCode2, FolderOpen, Loader2, X } from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { api, errorMessage } from '../../api';
import sample from '../sample-template.html?raw';
import { useTemplates } from '../templates/registry';
import { TemplateStage } from '../templates/TemplateStage';
import { FORMAT_SPECS, type TemplateFormat } from '../templates/types';
import { addCustomTemplate } from '../utils/customTemplates';
import { blobToDataUrl } from '../utils/files';
import { MAX_TEMPLATE_BYTES, readTemplateFile, type TemplateFile } from '../utils/htmlTemplate';
import { INDUSTRIES, STYLES, categoryFor, industriesOf, mergeNames, stylesOf } from '../utils/templateFilters';
import { NamePicker } from './NamePicker';

interface Item {
  key: number;
  file: string;
  html: string;
  /** Missing when the file can't be used; `error` says why. */
  read?: TemplateFile;
  error: string;
  name: string;
  industries: string[];
  styles: string[];
  selected: boolean;
}

interface Source {
  file: string;
  load: () => Promise<string>;
}

let keys = 0;

async function readItem({ file, load }: Source): Promise<Item> {
  const item: Item = { key: ++keys, file, html: '', error: '', name: file, industries: [], styles: [], selected: false };
  try {
    const html = await load();
    const read = readTemplateFile(html);
    const name = read.template.name || file.replace(/\.html?$/i, '').slice(0, 48);
    return { ...item, html, read, name, industries: industriesOf(read.template), styles: stylesOf(read.template), selected: true };
  } catch (err) {
    return { ...item, error: errorMessage(err) };
  }
}

const SECONDARY = 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-60';
const INPUT = 'w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg text-gray-900 focus:border-blue-500 focus:outline-none';

/** Adds HTML files as templates: pick some or a whole folder, look at each, leave out what isn't wanted. */
export const AddTemplatesModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const existing = useTemplates();
  const [items, setItems] = useState<Item[]>([]);
  const [currentKey, setCurrentKey] = useState(0);
  const [format, setFormat] = useState<TemplateFormat>('square');
  const [error, setError] = useState('');
  /** What is going on, such as "Reading 3 of 12". */
  const [busy, setBusy] = useState('');
  const [importing, setImporting] = useState(false);
  /** Names typed here, offered for every file that was picked. */
  const [newIndustries, setNewIndustries] = useState<string[]>([]);
  const [newStyles, setNewStyles] = useState<string[]>([]);
  const closed = useRef(false);

  useEffect(() => {
    closed.current = false;
    return () => {
      closed.current = true;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      if (!importing) onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose, importing]);

  const current = items.find(item => item.key === currentKey) ?? items[0];
  const template = current?.read?.template;
  const shownFormat = template && !template.supportedFormats.includes(format) ? template.defaultFormat : format;
  const usable = items.filter(item => item.read);
  const selected = usable.filter(item => item.selected);
  const many = items.length > 1;
  const isTaken = (item: Item) => existing.some(other => other.custom && other.name === item.name.trim());

  const industryNames = useMemo(() => mergeNames(INDUSTRIES, [...existing.flatMap(industriesOf), ...newIndustries]), [existing, newIndustries]);
  const styleNames = useMemo(() => mergeNames(STYLES, [...existing.flatMap(stylesOf), ...newStyles]), [existing, newStyles]);

  const change = (key: number, changes: Partial<Item>) => setItems(all => all.map(item => (item.key === key ? { ...item, ...changes } : item)));

  const read = async (sources: Source[]) => {
    const sorted = [...sources].sort((a, b) => a.file.localeCompare(b.file, undefined, { numeric: true }));
    const found: Item[] = [];
    for (const [index, source] of sorted.entries()) {
      setBusy(`Reading ${index + 1} of ${sorted.length}`);
      found.push(await readItem(source));
      // Lets the progress show: reading a file takes the browser's whole attention.
      await new Promise(resolve => setTimeout(resolve));
      if (closed.current) return;
    }
    setBusy('');
    setItems(found);
    const first = found.find(item => item.read) ?? found[0];
    setCurrentKey(first.key);
    if (first.read) setFormat(first.read.template.defaultFormat);
  };

  const pickFiles = (files: File[]) => {
    if (!files.length) return;
    setError('');
    void read(
      files.map(file => ({
        file: file.name,
        load: async () => {
          if (!/\.html?$/i.test(file.name)) throw new Error('Pick an .html file.');
          if (file.size > MAX_TEMPLATE_BYTES) throw new Error('The file is larger than 8 MB. Use smaller pictures in it.');
          return file.text();
        },
      }))
    );
  };

  const pickFolder = async () => {
    setError('');
    try {
      const paths = await api.pickTemplateFolder();
      if (!paths) return;
      if (!paths.length) throw new Error('There are no .html files in this folder. Files in folders inside it are not looked at.');
      await read(paths.map(path => ({ file: path.split(/[\\/]/).pop()!, load: () => api.readTemplateFile(path) })));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !selected.length) return;
    const unnamed = selected.find(item => !item.name.trim());
    if (unnamed) {
      setCurrentKey(unnamed.key);
      return setError(`Give the template from ${unnamed.file} a name.`);
    }
    setError('');
    setImporting(true);
    let failed = 0;
    // The newest comes first in the gallery, so the last one goes in first.
    for (const [index, item] of [...selected].reverse().entries()) {
      setBusy(`Importing ${index + 1} of ${selected.length}`);
      try {
        await addCustomTemplate({
          name: item.name.trim(),
          category: categoryFor(item.read!.template, item.styles),
          industries: item.industries,
          styles: item.styles,
          html: item.html,
        });
        setItems(all => all.filter(other => other.key !== item.key));
      } catch (err) {
        failed++;
        change(item.key, { error: errorMessage(err) });
      }
    }
    setBusy('');
    setImporting(false);
    if (!failed) return onClose();
    setError(`${failed} of ${selected.length} templates couldn't be added. They are still in the list.`);
  };

  const downloadSample = () =>
    blobToDataUrl(new Blob([sample], { type: 'text/html' }))
      .then(file => api.saveMedia('sample-template.html', file))
      .catch(err => setError(errorMessage(err)));

  const fileInput = (
    <input
      type="file"
      accept=".html,.htm"
      multiple
      disabled={!!busy}
      className="sr-only"
      onChange={e => {
        pickFiles([...(e.target.files ?? [])]);
        e.target.value = ''; // the same file can be picked again after a fix
      }}
    />
  );

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-950/60 backdrop-blur-[2px] p-4 sm:p-8" onClick={() => !importing && onClose()}>
      <form
        role="dialog"
        aria-modal="true"
        aria-label="Add templates"
        className={`w-full ${!current ? 'max-w-lg' : many ? 'max-w-7xl h-[88vh]' : 'max-w-5xl h-[86vh]'} bg-white rounded-xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden`}
        onClick={e => e.stopPropagation()}
        onSubmit={save}
      >
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between gap-4 shrink-0">
          <h2 className="text-base font-semibold text-gray-900 tracking-tight">Add templates</h2>
          <button type="button" onClick={onClose} disabled={importing} aria-label="Close" className="p-2 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 disabled:opacity-40">
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div role="alert" className="mx-6 my-4 px-4 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs shrink-0">
            {error}
          </div>
        )}

        {!current ? (
          <div className="p-6 space-y-4">
            {busy ? (
              <div role="status" className="flex items-center justify-center gap-2 py-16 text-sm text-gray-600">
                <Loader2 className="w-4 h-4 animate-spin text-blue-600" /> {busy}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <label className="cursor-pointer flex flex-col items-center gap-2 px-4 py-9 rounded-xl border border-dashed border-gray-300 bg-gray-50/60 hover:bg-gray-100 focus-within:border-blue-500 text-center transition-colors">
                  <FileCode2 className="w-7 h-7 text-gray-400" strokeWidth={1.5} />
                  <span className="text-sm font-medium text-gray-900">Pick HTML files</span>
                  <span className="text-xs text-gray-500">One or more, up to 8 MB each</span>
                  {fileInput}
                </label>
                <button type="button" onClick={pickFolder} className="flex flex-col items-center gap-2 px-4 py-9 rounded-xl border border-dashed border-gray-300 bg-gray-50/60 hover:bg-gray-100 text-center transition-colors">
                  <FolderOpen className="w-7 h-7 text-gray-400" strokeWidth={1.5} />
                  <span className="text-sm font-medium text-gray-900">Pick a folder</span>
                  <span className="text-xs text-gray-500">All HTML files in it</span>
                </button>
              </div>
            )}
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs text-gray-500">New to this? The sample explains the format.</p>
              <button type="button" onClick={downloadSample} className={`shrink-0 ${SECONDARY}`}>
                <Download className="w-3.5 h-3.5" /> Download sample
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 min-h-0 flex">
            {many && (
              <aside className="w-[230px] shrink-0 border-r border-gray-200 flex flex-col min-h-0">
                <label className="px-4 py-3 border-b border-gray-200 flex items-center gap-2.5 text-xs font-medium text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    disabled={!!busy || !usable.length}
                    checked={usable.length > 0 && selected.length === usable.length}
                    ref={box => {
                      if (box) box.indeterminate = selected.length > 0 && selected.length < usable.length;
                    }}
                    onChange={e => {
                      const all = e.target.checked;
                      setItems(list => list.map(item => ({ ...item, selected: all && !!item.read })));
                    }}
                    className="w-4 h-4 accent-blue-600"
                  />
                  <span>{selected.length} of {items.length} selected</span>
                </label>
                <ul className="flex-1 overflow-y-auto p-3 space-y-3">
                  {items.map(item => (
                    <li key={item.key} className="relative">
                      <button
                        type="button"
                        aria-current={item.key === current.key}
                        onClick={() => setCurrentKey(item.key)}
                        className={`w-full text-left rounded-lg border p-2 transition-colors ${item.key === current.key ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'border-gray-200 bg-white hover:bg-gray-50'}`}
                      >
                        <div className={`h-32 rounded-md bg-[#eceff3] p-1.5 ${item.selected || !item.read ? '' : 'opacity-40'}`}>
                          {item.read ? (
                            <TemplateStage template={item.read.template} format={item.read.template.defaultFormat} content={item.read.template.defaultContent} fitMode="contain" />
                          ) : (
                            <div className="h-full flex items-center justify-center"><AlertCircle className="w-6 h-6 text-rose-500" strokeWidth={1.5} /></div>
                          )}
                        </div>
                        <div className="mt-1.5 text-xs font-medium text-gray-900 truncate">{item.name || item.file}</div>
                        {item.error && <div className="text-[11px] text-rose-600">{item.read ? "Couldn't be added" : "Can't be used"}</div>}
                      </button>
                      {item.read && (
                        <input
                          type="checkbox"
                          aria-label={`Import ${item.name || item.file}`}
                          disabled={!!busy}
                          checked={item.selected}
                          onChange={e => change(item.key, { selected: e.target.checked })}
                          className="absolute top-3.5 left-3.5 w-4.5 h-4.5 accent-blue-600 cursor-pointer"
                        />
                      )}
                    </li>
                  ))}
                </ul>
              </aside>
            )}

            <div className="flex-1 min-h-0 min-w-0 bg-[#eceff3] p-6 flex flex-col gap-4">
              {template ? (
                <>
                  <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="Size">
                    {template.supportedFormats.map(item => (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={shownFormat === item}
                        onClick={() => setFormat(item)}
                        className={`px-2.5 py-1 rounded-md text-xs font-medium border ${shownFormat === item ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}
                      >
                        {FORMAT_SPECS[item].shortLabel} {FORMAT_SPECS[item].ratioLabel}
                      </button>
                    ))}
                  </div>
                  <div className="flex-1 min-h-0">
                    <TemplateStage key={current.key} template={template} format={shownFormat} content={template.defaultContent} fitMode="contain" />
                  </div>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center gap-2 text-center">
                  <AlertCircle className="w-8 h-8 text-rose-500" strokeWidth={1.5} />
                  <p className="text-sm font-medium text-gray-900">This file can't be used as a template</p>
                  <p className="max-w-md text-xs text-gray-600 break-words">{current.error}</p>
                </div>
              )}
            </div>

            <div className="w-[290px] shrink-0 border-l border-gray-200 flex flex-col min-h-0">
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                {template && (
                  <>
                    <div>
                      <label htmlFor="add-template-name" className="block text-xs font-medium text-gray-700 mb-1.5">Name</label>
                      <input
                        id="add-template-name"
                        type="text"
                        maxLength={48}
                        disabled={!!busy}
                        value={current.name}
                        onChange={e => change(current.key, { name: e.target.value })}
                        className={INPUT}
                      />
                      {!importing && isTaken(current) && <p className="mt-1.5 text-xs text-amber-700">You already have a template with this name.</p>}
                    </div>
                    <NamePicker
                      key={`industry-${current.key}`}
                      label="Industry"
                      names={industryNames}
                      picked={current.industries}
                      disabled={!!busy}
                      onChange={industries => change(current.key, { industries })}
                      onAdd={name => setNewIndustries(all => [...all, name])}
                    />
                    <NamePicker
                      key={`style-${current.key}`}
                      label="Style"
                      names={styleNames}
                      picked={current.styles}
                      disabled={!!busy}
                      onChange={styles => change(current.key, { styles })}
                      onAdd={name => setNewStyles(all => [...all, name])}
                    />
                  </>
                )}
                <div>
                  <div className="text-xs font-medium text-gray-700 mb-1.5">File</div>
                  <p className="text-xs text-gray-500 break-all">{current.file}</p>
                </div>
                {current.read && current.error && <p className="text-xs text-rose-600">{current.error}</p>}
                {current.read && !current.error ? (
                  current.read.notes.length === 0 ? (
                    <p className="flex items-center gap-1.5 text-xs text-emerald-700"><Check className="w-3.5 h-3.5" /> Ready to add</p>
                  ) : (
                    <div className="px-3 py-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                      <p className="font-semibold">You can add this template. Good to know:</p>
                      <ul className="mt-1.5 space-y-1.5">
                        {current.read.notes.map(note => <li key={note}>{note}</li>)}
                      </ul>
                    </div>
                  )
                ) : null}
                <div className="flex flex-wrap gap-2 pt-1">
                  <label className={`cursor-pointer focus-within:border-blue-500 ${SECONDARY}`}>
                    <FileCode2 className="w-3.5 h-3.5" /> Other files
                    {fileInput}
                  </label>
                  <button type="button" disabled={!!busy} onClick={pickFolder} className={SECONDARY}>
                    <FolderOpen className="w-3.5 h-3.5" /> Other folder
                  </button>
                </div>
              </div>
              <div className="p-5 border-t border-gray-200 flex justify-end gap-2 shrink-0">
                <button type="button" onClick={onClose} disabled={importing} className="px-3.5 py-2 rounded-lg text-xs font-medium border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-60">Cancel</button>
                <button type="submit" disabled={!!busy || !selected.length} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60">
                  {busy && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  {busy || (many ? `Import ${selected.length} ${selected.length === 1 ? 'template' : 'templates'}` : 'Add template')}
                </button>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
