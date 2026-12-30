// Accessible Form Component System (Phase 04).
// All inputs enforce Forest Green focus rings, Terracotta-aligned errors, and >=44px mobile touch heights.

import { useId } from 'react';
import { AlertCircle, Check, Search, X } from 'lucide-react';
import { cn } from './cn.js';

const CONTROL_BASE =
  'w-full min-h-[44px] rounded-xl border bg-[#FFFDFA] px-3.5 py-2.5 text-[15px] text-[#172822] placeholder-[#566A62]/75 transition-colors duration-150 focus:outline-none focus:border-[#123D36] focus:ring-2 focus:ring-[#123D36]/18 disabled:bg-[#EAE6DE] disabled:text-[#7A8680] disabled:cursor-not-allowed';

const CONTROL_ERROR = 'border-[#A2302B] bg-[#FAEDEC]/60 focus:border-[#A2302B] focus:ring-[#A2302B]/18';

export function Label({ htmlFor, required = false, className = '', children }) {
  return (
    <label
      htmlFor={htmlFor}
      className={cn('block text-sm font-semibold text-[#172822] mb-1.5', className)}
    >
      {children}
      {required && <span className="text-[#A2302B] ml-0.5" aria-hidden="true">*</span>}
    </label>
  );
}

export function HelperText({ id, className = '', children }) {
  return (
    <p id={id} className={cn('mt-1.5 text-xs text-[#566A62] leading-snug', className)}>
      {children}
    </p>
  );
}

export function FieldError({ id, message }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1.5 text-xs font-semibold text-[#A2302B] flex items-center gap-1.5">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

export function Input({ id, error, className = '', ...rest }) {
  return (
    <input
      id={id}
      aria-invalid={error ? true : undefined}
      className={cn(CONTROL_BASE, error ? CONTROL_ERROR : 'border-[#D9D5CC]', className)}
      {...rest}
    />
  );
}

export function Textarea({ id, error, rows = 4, className = '', ...rest }) {
  return (
    <textarea
      id={id}
      rows={rows}
      aria-invalid={error ? true : undefined}
      className={cn(CONTROL_BASE, 'min-h-[112px] resize-y', error ? CONTROL_ERROR : 'border-[#D9D5CC]', className)}
      {...rest}
    />
  );
}

export function Select({ id, error, className = '', children, ...rest }) {
  return (
    <select
      id={id}
      aria-invalid={error ? true : undefined}
      className={cn(
        CONTROL_BASE,
        'appearance-none pr-10 cursor-pointer bg-no-repeat bg-[right_12px_center]',
        error ? CONTROL_ERROR : 'border-[#D9D5CC]',
        className
      )}
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23123D36' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`,
      }}
      {...rest}
    >
      {children}
    </select>
  );
}

export function SearchInput({ value, onChange, onClear, placeholder = 'Search destinations, states, or styles…', label = 'Search', id, className = '' }) {
  const autoId = useId();
  const fieldId = id || autoId;
  return (
    <div className={cn('relative flex items-center min-w-0', className)}>
      <label htmlFor={fieldId} className="sr-only">{label}</label>
      <Search className="w-4 h-4 text-[#123D36] absolute left-3.5 pointer-events-none" aria-hidden="true" />
      <input
        id={fieldId}
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className={cn(CONTROL_BASE, 'pl-10 pr-10 border-[#D9D5CC] rounded-full')}
      />
      {value && onClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search"
          className="absolute right-2.5 w-7 h-7 rounded-full flex items-center justify-center text-[#566A62] hover:bg-[#E6EFE9] hover:text-[#123D36] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function Checkbox({ id, checked, onChange, label, description, disabled = false }) {
  const autoId = useId();
  const fieldId = id || autoId;
  return (
    <label
      htmlFor={fieldId}
      className={cn('flex items-start gap-3 cursor-pointer select-none', disabled && 'opacity-60 cursor-not-allowed')}
    >
      <span className="relative flex items-center justify-center mt-0.5 shrink-0">
        <input
          id={fieldId}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="peer absolute inset-0 w-5 h-5 opacity-0 cursor-pointer z-10 disabled:cursor-not-allowed"
        />
        <span className="w-5 h-5 rounded-md border-[1.5px] border-[#BFC5BD] bg-[#FFFDFA] flex items-center justify-center transition-colors peer-checked:bg-[#123D36] peer-checked:border-[#123D36] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#123D36]">
          {checked && <Check className="w-3.5 h-3.5 text-[#F8F5EF]" strokeWidth={2.5} aria-hidden="true" />}
        </span>
      </span>
      <span className="min-w-0">
        <span className="block text-sm font-medium text-[#172822]">{label}</span>
        {description && <span className="block text-xs text-[#566A62] mt-0.5">{description}</span>}
      </span>
    </label>
  );
}

export function Switch({ id, checked, onChange, label, disabled = false }) {
  const autoId = useId();
  const fieldId = id || autoId;
  return (
    <button
      id={fieldId}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        'inline-flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36] rounded-full disabled:opacity-60 disabled:cursor-not-allowed'
      )}
    >
      <span
        className={cn(
          'relative w-11 h-6 rounded-full transition-colors duration-200 border',
          checked ? 'bg-[#123D36] border-[#123D36]' : 'bg-[#EAE6DE] border-[#BFC5BD]'
        )}
      >
        <span
          className={cn(
            'block w-4 h-4 rounded-full bg-[#FFFDFA] shadow-sm transition-transform duration-200 mt-[3px]',
            checked ? 'translate-x-[22px]' : 'translate-x-[3px]'
          )}
        />
      </span>
      {label && <span className="text-sm font-medium text-[#172822]">{label}</span>}
    </button>
  );
}

export function StepIndicator({ steps, currentStep }) {
  return (
    <ol className="flex items-center gap-2 sm:gap-3" aria-label="Form progress">
      {steps.map((step, index) => {
        const number = index + 1;
        const active = number === currentStep;
        const complete = number < currentStep;
        return (
          <li key={step} className="flex items-center gap-2">
            <span
              aria-current={active ? 'step' : undefined}
              className={cn(
                'w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold border transition-colors shrink-0',
                active
                  ? 'bg-[#B64E32] border-[#B64E32] text-white'
                  : complete
                    ? 'bg-[#123D36] border-[#123D36] text-[#E7BE7B]'
                    : 'bg-[#FFFDFA] border-[#D9D5CC] text-[#566A62]'
              )}
            >
              {complete ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : number}
            </span>
            <span
              className={cn(
                'text-xs font-semibold hidden sm:inline',
                active ? 'text-[#172822]' : complete ? 'text-[#123D36]' : 'text-[#566A62]'
              )}
            >
              {step}
            </span>
            {number < steps.length && (
              <span aria-hidden="true" className={cn('w-6 h-px', complete ? 'bg-[#123D36]' : 'bg-[#D9D5CC]')} />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function FormGroup({ label, required, helperText, error, children, className = '' }) {
  const id = useId();
  const helperId = helperText ? `${id}-help` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  return (
    <div className={cn('w-full', className)}>
      {label && <Label htmlFor={id} required={required}>{label}</Label>}
      {typeof children === 'function'
        ? children({
            id,
            'aria-describedby': [helperId, errorId].filter(Boolean).join(' ') || undefined,
            error,
          })
        : children}
      {helperText && !error && <HelperText id={helperId}>{helperText}</HelperText>}
      <FieldError id={errorId} message={error} />
    </div>
  );
}
