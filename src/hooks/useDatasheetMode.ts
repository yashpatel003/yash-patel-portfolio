import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

const KEY = 'yp-datasheet-mode';

/**
 * Datasheet Mode: a clean, high-contrast, print-friendly specification layout.
 * Printing always uses it — the previous mode is restored afterwards.
 */
export function useDatasheetMode() {
  const [on, setOn] = useState<boolean>(() => {
    try { return localStorage.getItem(KEY) === '1'; } catch { return false; }
  });
  const printing = useRef<boolean | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.mode = on ? 'datasheet' : 'scope';
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', on ? '#FFFFFF' : '#0B0E14');
    if (printing.current === null) {
      try { localStorage.setItem(KEY, on ? '1' : '0'); } catch { /* storage unavailable */ }
    }
  }, [on]);

  useEffect(() => {
    const before = () => {
      setOn((prev) => { printing.current = prev; return prev; });
      flushSync(() => setOn(true));
    };
    const after = () => {
      const prev = printing.current;
      if (prev !== null) {
        setOn(prev);
        window.setTimeout(() => { printing.current = null; }, 0);
      }
    };
    window.addEventListener('beforeprint', before);
    window.addEventListener('afterprint', after);
    return () => {
      window.removeEventListener('beforeprint', before);
      window.removeEventListener('afterprint', after);
    };
  }, []);

  const toggle = useCallback(() => setOn((v) => !v), []);
  return { on, toggle, setOn };
}
