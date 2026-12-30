// Reusable Framer Motion presets for Safar Hamara (Phase 04).
// Restrained, editorial timing that respects <MotionConfig reducedMotion="user">.

export const EASE_EDITORIAL = [0.22, 1, 0.36, 1];
export const EASE_STANDARD = [0.4, 0, 0.2, 1];

export const DURATION = Object.freeze({
  fast: 0.16,
  base: 0.28,
  slow: 0.48,
});

export const TRANSITION_FAST = { duration: DURATION.fast, ease: EASE_STANDARD };
export const TRANSITION_STANDARD = { duration: DURATION.base, ease: EASE_EDITORIAL };
export const TRANSITION_SLOW = { duration: DURATION.slow, ease: EASE_EDITORIAL };

export const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: DURATION.slow, delay, ease: EASE_EDITORIAL },
});

export const revealSection = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.slow, delay: i * 0.06, ease: EASE_EDITORIAL },
  }),
};

export const modalBackdrop = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: DURATION.fast, ease: 'easeOut' } },
  exit: { opacity: 0, transition: { duration: DURATION.fast, ease: 'easeIn' } },
};

export const modalPanel = {
  initial: { opacity: 0, y: 16, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1, transition: TRANSITION_STANDARD },
  exit: { opacity: 0, y: 10, scale: 0.98, transition: TRANSITION_FAST },
};

export const drawerPanel = (side = 'right') => ({
  initial: { x: side === 'right' ? '100%' : side === 'left' ? '-100%' : 0, y: side === 'bottom' ? '100%' : 0 },
  animate: { x: 0, y: 0, transition: { duration: 0.34, ease: EASE_EDITORIAL } },
  exit: { x: side === 'right' ? '100%' : side === 'left' ? '-100%' : 0, y: side === 'bottom' ? '100%' : 0, transition: { duration: 0.22, ease: EASE_STANDARD } },
});

export const dropdownPanel = {
  initial: { opacity: 0, y: 6, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1, transition: TRANSITION_FAST },
  exit: { opacity: 0, y: 4, scale: 0.98, transition: { duration: 0.12 } },
};

export const accordionContent = {
  initial: { height: 0, opacity: 0 },
  animate: { height: 'auto', opacity: 1, transition: { duration: DURATION.base, ease: EASE_EDITORIAL } },
  exit: { height: 0, opacity: 0, transition: { duration: 0.2, ease: EASE_STANDARD } },
};
