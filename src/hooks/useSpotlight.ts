import { useEffect } from 'react';

/**
 * Pointer-driven card effects for [data-spotlight] elements (fine pointers only):
 *  - --mx / --my: cursor position, for the soft glow;
 *  - --rx / --ry: a subtle 3D tilt toward the cursor (off for reduced motion / Datasheet Mode).
 * Large cards (wider than 700px) tilt less so text stays easy to read.
 */
export function useSpotlight() {
  useEffect(() => {
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let raf = 0;
    let current: HTMLElement | null = null;

    const reset = (el: HTMLElement) => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
      delete el.dataset.tilting;
    };

    const onMove = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>('[data-spotlight]') ?? null;
      if (current && current !== el) reset(current);
      current = el;
      if (!el) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left, y = e.clientY - r.top;
        el.style.setProperty('--mx', `${x}px`);
        el.style.setProperty('--my', `${y}px`);
        // Cards using the component-level useTilt3d (.tilt-3d) handle their own tilt.
        const tiltOff = el.classList.contains('tilt-3d') || reduced.matches || document.documentElement.dataset.mode === 'datasheet' || !el.hasAttribute('data-shown');
        if (tiltOff) return;
        const max = r.width > 700 ? 1.6 : 4;
        el.style.setProperty('--rx', `${((0.5 - y / r.height) * max).toFixed(2)}deg`);
        el.style.setProperty('--ry', `${((x / r.width - 0.5) * max).toFixed(2)}deg`);
        el.dataset.tilting = '';
      });
    };
    const onLeaveDoc = () => { if (current) reset(current); current = null; };

    document.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeaveDoc);
    return () => {
      document.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeaveDoc);
      cancelAnimationFrame(raf);
    };
  }, []);
}
