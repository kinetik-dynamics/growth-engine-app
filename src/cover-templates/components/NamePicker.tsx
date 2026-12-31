import { Check } from 'lucide-react';
import React, { useState } from 'react';

interface NamePickerProps {
  label: string;
  names: string[];
  picked: string[];
  disabled: boolean;
  onChange: (picked: string[]) => void;
  /** A name that wasn't in `names`. It is picked as well. */
  onAdd: (name: string) => void;
}

/** Picks any number of names from a list, and adds new ones to it. */
export const NamePicker: React.FC<NamePickerProps> = ({ label, names, picked, disabled, onChange, onAdd }) => {
  const [draft, setDraft] = useState('');

  const add = () => {
    const typed = draft.trim().replace(/\s+/g, ' ');
    setDraft('');
    if (!typed) return;
    const known = names.find(name => name.toLowerCase() === typed.toLowerCase());
    if (!known) onAdd(typed);
    const name = known ?? typed;
    if (!picked.includes(name)) onChange([...picked, name]);
  };

  return (
    <div role="group" aria-label={label}>
      <div className="text-xs font-medium text-gray-700 mb-1.5">{label}</div>
      <div className="flex flex-wrap gap-1.5">
        {names.map(name => {
          const on = picked.includes(name);
          return (
            <button
              key={name}
              type="button"
              aria-pressed={on}
              disabled={disabled}
              onClick={() => onChange(on ? picked.filter(other => other !== name) : [...picked, name])}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-xs font-medium text-left break-all transition-colors disabled:opacity-60 ${
                on ? 'bg-blue-600 border-blue-600 text-white hover:bg-blue-700' : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
              }`}
            >
              {on && <Check className="w-3 h-3 shrink-0" strokeWidth={2.5} />}
              {name}
            </button>
          );
        })}
      </div>
      <input
        type="text"
        maxLength={30}
        disabled={disabled}
        value={draft}
        aria-label={`Add new ${label.toLowerCase()}`}
        placeholder="Add new, then press Enter"
        onChange={e => setDraft(e.target.value)}
        onKeyDown={e => {
          if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
          e.preventDefault(); // would send the whole form
          add();
        }}
        onBlur={add}
        className="mt-2 w-full px-3 py-1.5 text-xs bg-white border border-gray-200 rounded-lg text-gray-900 placeholder:text-gray-500 focus:border-blue-500 focus:outline-none"
      />
    </div>
  );
};
