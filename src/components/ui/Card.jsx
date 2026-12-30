// Reusable Card, Badge, InfoPanel, and EditorialImageFrame components (Phase 04).

import SafeImage from '../SafeImage.jsx';
import { cn } from './cn.js';

const CARD_VARIANTS = {
  elevated: 'bg-[#FFFDFA] border border-[#E4DFD5] shadow-[0_8px_24px_-6px_rgba(18,61,54,0.09)]',
  outlined: 'bg-[#FFFDFA] border border-[#D9D5CC]',
  sage: 'bg-[#E6EFE9] border border-[#D6E4DB]',
  forest: 'bg-[#123D36] text-[#F8F5EF] border border-[#1E534A]',
  flat: 'bg-[#F2EDE4] border border-transparent',
};

export function Card({ variant = 'elevated', interactive = false, className = '', children, ...rest }) {
  return (
    <div
      className={cn(
        'min-w-0 rounded-2xl overflow-hidden',
        CARD_VARIANTS[variant] || CARD_VARIANTS.elevated,
        interactive && 'transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-10px_rgba(11,39,34,0.16)] hover:border-[#BFC5BD]',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

const BADGE_VARIANTS = {
  forest: 'bg-[#123D36] text-[#F8F5EF]',
  terracotta: 'bg-[#B64E32] text-white',
  gold: 'bg-[#E7BE7B] text-[#172822]',
  sage: 'bg-[#D6E4DB] text-[#123D36]',
  neutral: 'bg-[#F2EDE4] text-[#455A52] border border-[#D9D5CC]',
  success: 'bg-[#E8F2EC] text-[#1D5C43] border border-[#B9D4C4]',
  warning: 'bg-[#FBF3E2] text-[#7A5212] border border-[#E8CFA0]',
  error: 'bg-[#FAEDEC] text-[#A2302B] border border-[#E4BFBC]',
  info: 'bg-[#E7F0F2] text-[#1E4A56] border border-[#BDD2D7]',
};

export function Badge({ variant = 'sage', className = '', children }) {
  return (
    <span
      className={cn(
        'w-fit self-start inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.06em] uppercase whitespace-nowrap',
        BADGE_VARIANTS[variant] || BADGE_VARIANTS.sage,
        className
      )}
    >
      {children}
    </span>
  );
}

const RATIOS = {
  hero: 'aspect-[16/9]',
  destination: 'aspect-[4/3]',
  package: 'aspect-[16/10]',
  portrait: 'aspect-[3/4]',
  square: 'aspect-square',
  wide: 'aspect-[21/9]',
};

export function EditorialImageFrame({
  src,
  alt = '',
  ratio = 'destination',
  scrim = false,
  className = '',
  imgClassName = '',
  children,
}) {
  return (
    <div className={cn('relative overflow-hidden bg-[#123D36]', RATIOS[ratio] || RATIOS.destination, className)}>
      <SafeImage
        src={src}
        alt={alt}
        className={cn('w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]', imgClassName)}
        fallbackClassName={scrim ? 'pb-16 pt-10' : ''}
      />
      {scrim && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -bottom-px bg-gradient-to-t from-[#0B2722]/90 via-[#0B2722]/30 to-transparent pointer-events-none"
        />
      )}
      {children}
    </div>
  );
}

export function InfoPanel({ title, icon, tone = 'sage', className = '', children }) {
  const tones = {
    sage: 'bg-[#E6EFE9] border-[#C3D4C9] text-[#172822]',
    ivory: 'bg-[#F2EDE4] border-[#D9D5CC] text-[#172822]',
    info: 'bg-[#E7F0F2] border-[#BDD2D7] text-[#1E4A56]',
    warning: 'bg-[#FBF3E2] border-[#E8CFA0] text-[#7A5212]',
    error: 'bg-[#FAEDEC] border-[#E4BFBC] text-[#A2302B]',
    success: 'bg-[#E8F2EC] border-[#B9D4C4] text-[#1D5C43]',
  };
  return (
    <div className={cn('rounded-xl border p-4 flex items-start gap-3', tones[tone] || tones.sage, className)}>
      {icon && <span className="shrink-0 mt-0.5" aria-hidden="true">{icon}</span>}
      <div className="min-w-0 flex-1 text-sm leading-relaxed">
        {title && <p className="font-bold mb-0.5">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
}

export function DestinationCardShell({ image, alt, eyebrow, title, meta, badge, footer, className = '' }) {
  return (
    <Card interactive className={cn('group flex flex-col h-full', className)}>
      <EditorialImageFrame src={image} alt={alt || title} ratio="destination" scrim>
        {badge && <div className="absolute top-3.5 left-3.5">{badge}</div>}
        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 text-[#F8F5EF]">
          {eyebrow && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E7BE7B] mb-1">{eyebrow}</p>
          )}
          <h3 className="text-xl sm:text-2xl font-semibold leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
            {title}
          </h3>
        </div>
      </EditorialImageFrame>
      <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between gap-4">
        {meta && <div className="text-sm text-[#455A52]">{meta}</div>}
        {footer && <div className="pt-3 border-t border-[#E4DFD5] flex items-center justify-between gap-3">{footer}</div>}
      </div>
    </Card>
  );
}

export function PackageCardShell({ image, alt, eyebrow, title, duration, highlights, badge, featured = false, footer, className = '' }) {
  return (
    <Card
      variant={featured ? 'forest' : 'elevated'}
      interactive
      className={cn(
        'group flex flex-col h-full',
        featured && 'ring-1 ring-[#E7BE7B]/60',
        className
      )}
    >
      <EditorialImageFrame src={image} alt={alt || title} ratio="package" scrim>
        {badge && <div className="absolute top-3.5 left-3.5">{badge}</div>}
        <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5 text-[#F8F5EF]">
          {eyebrow && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E7BE7B] mb-1">{eyebrow}</p>
          )}
          <h3 className="text-xl font-semibold leading-tight" style={{ fontFamily: 'var(--font-display)' }}>
            {title}
          </h3>
          {duration && <p className="text-xs text-[#D6E4DB] mt-1">{duration}</p>}
        </div>
      </EditorialImageFrame>
      <div className="p-5 flex flex-col flex-1 justify-between gap-5">
        {highlights && (
          <div className={cn('text-sm leading-relaxed', featured ? 'text-[#D6E4DB]' : 'text-[#455A52]')}>
            {highlights}
          </div>
        )}
        {footer && (
          <div className={cn('pt-4 border-t', featured ? 'border-[#25574E]' : 'border-[#E4DFD5]')}>
            {footer}
          </div>
        )}
      </div>
    </Card>
  );
}
