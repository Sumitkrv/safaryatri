// Curated Editorial Travel Gallery + Keyboard-Accessible Lightbox (Phase 07).
// Only renders verified photographs; supports Escape, ArrowLeft, ArrowRight, and focus trap.

import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, ZoomIn, ArrowUpRight } from 'lucide-react';
import SafeImage from '../SafeImage.jsx';
import useDialog from '../../hooks/useDialog.js';
import { GALLERY_ITEMS } from '../../data/homeContent.js';
import { modalBackdrop, modalPanel, EASE_EDITORIAL } from '../../design-system/motion.js';

export default function GalleryLightbox() {
  const [activeIndex, setActiveIndex] = useState(null);
  const isOpen = activeIndex !== null;

  const close = useCallback(() => setActiveIndex(null), []);
  const showPrev = useCallback(() => {
    setActiveIndex((idx) => (idx === null ? null : (idx - 1 + GALLERY_ITEMS.length) % GALLERY_ITEMS.length));
  }, []);
  const showNext = useCallback(() => {
    setActiveIndex((idx) => (idx === null ? null : (idx + 1) % GALLERY_ITEMS.length));
  }, []);

  const dialogRef = useDialog(isOpen, close);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        showPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        showNext();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, showPrev, showNext]);

  const activeItem = activeIndex !== null ? GALLERY_ITEMS[activeIndex] : null;

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 lg:auto-rows-[250px] gap-4 md:gap-5">
        {GALLERY_ITEMS.map((item, idx) => {
          // Exact 12-column, 2-row bento on desktop: left tile spans both rows (250 + 20 + 250 = 520px flush)
          // The six-tile bento pattern repeats for each further group of six.
          const slot = idx % 6;
          const spanClass =
            slot === 0
              ? 'sm:col-span-2 lg:col-span-4 lg:row-span-2 aspect-[4/3] sm:aspect-[16/9] lg:aspect-auto lg:h-full'
              : slot === 1
                ? 'lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:h-full'
                : slot === 2
                  ? 'lg:col-span-3 aspect-[4/3] lg:aspect-auto lg:h-full'
                  : slot === 3
                    ? 'lg:col-span-3 aspect-[4/3] lg:aspect-auto lg:h-full'
                    : slot === 4
                      ? 'lg:col-span-3 aspect-[4/3] lg:aspect-auto lg:h-full'
                      : 'lg:col-span-2 aspect-[4/3] lg:aspect-auto lg:h-full';

          return (
            <motion.button
              key={item.id}
              type="button"
              initial={{ opacity: 1, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.42, delay: idx * 0.04, ease: EASE_EDITORIAL }}
              onClick={() => setActiveIndex(idx)}
              aria-label={`Open ${item.label} photo`}
              className={`group relative overflow-hidden rounded-2xl bg-[#123D36] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#123D36] ${spanClass}`}
            >
              <SafeImage
                src={item.src}
                alt={`${item.label} — ${item.region}`}
                loading="lazy"
                decoding="async"
                className={`w-full h-full object-cover ${item.objectClass || 'object-center'} transition-transform duration-500 ease-out group-hover:scale-105`}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#0B2722]/92 via-[#0B2722]/30 to-transparent opacity-90 group-hover:opacity-100 transition-opacity"
              />
              <span
                aria-hidden="true"
                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-[#F8F5EF]/15 border border-[#F8F5EF]/35 text-[#F8F5EF] flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity backdrop-blur-[2px]"
              >
                <ZoomIn className="w-4 h-4" />
              </span>
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E7BE7B]">
                  {item.region}
                </p>
                <p
                  className="text-base sm:text-lg font-semibold text-[#F8F5EF] leading-snug mt-0.5"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {item.label}
                </p>
              </div>
            </motion.button>
          );
        })}
      </div>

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
              aria-label={`${activeItem.label} photo gallery viewer`}
              tabIndex={-1}
              {...modalPanel}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl bg-[#0B2722] border border-[#E7BE7B]/30 rounded-2xl overflow-hidden shadow-[0_32px_64px_-16px_rgba(0,0,0,0.6)]"
            >
              {/* Top bar */}
              <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#1E4F46]">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#E7BE7B]">
                    {activeIndex + 1} / {GALLERY_ITEMS.length} · {activeItem.region}
                  </p>
                  <p
                    className="text-base sm:text-lg font-semibold text-[#F8F5EF] truncate"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {activeItem.label}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label="Close photo viewer"
                  className="w-10 h-10 rounded-full border border-[#E7BE7B]/35 text-[#F8F5EF] hover:bg-[#F8F5EF]/10 flex items-center justify-center cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7BE7B]"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              {/* Image stage */}
              <div className="relative bg-[#071A17] flex items-center justify-center max-h-[68vh] min-h-[280px] overflow-hidden">
                <SafeImage
                  src={activeItem.src}
                  alt={`${activeItem.label} — ${activeItem.region}`}
                  className="max-h-[68vh] w-auto max-w-full object-contain"
                />

                <button
                  type="button"
                  onClick={showPrev}
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0B2722]/85 border border-[#E7BE7B]/40 text-[#F8F5EF] hover:bg-[#123D36] flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7BE7B]"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-[#0B2722]/85 border border-[#E7BE7B]/40 text-[#F8F5EF] hover:bg-[#123D36] flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7BE7B]"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              {/* Footer link */}
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-t border-[#1E4F46] bg-[#0B2722]">
                <p className="text-xs text-[#D6E4DB]/80">
                  Use left and right arrow keys to browse, or Escape to close.
                </p>
                <Link
                  to={activeItem.to}
                  onClick={close}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#E7BE7B] hover:text-[#F8F5EF] transition-colors"
                >
                  Explore this region <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
