import { useCallback, useRef, type CSSProperties, type MouseEvent } from 'react';
import { useReducedMotion } from './useReducedMotion';

interface TiltOptions {
  /** Maximum tilt angle in degrees (default: 7) */
  max?: number;
}

/**
 * Lightweight GPU-accelerated 3D tilt hook.
 * Sets --rx, --ry, --mx, --my CSS variables on the target element.
 */
export function useTilt3d<T extends HTMLElement = HTMLDivElement>({ max = 7 }: TiltOptions = {}) {
  const ref = useRef<T | null>(null);
  const reduced = useReducedMotion();

  const onMouseMove = useCallback(
    (e: MouseEvent<T>) => {
      if (reduced) return;
      const el = ref.current ?? e.currentTarget;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;

      const rx = (0.5 - py) * (max * 2);
      const ry = (px - 0.5) * (max * 2);

      el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      el.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    },
    [max, reduced],
  );

  const onMouseLeave = useCallback((e: MouseEvent<T>) => {
    const el = ref.current ?? e.currentTarget;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  }, []);

  const style: CSSProperties = {
    '--rx': '0deg',
    '--ry': '0deg',
    '--mx': '50%',
    '--my': '50%',
  } as CSSProperties;

  return { ref, style, onMouseMove, onMouseLeave };
}
