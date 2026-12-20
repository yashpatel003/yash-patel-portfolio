import { useEffect } from 'react';

/**
 * Scroll-reveal: sets `data-shown` to [data-reveal] and [data-stagger] elements as they
 * enter the viewport (once). Children of [data-stagger] get an index (--i) for cascading.
 *
 * Safety nets so nothing is ever left invisible:
 *  - the hidden state only applies under html.reveal-on, set here (no JS → content visible);
 *  - a rAF-throttled scroll check reveals anything already above the viewport bottom
 *    (covers fast flings and anchor jumps that skip past an element);
 *  - printing reveals everything.
 */
export function useReveal() {
  useEffect(() => {
    const root = document.documentElement;
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal], [data-stagger]'));
    els.forEach((el) => {
      if (el.hasAttribute('data-stagger')) {
        Array.from(el.children).forEach((c, i) => (c as HTMLElement).style.setProperty('--i', String(Math.min(i, 14))));
      }
    });
    const pending = new Set(els);
    let io: IntersectionObserver | undefined;
    const show = (el: Element) => { el.setAttribute('data-shown', ''); pending.delete(el as HTMLElement); io?.unobserve(el); };
    const showAll = () => pending.forEach(show);

    if (!('IntersectionObserver' in window)) { els.forEach((el) => el.setAttribute('data-shown', '')); return; }
    root.classList.add('reveal-on');

    io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) show(e.target); }),
      { rootMargin: '0px 0px -10% 0px', threshold: 0.05 },
    );
    els.forEach((el) => io?.observe(el));

    let raf = 0;
    const sweep = () => {
      raf = 0;
      const limit = window.innerHeight;
      pending.forEach((el) => { if (el.getBoundingClientRect().top < limit) show(el); });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(sweep); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('beforeprint', showAll);
    return () => {
      io?.disconnect(); io = undefined;
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('beforeprint', showAll);
    };
  }, []);
}
