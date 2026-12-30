// Editorial Tour Package Photo Gallery + Accessible Keyboard Lightbox (Phase 16).
// Displays only genuine representative regional/destination photography with transparent captions.

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Images, X } from 'lucide-react';
import SafeImage from '../SafeImage.jsx';
import useDialog from '../../hooks/useDialog.js';
import { modalBackdrop, modalPanel } from '../../design-system/motion.js';

export default function PackageGallery({ items = [], packageName }) {
  const [activeIndex, setActiveIndex] = useState(null);
  const isOpen = activeIndex !== null;

  const close = useCallback(() => setActiveIndex(null), []);
  const prev = useCallback(() => {
    setActiveIndex((idx) => (idx === null ? null : (idx - 1 + items.length) % items.length));
  }, [items.length]);
  const next = useCallback(() => {
    setActiveIndex((idx) => (idx === null ? null : (idx + 1) % items.length));
  }, [items.length]);

  const dialogRef = useDialog(isOpen, close);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        next();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, prev, next]);

  if (!items || items.length === 0) return null;

  const primary = items[0];
  const thumbs = items.slice(1, 5);
  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <div className="space-y-3">
      <div className={`grid gap-3 ${thumbs.length > 0 ? 'grid-cols-1 md:grid-cols-12' : 'grid-cols-1'}`}>
        {/* Primary photo */}
        <button
          type="button"
          onClick={() => setActiveIndex(0)}
          aria-label={`View photo: ${primary.caption}`}
          className={`group relative overflow-hidden rounded-2xl bg-[#123D36] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36] ${
            thumbs.length > 0 ? 'md:col-span-7 aspect-[16/10] md:aspect-auto md:min-h-[320px]' : 'aspect-[16/9]'
          }`}
        >
          <SafeImage
            src={primary.src}
            alt={primary.caption}
            sizes={thumbs.length > 0 ? '(max-width: 768px) 100vw, 55vw' : '100vw'}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#0B2722]/75 via-transparent to-transparent"
          />
          <span className="absolute bottom-3 left-3.5 right-3.5 text-xs font-semibold text-[#F8F5EF]">
            {primary.caption}
          </span>
        </button>

        {/* Supporting thumbnails — balanced grid with zero orphan cells for 1, 2, 3, or 4 thumbs */}
        {thumbs.length > 0 && (
          <div className={`md:col-span-5 grid gap-3 ${thumbs.length === 1 ? 'grid-cols-1' : 'grid-cols-2'}`}>
            {thumbs.map((item, i) => {
              const realIdx = i + 1;
              const isLast = i === thumbs.length - 1 && items.length > 1;
              const spanFull = thumbs.length === 3 && i === 0;
              return (
                <button
                  key={`${item.src}-${realIdx}`}
                  type="button"
                  onClick={() => setActiveIndex(realIdx)}
                  aria-label={`View photo: ${item.caption}`}
                  className={`group relative ${spanFull ? 'col-span-2' : ''} aspect-[4/3] md:aspect-auto md:min-h-[154px] overflow-hidden rounded-2xl bg-[#123D36] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36]`}
                >
                  <SafeImage
                    src={item.src}
                    alt={item.caption}
                    sizes="(max-width: 768px) 50vw, 22vw"
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0B2722]/75 via-transparent to-transparent"
                  />
                  {isLast && (
                    <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#0B2722]/85 border border-[#E7BE7B]/45 text-[11px] font-semibold text-[#F8F5EF]">
                      <Images className="w-3.5 h-3.5 text-[#E7BE7B]" aria-hidden="true" />
                      All {items.length} photos
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <p className="text-xs text-[#566A62]">
        Representative destination photography from the Safar Hamara catalog — images do not represent confirmed hotels, vehicles, or room interiors.
      </p>

      {/* Accessible Lightbox */}
      <AnimatePresence>
        {activeItem && (
          <motion.div
            {...modalBackdrop}
            className="fixed inset-0 z-[100] bg-[#0B2722]/92 flex items-center justify-center p-4 sm:p-6"
            onClick={close}
          >
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label={`${packageName} photo gallery`}
              tabIndex={-1}
              {...modalPanel}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl bg-[#0B2722] border border-[#E7BE7B]/30 rounded-2xl overflow-hidden shadow-[0_32px_64px_-16px_rgba(0,0,0,0.6)]"
            >
              <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#1E4F46]">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E7BE7B]">
                    {activeIndex + 1} / {items.length} · {packageName}
                  </p>
                  <p className="text-base font-semibold text-[#F8F5EF] truncate" style={{ fontFamily: 'var(--font-display)' }}>
                    {activeItem.caption}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close photo viewer"
                  className="w-10 h-10 rounded-full border border-[#E7BE7B]/35 text-[#F8F5EF] hover:bg-[#F8F5EF]/10 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <div className="relative bg-[#071A17] flex items-center justify-center max-h-[68vh] min-h-[280px] overflow-hidden">
                <SafeImage
                  src={activeItem.src}
                  alt={activeItem.caption}
                  sizes="100vw"
                  className="max-h-[68vh] w-auto max-w-full object-contain"
                />
                {items.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={prev}
                      aria-label="Previous photo"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0B2722]/85 border border-[#E7BE7B]/40 text-[#F8F5EF] hover:bg-[#123D36] flex items-center justify-center cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={next}
                      aria-label="Next photo"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0B2722]/85 border border-[#E7BE7B]/40 text-[#F8F5EF] hover:bg-[#123D36] flex items-center justify-center cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>

              <div className="px-5 py-3 border-t border-[#1E4F46] text-xs text-[#D6E4DB]/85">
                {activeItem.note} · Use left/right arrow keys to browse or Escape to close.
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
