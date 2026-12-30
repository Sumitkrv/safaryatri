import { useId, cloneElement } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle } from 'lucide-react';

// Labelled accessible form field (Phase 04 palette: Forest Green / Deep Charcoal / Error #A2302B).
export function Field({ label, required, error, children }) {
  const id = useId();
  const isGroup = children.type === RadioGroup;
  const Label = isGroup ? 'p' : 'label';
  return (
    <div role={isGroup ? 'group' : undefined} aria-labelledby={isGroup ? `${id}-label` : undefined}>
      <Label
        id={`${id}-label`}
        htmlFor={isGroup ? undefined : id}
        className="block text-sm font-semibold text-[#172822] mb-1.5"
      >
        {label}
        {required && <span className="text-[#A2302B] ml-0.5" aria-hidden="true">*</span>}
      </Label>
      {isGroup
        ? children
        : cloneElement(children, {
            id,
            'aria-invalid': error ? true : undefined,
            'aria-describedby': error ? `${id}-error` : undefined,
          })}
      {error && (
        <motion.p
          id={`${id}-error`}
          role="alert"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-1.5 text-xs font-semibold text-[#A2302B] flex items-center gap-1"
        >
          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" /> {error}
        </motion.p>
      )}
    </div>
  );
}

export function RadioGroup({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-3">
      {options.map((opt) => {
        const selected = value === opt;
        return (
          <button
            type="button"
            key={opt}
            aria-pressed={selected}
            className="flex items-center gap-2 min-h-[38px] px-3 py-1.5 rounded-full border cursor-pointer transition-colors"
            style={{
              borderColor: selected ? '#123D36' : '#D9D5CC',
              background: selected ? '#E6EFE9' : '#FFFDFA',
            }}
            onClick={() => onChange(opt)}
          >
            <span
              className="w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors"
              style={{
                borderColor: selected ? '#123D36' : '#BFC5BD',
                background: selected ? '#123D36' : '#FFFDFA',
              }}
            >
              {selected && <span className="w-1.5 h-1.5 rounded-full bg-[#E7BE7B]" />}
            </span>
            <span
              className="text-sm font-semibold transition-colors"
              style={{ color: selected ? '#123D36' : '#455A52' }}
            >
              {opt}
            </span>
          </button>
        );
      })}
    </div>
  );
}
