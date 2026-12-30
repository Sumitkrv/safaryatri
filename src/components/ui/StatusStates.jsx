// Brand-consistent Loading, Empty, Error & Success states (Phase 04).
// Never introduces artificial delays or misleading success states.

import { AlertCircle, CheckCircle2, Compass, Info, Loader2, TriangleAlert } from 'lucide-react';
import { cn } from './cn.js';

export function PageLoader({ label = 'Loading content…', className = '' }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn('flex flex-col items-center justify-center gap-3 py-20 text-[#123D36]', className)}
    >
      <Loader2 className="w-7 h-7 animate-spin text-[#B64E32]" aria-hidden="true" />
      <p className="text-sm font-medium text-[#455A52]">{label}</p>
    </div>
  );
}

export function Skeleton({ className = '' }) {
  return <div aria-hidden="true" className={cn('animate-pulse rounded-lg bg-[#E4DFD5]', className)} />;
}

export function CardSkeletonGrid({ count = 3, className = '' }) {
  return (
    <div
      aria-busy="true"
      aria-label="Loading items"
      className={cn('grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6', className)}
    >
      {Array.from({ length: count }, (_, idx) => (
        <div key={idx} className="rounded-2xl overflow-hidden border border-[#E4DFD5] bg-[#FFFDFA]">
          <Skeleton className="h-44 rounded-none" />
          <div className="p-5 space-y-3">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-10 w-full rounded-full mt-4" />
          </div>
        </div>
      ))}
    </div>
  );
}

const BANNER_TONES = {
  success: {
    wrap: 'bg-[#E8F2EC] border-[#B9D4C4] text-[#1D5C43]',
    Icon: CheckCircle2,
    role: 'status',
  },
  warning: {
    wrap: 'bg-[#FBF3E2] border-[#E8CFA0] text-[#7A5212]',
    Icon: TriangleAlert,
    role: 'status',
  },
  error: {
    wrap: 'bg-[#FAEDEC] border-[#E4BFBC] text-[#A2302B]',
    Icon: AlertCircle,
    role: 'alert',
  },
  info: {
    wrap: 'bg-[#E7F0F2] border-[#BDD2D7] text-[#1E4A56]',
    Icon: Info,
    role: 'status',
  },
};

export function StatusBanner({ tone = 'info', title, message, action, className = '' }) {
  const cfg = BANNER_TONES[tone] || BANNER_TONES.info;
  const Icon = cfg.Icon;
  return (
    <div role={cfg.role} className={cn('rounded-xl border px-4 py-3.5 flex items-start gap-3', cfg.wrap, className)}>
      <Icon className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
      <div className="flex-1 min-w-0 text-sm leading-relaxed">
        {title && <p className="font-bold mb-0.5">{title}</p>}
        <p>{message}</p>
        {action && <div className="mt-2.5">{action}</div>}
      </div>
    </div>
  );
}

export function EmptyResultState({ icon, title, description, action, className = '' }) {
  return (
    <div className={cn('rounded-2xl border border-[#E4DFD5] bg-[#FFFDFA] px-6 py-16 text-center', className)}>
      <div className="w-14 h-14 rounded-full bg-[#E6EFE9] border border-[#D6E4DB] flex items-center justify-center mx-auto mb-4 text-[#123D36]">
        {icon || <Compass className="w-6 h-6" aria-hidden="true" />}
      </div>
      <h3 className="text-xl font-semibold text-[#172822] mb-1.5" style={{ fontFamily: 'var(--font-display)' }}>
        {title}
      </h3>
      {description && <p className="text-sm text-[#455A52] max-w-md mx-auto leading-relaxed">{description}</p>}
      {action && <div className="mt-6 flex justify-center">{action}</div>}
    </div>
  );
}

export function SuccessConfirmation({ title, description, children, action, className = '' }) {
  return (
    <div className={cn('w-full rounded-2xl border border-[#B9D4C4] bg-[#FFFDFA] p-8 md:p-10 text-center', className)}>
      <div className="w-16 h-16 rounded-full bg-[#E8F2EC] border border-[#B9D4C4] flex items-center justify-center mx-auto mb-5 text-[#1D5C43]">
        <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
      </div>
      <h2 className="text-2xl font-bold text-[#172822] mb-2" style={{ fontFamily: 'var(--font-display)' }}>
        {title}
      </h2>
      {description && <p className="text-sm text-[#455A52] leading-relaxed mb-6">{description}</p>}
      {children && <div className="text-left mb-6">{children}</div>}
      {action && <div className="flex flex-wrap gap-3 justify-center">{action}</div>}
    </div>
  );
}
