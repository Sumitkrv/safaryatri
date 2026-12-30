// Global editorial page layout primitives (Phase 04).

import { cn } from './cn.js';

const CONTAINER_SIZES = {
  narrow: 'max-w-4xl',
  default: 'max-w-7xl',
  wide: 'max-w-[90rem]',
  full: 'max-w-none',
};

export function Container({ size = 'default', className = '', children, ...rest }) {
  return (
    <div
      className={cn(
        'w-full mx-auto px-4 sm:px-6 lg:px-10',
        CONTAINER_SIZES[size] || CONTAINER_SIZES.default,
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

const SECTION_TONES = {
  ivory: 'bg-[#F8F5EF] text-[#172822]',
  surface: 'bg-[#FFFDFA] text-[#172822]',
  sage: 'bg-[#E6EFE9] text-[#172822]',
  'sage-strong': 'bg-[#D6E4DB] text-[#172822]',
  forest: 'bg-[#123D36] text-[#F8F5EF]',
  charcoal: 'bg-[#0B2722] text-[#F8F5EF]',
};

const SECTION_SPACING = {
  none: 'py-0',
  sm: 'py-10 md:py-14',
  md: 'py-14 md:py-20',
  lg: 'py-16 md:py-24',
};

export function Section({
  id,
  tone = 'ivory',
  spacing = 'md',
  containerSize = 'default',
  bleed = false,
  className = '',
  children,
}) {
  return (
    <section
      id={id}
      className={cn(SECTION_TONES[tone] || SECTION_TONES.ivory, SECTION_SPACING[spacing] || SECTION_SPACING.md, className)}
    >
      {bleed ? children : <Container size={containerSize}>{children}</Container>}
    </section>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  accent,
  subtitle,
  align = 'center',
  inverse = false,
  className = '',
}) {
  const isCentered = align === 'center';
  return (
    <div className={cn('mb-10 md:mb-14', isCentered ? 'text-center mx-auto max-w-2xl' : 'max-w-2xl', className)}>
      {eyebrow && (
        <p
          className={cn(
            'type-eyebrow mb-3 inline-flex items-center gap-2',
            inverse ? 'text-[#E7BE7B]' : 'text-[#983E25]'
          )}
        >
          <span
            aria-hidden="true"
            className={cn('w-6 h-px', inverse ? 'bg-[#E7BE7B]' : 'bg-[#B64E32]')}
          />
          {eyebrow}
        </p>
      )}
      <h2
        className={cn(
          'font-bold tracking-tight [text-wrap:balance]',
          inverse ? 'text-[#F8F5EF]' : 'text-[#172822]'
        )}
        style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-h2)', lineHeight: 1.15 }}
      >
        {title}{' '}
        {accent && (
          <em className={cn('not-italic font-semibold', inverse ? 'text-[#E7BE7B]' : 'text-[#123D36]')}>
            {accent}
          </em>
        )}
      </h2>
      {subtitle && (
        <p
          className={cn(
            'mt-3.5 text-base leading-relaxed [text-wrap:balance]',
            inverse ? 'text-[#D6E4DB]' : 'text-[#455A52]'
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function EditorialRule({ tone = 'light', className = '' }) {
  return (
    <hr
      className={cn(
        'border-0 h-px w-full',
        tone === 'gold'
          ? 'bg-gradient-to-r from-transparent via-[#E7BE7B]/60 to-transparent'
          : tone === 'dark'
            ? 'bg-[#214F47]'
            : 'bg-[#E4DFD5]',
        className
      )}
    />
  );
}

const GRID_COLS = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
};

export function Grid({ cols = 3, gap = 'gap-6 md:gap-7', className = '', children }) {
  return <div className={cn('grid [&>*]:min-w-0', GRID_COLS[cols] || GRID_COLS[3], gap, className)}>{children}</div>;
}

export function SplitLayout({ ratio = 'even', reverseOnMobile = false, gap = 'gap-8 lg:gap-12', className = '', children }) {
  const ratioClass =
    ratio === 'sidebar-left'
      ? 'lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]'
      : ratio === 'sidebar-right'
        ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)]'
        : ratio === 'editorial'
          ? 'lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]'
          : 'lg:grid-cols-2';
  return (
    <div
      className={cn(
        'grid grid-cols-1 items-start',
        ratioClass,
        gap,
        reverseOnMobile && 'flex flex-col-reverse lg:grid',
        className
      )}
    >
      {children}
    </div>
  );
}

export function Stack({ gap = 'gap-4', className = '', children }) {
  return <div className={cn('flex flex-col', gap, className)}>{children}</div>;
}

export function Cluster({ gap = 'gap-3', align = 'center', justify = 'start', className = '', children }) {
  const aligns = { start: 'items-start', center: 'items-center', end: 'items-end' };
  const justifies = { start: 'justify-start', center: 'justify-center', between: 'justify-between', end: 'justify-end' };
  return (
    <div className={cn('flex flex-wrap', gap, aligns[align], justifies[justify], className)}>
      {children}
    </div>
  );
}
