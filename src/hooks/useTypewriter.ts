import { useEffect, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

/** Types `text` out one character at a time after `delay` ms (instant under reduced motion). */
export function useTypewriter(text: string, delay = 600, speed = 38) {
  const reduced = useReducedMotion();
  const [n, setN] = useState(reduced ? text.length : 0);

  useEffect(() => {
    if (reduced) { setN(text.length); return; }
    setN(0);
    let i = 0;
    let timer = 0;
    const tick = () => {
      i += 1;
      setN(i);
      if (i < text.length) timer = window.setTimeout(tick, speed + (text[i - 1] === ' ' ? 30 : 0));
    };
    timer = window.setTimeout(tick, delay);
    return () => window.clearTimeout(timer);
  }, [text, delay, speed, reduced]);

  return { typed: text.slice(0, n), done: n >= text.length };
}
