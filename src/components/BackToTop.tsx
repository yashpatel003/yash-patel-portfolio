import { useEffect, useState } from 'react';
import { scrollToSection } from '../lib/scroll';
import { IconArrowUp } from './Icons';

export function BackToTop() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 0.9);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
  return (
    <button type="button" className={`to-top no-print${show ? ' is-visible' : ''}`} aria-label="Back to top"
      tabIndex={show ? 0 : -1} aria-hidden={!show} onClick={() => scrollToSection('top')}>
      <IconArrowUp size={18} />
    </button>
  );
}
