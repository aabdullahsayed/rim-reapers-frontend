import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

/** Mobile menu state. Closes on navigation, Escape, or when the screen gets wider than maxWidth. */
export function useMenu(maxWidth) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const wide = window.matchMedia(`(min-width: ${maxWidth + 1}px)`);
    const close = () => setOpen(false);
    const onKey = (e) => e.key === 'Escape' && close();

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    wide.addEventListener('change', close);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
      wide.removeEventListener('change', close);
    };
  }, [open, maxWidth]);

  return { open, toggle: () => setOpen((v) => !v), close: () => setOpen(false) };
}
