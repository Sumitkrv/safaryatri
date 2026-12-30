import { useEffect, useRef } from 'react';

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Keyboard behaviour for an overlay: focus moves in, Tab stays inside,
// Escape closes, and focus returns to where it was.
export default function useDialog(open, onClose) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);

  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.activeElement;
    const items = () => [...(ref.current?.querySelectorAll(FOCUSABLE) ?? [])].filter((el) => el.getClientRects().length);
    const timer = setTimeout(() => (items()[0] ?? ref.current)?.focus(), 50);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const list = items();
      if (!list.length) return;
      const inside = ref.current.contains(document.activeElement);
      if (e.shiftKey && (!inside || document.activeElement === list[0])) {
        e.preventDefault();
        list[list.length - 1].focus();
      } else if (!e.shiftKey && (!inside || document.activeElement === list[list.length - 1])) {
        e.preventDefault();
        list[0].focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('keydown', onKeyDown);
      previous?.focus?.({ preventScroll: true });
    };
  }, [open]);

  return ref;
}
