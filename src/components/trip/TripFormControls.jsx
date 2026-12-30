// Shared trip-inquiry form controls (Phase 04 Forest Green / Warm Ivory / Soft Sage tokens).

import { useState } from 'react';

const inputBase = {
  width: '100%',
  minHeight: '44px',
  padding: '10px 14px',
  borderRadius: '12px',
  border: '1.5px solid #D9D5CC',
  fontSize: '14px',
  color: '#172822',
  background: '#FFFDFA',
  outline: 'none',
  fontFamily: 'inherit',
  transition: 'border-color 0.16s, box-shadow 0.16s',
};

const inputError = { borderColor: '#A2302B', background: '#FAEDEC' };
const inputFocus = { borderColor: '#123D36', boxShadow: '0 0 0 3px rgba(18,61,54,0.14)' };

export function StyledInput({ error, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <input
      {...props}
      style={{ ...inputBase, ...(error ? inputError : {}), ...(focused ? inputFocus : {}) }}
      onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
      onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
    />
  );
}

export function StyledSelect({ error, children, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <select
      {...props}
      style={{
        ...inputBase,
        ...(error ? inputError : {}),
        ...(focused ? inputFocus : {}),
        appearance: 'none',
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23123D36' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'right 12px center',
        paddingRight: '36px',
        cursor: 'pointer',
      }}
      onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
      onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
    >
      {children}
    </select>
  );
}

export function StyledTextarea({ error, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <textarea
      {...props}
      style={{
        ...inputBase,
        ...(error ? inputError : {}),
        ...(focused ? inputFocus : {}),
        resize: 'vertical',
        minHeight: '96px',
      }}
      onFocus={(e) => { setFocused(true); props.onFocus?.(e); }}
      onBlur={(e) => { setFocused(false); props.onBlur?.(e); }}
    />
  );
}

export function FormSection({ icon, title, subtitle, children }) {
  return (
    <div className="rounded-2xl overflow-hidden border border-[#D9D5CC] bg-[#FFFDFA]">
      <div className="px-6 py-4 flex items-center gap-3 border-b border-[#D6E4DB] bg-[#E6EFE9]">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-[#123D36] text-[#E7BE7B]">
          {icon}
        </div>
        <div>
          <h3 className="font-bold text-[#172822] text-sm" style={{ fontFamily: 'var(--font-sans)' }}>
            {title}
          </h3>
          {subtitle && <p className="text-xs text-[#455A52] mt-0.5">{subtitle}</p>}
        </div>
      </div>
      <div className="p-5">{children}</div>
    </div>
  );
}
