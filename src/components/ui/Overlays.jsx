// Accessible interactive overlay & navigation primitives (Phase 04).
// Modal, Drawer, DropdownMenu, Tabs, Accordion, Tooltip, FilterChip,
// SortControl, Pagination, Breadcrumbs, CarouselControls.

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ChevronLeft, ChevronRight, X, Check } from 'lucide-react';
import useDialog from '../../hooks/useDialog.js';
import { modalBackdrop, modalPanel, drawerPanel, dropdownPanel, accordionContent } from '../../design-system/motion.js';
import { cn } from './cn.js';

export function Modal({ open, onClose, title, subtitle, maxWidth = 'max-w-xl', children }) {
  const ref = useDialog(open, onClose);
  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            {...modalBackdrop}
            className="absolute inset-0 bg-[#0B2722]/70 backdrop-blur-[3px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            {...modalPanel}
            className={cn(
              'relative z-10 w-full rounded-2xl bg-[#FFFDFA] border border-[#D9D5CC] shadow-[0_32px_64px_-16px_rgba(11,39,34,0.28)] max-h-[88vh] supports-[max-height:100dvh]:max-h-[88dvh] flex flex-col overflow-hidden',
              maxWidth
            )}
          >
            <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-[#E4DFD5] bg-[#F8F5EF]">
              <div className="min-w-0">
                <h2 className="text-lg font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                  {title}
                </h2>
                {subtitle && <p className="text-xs text-[#566A62] mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#172822] hover:bg-[#E6EFE9] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto flex-1">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

export function Drawer({ open, onClose, title, side = 'right', children }) {
  const ref = useDialog(open, onClose);
  const position =
    side === 'bottom'
      ? 'left-0 right-0 bottom-0 rounded-t-3xl max-h-[86vh] supports-[max-height:100dvh]:max-h-[86dvh] w-full pb-[env(safe-area-inset-bottom)]'
      : side === 'left'
        ? 'top-0 bottom-0 left-0 w-[min(360px,90vw)] h-full'
        : 'top-0 bottom-0 right-0 w-[min(360px,90vw)] h-full';

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            {...modalBackdrop}
            className="fixed inset-0 z-[99] bg-[#0B2722]/65 backdrop-blur-[3px]"
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            {...drawerPanel(side)}
            className={cn(
              'fixed z-[100] bg-[#FFFDFA] border-[#D9D5CC] shadow-[0_32px_64px_-16px_rgba(11,39,34,0.3)] flex flex-col overflow-hidden',
              side === 'bottom' ? 'border-t' : side === 'left' ? 'border-r' : 'border-l',
              position
            )}
          >
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-[#E4DFD5] bg-[#F8F5EF]">
              <h2 className="text-base font-bold text-[#172822]" style={{ fontFamily: 'var(--font-display)' }}>
                {title}
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#172822] hover:bg-[#E6EFE9] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto flex-1">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export function DropdownMenu({ label, items, align = 'left', className = '' }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onClick = (e) => !rootRef.current?.contains(e.target) && setOpen(false);
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn('relative inline-block', className)}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-full border border-[#D9D5CC] bg-[#FFFDFA] text-sm font-semibold text-[#172822] hover:border-[#123D36] cursor-pointer"
      >
        <span>{label}</span>
        <ChevronDown className={cn('w-4 h-4 transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            {...dropdownPanel}
            className={cn(
              'absolute z-[60] mt-2 min-w-[200px] rounded-xl bg-[#FFFDFA] border border-[#D9D5CC] shadow-[0_14px_34px_-8px_rgba(11,39,34,0.2)] py-1.5',
              align === 'right' ? 'right-0' : 'left-0'
            )}
          >
            {items.map((item) => (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                onClick={() => { item.onSelect?.(); setOpen(false); }}
                className="w-full px-4 py-2.5 text-left text-sm text-[#172822] hover:bg-[#E6EFE9] hover:text-[#123D36] flex items-center justify-between cursor-pointer"
              >
                <span>{item.label}</span>
                {item.active && <Check className="w-4 h-4 text-[#123D36]" aria-hidden="true" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Tabs({ tabs, activeId, onChange, className = '' }) {
  return (
    <div role="tablist" className={cn('inline-flex flex-wrap max-w-full gap-1 p-1 rounded-2xl sm:rounded-full bg-[#E6EFE9] border border-[#D6E4DB]', className)}>
      {tabs.map((tab) => {
        const isActive = tab.id === activeId;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={cn(
              'px-4 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer min-h-[38px]',
              isActive
                ? 'bg-[#123D36] text-[#F8F5EF] shadow-sm'
                : 'text-[#172822] hover:text-[#123D36]'
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export function Accordion({ items, defaultOpenIndex = null, className = '' }) {
  const [openIndex, setOpenIndex] = useState(defaultOpenIndex);
  return (
    <div className={cn('divide-y divide-[#E4DFD5] border-t border-b border-[#E4DFD5]', className)}>
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div key={item.id || item.question}>
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              className="w-full py-4 flex items-center justify-between gap-4 text-left text-[15px] font-semibold text-[#172822] hover:text-[#123D36] cursor-pointer"
            >
              <span>{item.question}</span>
              <ChevronDown
                className={cn('w-4 h-4 text-[#123D36] shrink-0 transition-transform duration-200', isOpen && 'rotate-180')}
                aria-hidden="true"
              />
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div {...accordionContent} className="overflow-hidden">
                  <div className="pb-4 text-sm text-[#455A52] leading-relaxed">{item.answer}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}

export function Tooltip({ content, children }) {
  const [visible, setVisible] = useState(false);
  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-[70] px-2.5 py-1.5 rounded-lg bg-[#0B2722] text-[#F8F5EF] text-xs font-medium whitespace-nowrap shadow-md pointer-events-none"
        >
          {content}
        </span>
      )}
    </span>
  );
}

export function FilterChip({ active = false, onClick, children, className = '' }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors duration-150 cursor-pointer whitespace-nowrap',
        active
          ? 'bg-[#123D36] text-[#F8F5EF] border-[#123D36]'
          : 'bg-[#FFFDFA] text-[#172822] border-[#D9D5CC] hover:border-[#123D36] hover:bg-[#E6EFE9]',
        className
      )}
    >
      {children}
    </button>
  );
}

export function SortControl({ value, options, onChange }) {
  return (
    <DropdownMenu
      label={`Sort: ${value}`}
      align="right"
      items={options.map((opt) => ({
        label: opt,
        active: opt === value,
        onSelect: () => onChange(opt),
      }))}
    />
  );
}

export function Pagination({ page, totalPages, onPageChange, className = '' }) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className={cn('inline-flex items-center gap-2', className)}>
      <button
        type="button"
        disabled={page <= 1}
        aria-label="Previous page"
        onClick={() => onPageChange(page - 1)}
        className="w-10 h-10 rounded-full border border-[#D9D5CC] bg-[#FFFDFA] flex items-center justify-center text-[#172822] hover:border-[#123D36] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
      </button>
      <span className="text-sm font-semibold text-[#455A52] px-2">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        disabled={page >= totalPages}
        aria-label="Next page"
        onClick={() => onPageChange(page + 1)}
        className="w-10 h-10 rounded-full border border-[#D9D5CC] bg-[#FFFDFA] flex items-center justify-center text-[#172822] hover:border-[#123D36] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
      >
        <ChevronRight className="w-4 h-4" aria-hidden="true" />
      </button>
    </nav>
  );
}

export function Breadcrumbs({ items, className = '' }) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1.5 text-xs text-[#566A62]">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          return (
            <li key={item.label} className="inline-flex items-center gap-1.5">
              {item.href && !isLast ? (
                <a href={item.href} className="hover:text-[#123D36] underline-offset-2 hover:underline">
                  {item.label}
                </a>
              ) : (
                <span aria-current={isLast ? 'page' : undefined} className={isLast ? 'font-semibold text-[#172822]' : ''}>
                  {item.label}
                </span>
              )}
              {!isLast && <ChevronRight className="w-3.5 h-3.5 text-[#8DA599]" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function CarouselControls({ onPrev, onNext, prevLabel = 'Previous slide', nextLabel = 'Next slide', className = '' }) {
  return (
    <div className={cn('inline-flex items-center gap-2', className)}>
      <button
        type="button"
        onClick={onPrev}
        aria-label={prevLabel}
        className="w-10 h-10 rounded-full border border-[#D9D5CC] bg-[#FFFDFA] flex items-center justify-center text-[#172822] hover:border-[#123D36] hover:bg-[#E6EFE9] cursor-pointer"
      >
        <ChevronLeft className="w-4 h-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onNext}
        aria-label={nextLabel}
        className="w-10 h-10 rounded-full border border-[#D9D5CC] bg-[#FFFDFA] flex items-center justify-center text-[#172822] hover:border-[#123D36] hover:bg-[#E6EFE9] cursor-pointer"
      >
        <ChevronRight className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}
