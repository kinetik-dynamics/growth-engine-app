import { Download, FileCode2, Loader2, Upload, X } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { api, errorMessage } from '../../api';
import sample from '../sample-template.html?raw';
import { TemplateStage } from '../templates/TemplateStage';
import { FORMAT_SPECS, TEMPLATE_CATEGORIES, type TemplateCategory, type TemplateFormat } from '../templates/types';
import { addCustomTemplate } from '../utils/customTemplates';
import { blobToDataUrl } from '../utils/files';
import { MAX_TEMPLATE_BYTES, readTemplateFile, type TemplateFile } from '../utils/htmlTemplate';

interface Picked extends TemplateFile {
  file: string;
  html: string;
}

/** Adds an HTML file as a template: pick it, look at every size, name it. */
export const AddTemplateModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [picked, setPicked] = useState<Picked | null>(null);
  const [format, setFormat] = useState<TemplateFormat>('square');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<TemplateCategory>(TEMPLATE_CATEGORIES[0]);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopPropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    setPicked(null);
    try {
      if (!/\.html?$/i.test(file.name)) throw new Error('Pick an .html file.');
      if (file.size > MAX_TEMPLATE_BYTES) throw new Error('The file is larger than 8 MB. Use smaller pictures in it.');
      const html = await file.text();
      const read = readTemplateFile(html);
      setPicked({ ...read, file: file.name, html });
      setFormat(read.template.defaultFormat);
      setName(read.template.name || file.name.replace(/\.html?$/i, '').slice(0, 48));
      setCategory(read.template.category);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!picked || saving) return;
    setError('');
    setSaving(true);
    try {
      await addCustomTemplate(name.trim(), category, picked.html);
      onClose();
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  const downloadSample = () =>
    blobToDataUrl(new Blob([sample], { type: 'text/html' }))
      .then(file => api.saveMedia('sample-template.html', file))
      .catch(err => setError(errorMessage(err)));

  const fileInput = (
    <input
      type="file"
      accept=".html,.htm"
      className="sr-only"
      onChange={e => {
        void pick(e.target.files?.[0]);
        e.target.value = ''; // the same file can be picked again after a fix
      }}
    />
  );

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-950/60 backdrop-blur-[2px] p-4 sm:p-8" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-label="Add a template"
        className={`w-full ${picked ? 'max-w-5xl h-[86vh]' : 'max-w-lg'} bg-white rounded-xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden`}
        onClick={e => e.stopPropagation()}
        onSubmit={save}
      >
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between gap-4 shrink-0">
          <h2 className="text-base font-semibold text-gray-900 tracking-tight">Add a template</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="p-2 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100">
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div role="alert" className="mx-6 mt-4 px-4 py-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs shrink-0">
            {error}
          </div>
        )}

        {!picked ? (
          <div className="p-6 space-y-4">
            <label className="cursor-pointer flex flex-col items-center gap-2 px-6 py-10 rounded-xl border border-dashed border-gray-300 bg-gray-50/60 hover:bg-gray-100 focus-within:border-blue-500 text-center transition-colors">
              <FileCode2 className="w-7 h-7 text-gray-400" strokeWidth={1.5} />
              <span className="text-sm font-medium text-gray-900">Pick an HTML file</span>
              <span className="text-xs text-gray-500">One .html file with the design and its fields, up to 8 MB</span>
              {fileInput}
            </label>
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs text-gray-500">New to this? The sample explains the format.</p>
              <button type="button" onClick={downloadSample} className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 bg-white text-gray-700 hover:bg-gray-50">
                <Download className="w-3.5 h-3.5" /> Download sample
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 min-h-0 flex flex-col md:flex-row">
            <div className="flex-1 min-h-0 min-w-0 bg-[#eceff3] p-6 flex flex-col gap-4">
              <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="Size">
                {picked.template.supportedFormats.map(item => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={format === item}
                    onClick={() => setFormat(item)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium border ${format === item ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}
                  >
                    {FORMAT_SPECS[item].shortLabel} {FORMAT_SPECS[item].ratioLabel}
                  </button>
                ))}
              </div>
              <div className="flex-1 min-h-0">
                <TemplateStage template={picked.template} format={format} content={picked.template.defaultContent} fitMode="contain" />
              </div>
            </div>
            <div className="w-full md:w-[300px] shrink-0 border-t md:border-t-0 md:border-l border-gray-200 flex flex-col min-h-0">
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                <div>
                  <label htmlFor="add-template-name" className="block text-xs font-medium text-gray-700 mb-1.5">Name</label>
                  <input
                    id="add-template-name"
                    type="text"
                    required
                    maxLength={48}
                    value={name}
                    onChange={e => setName(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg text-gray-900 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="add-template-category" className="block text-xs font-medium text-gray-700 mb-1.5">Category</label>
                  <select
                    id="add-template-category"
                    value={category}
                    onChange={e => setCategory(e.target.value as TemplateCategory)}
                    className="w-full px-3 py-2 text-sm bg-white border border-gray-200 rounded-lg text-gray-900 focus:border-blue-500 focus:outline-none"
                  >
                    {TEMPLATE_CATEGORIES.map(item => <option key={item}>{item}</option>)}
                  </select>
                </div>
                <div>
                  <div className="text-xs font-medium text-gray-700 mb-1.5">File</div>
                  <p className="text-xs text-gray-500 break-all">{picked.file}</p>
                  <label className="mt-2 cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 focus-within:border-blue-500">
                    <Upload className="w-3.5 h-3.5" /> Pick another file
                    {fileInput}
                  </label>
                </div>
                {picked.notes.length > 0 && (
                  <ul className="space-y-2 px-3 py-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                    {picked.notes.map(note => <li key={note}>{note}</li>)}
                  </ul>
                )}
              </div>
              <div className="p-5 border-t border-gray-200 flex justify-end gap-2 shrink-0">
                <button type="button" onClick={onClose} className="px-3.5 py-2 rounded-lg text-xs font-medium border border-gray-200 bg-white text-gray-700 hover:bg-gray-50">Cancel</button>
                <button type="submit" disabled={saving || !name.trim()} className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-60">
                  {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />} Add template
                </button>
              </div>
            </div>
          </div>
        )}
      </form>
    </div>
  );
};
