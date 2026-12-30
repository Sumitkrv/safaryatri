// Unified semantic Button system (Phase 04).
// Uses proper <button>, <Link>, or <a> semantics so buttons are never nested inside links.

import { Link } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { cn } from './cn.js';

const BASE =
  'inline-flex items-center justify-center gap-2 font-semibold rounded-full transition-all duration-200 cursor-pointer select-none whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed';

const DISABLED_LOOK = 'bg-[#EAE6DE] text-[#5F6B65] border border-[#D9D5CC] shadow-none';

const VARIANTS = {
  primary:
    'bg-[#B64E32] text-white border border-transparent shadow-[0_6px_18px_-4px_rgba(182,78,50,0.42)] hover:bg-[#9B3F26] active:bg-[#84331D] focus-visible:outline-[#123D36]',
  secondary:
    'bg-[#123D36] text-[#F8F5EF] border border-transparent shadow-[0_6px_18px_-6px_rgba(18,61,54,0.38)] hover:bg-[#1A5249] active:bg-[#0E312B] focus-visible:outline-[#E7BE7B]',
  outline:
    'bg-transparent text-[#123D36] border-[1.5px] border-[#123D36] hover:bg-[#123D36] hover:text-[#F8F5EF] active:bg-[#0E312B] focus-visible:outline-[#123D36]',
  'outline-inverse':
    'bg-transparent text-[#F8F5EF] border-[1.5px] border-[#E7BE7B]/65 hover:bg-[#E7BE7B] hover:text-[#172822] active:bg-[#D5A85F] focus-visible:outline-[#E7BE7B]',
  gold:
    'bg-[#E7BE7B] text-[#172822] border border-transparent hover:bg-[#D5A85F] active:bg-[#C6984E] focus-visible:outline-[#123D36]',
  ghost:
    'bg-transparent text-[#172822] border border-transparent hover:bg-[#E6EFE9] hover:text-[#123D36] active:bg-[#D6E4DB] focus-visible:outline-[#123D36]',
  link:
    'bg-transparent text-[#983E25] border border-transparent px-0 min-h-0 rounded-sm underline-offset-4 hover:underline hover:text-[#84331D] focus-visible:outline-[#123D36]',
  destructive:
    'bg-[#A2302B] text-white border border-transparent hover:bg-[#8A2622] active:bg-[#721F1B] focus-visible:outline-[#A2302B]',
  whatsapp:
    'bg-[#1E5C45] text-white border border-transparent shadow-[0_6px_18px_-6px_rgba(30,92,69,0.4)] hover:bg-[#174936] active:bg-[#123A2B] focus-visible:outline-[#123D36]',
};

const SIZES = {
  sm: 'min-h-[38px] px-4 py-1.5 text-[13px]',
  md: 'min-h-[44px] px-6 py-2.5 text-[14px]',
  lg: 'min-h-[50px] px-8 py-3 text-[15px]',
};

export function Button({
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  loadingText,
  leftIcon,
  rightIcon,
  fullWidth = false,
  disabled = false,
  className = '',
  children,
  ...rest
}) {
  const isDisabled = disabled || loading;
  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        BASE,
        disabled && !loading ? DISABLED_LOOK : (VARIANTS[variant] || VARIANTS.primary),
        loading && 'opacity-90 cursor-wait',
        variant !== 'link' && (SIZES[size] || SIZES.md),
        fullWidth && 'w-full',
        className
      )}
      {...rest}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="inline-flex shrink-0" aria-hidden="true">{leftIcon}</span>
      )}
      <span>{loading && loadingText ? loadingText : children}</span>
      {!loading && rightIcon && <span className="inline-flex shrink-0" aria-hidden="true">{rightIcon}</span>}
    </button>
  );
}

export function ButtonLink({
  to,
  href,
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  fullWidth = false,
  external = false,
  className = '',
  children,
  ...rest
}) {
  const classes = cn(
    BASE,
    VARIANTS[variant] || VARIANTS.primary,
    variant !== 'link' && (SIZES[size] || SIZES.md),
    fullWidth && 'w-full',
    'no-underline',
    className
  );
  const content = (
    <>
      {leftIcon && <span className="inline-flex shrink-0" aria-hidden="true">{leftIcon}</span>}
      <span>{children}</span>
      {rightIcon && <span className="inline-flex shrink-0" aria-hidden="true">{rightIcon}</span>}
    </>
  );

  if (to) {
    return <Link to={to} className={classes} {...rest}>{content}</Link>;
  }
  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer noopener' : undefined}
      className={classes}
      {...rest}
    >
      {content}
    </a>
  );
}

const ICON_SIZES = {
  sm: 'w-9 h-9',
  md: 'w-11 h-11',
  lg: 'w-12 h-12',
};

const ICON_VARIANTS = {
  surface: 'bg-[#FFFDFA] text-[#172822] border border-[#D9D5CC] hover:border-[#123D36] hover:text-[#123D36]',
  sage: 'bg-[#E6EFE9] text-[#123D36] border border-[#D6E4DB] hover:bg-[#D6E4DB]',
  forest: 'bg-[#123D36] text-[#F8F5EF] border border-transparent hover:bg-[#1A5249]',
  ghost: 'bg-transparent text-[#172822] border border-transparent hover:bg-[#E6EFE9] hover:text-[#123D36]',
  inverse: 'bg-[#F8F5EF]/12 text-[#F8F5EF] border border-[#E7BE7B]/35 hover:bg-[#F8F5EF]/22',
};

export function IconButton({
  label,
  variant = 'surface',
  size = 'md',
  type = 'button',
  className = '',
  children,
  ...rest
}) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cn(
        'inline-flex items-center justify-center rounded-full transition-colors duration-200 cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36] disabled:opacity-50 disabled:cursor-not-allowed',
        ICON_SIZES[size] || ICON_SIZES.md,
        ICON_VARIANTS[variant] || ICON_VARIANTS.surface,
        className
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
