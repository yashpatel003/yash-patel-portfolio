import { useEffect, useRef, useState } from 'react';
import { site } from '../config/site';
import { navItems } from '../data/content';
import { useActiveSection } from '../hooks/useActiveSection';
import { scrollToSection } from '../lib/scroll';
import { IconClose, IconDownload, IconMenu, IconTerminal } from './Icons';

const ids = navItems.map((n) => n.id);

export function Nav() {
  const active = useActiveSection(ids);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuBtn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    document.body.classList.add('no-scroll');
    panel.current?.querySelector<HTMLElement>('a')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setOpen(false); menuBtn.current?.focus(); }
    };
    const onResize = () => { if (window.innerWidth > 960) setOpen(false); };
    window.addEventListener('keydown', onKey);
    window.addEventListener('resize', onResize);
    return () => {
      document.body.classList.remove('no-scroll');
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onResize);
    };
  }, [open]);

  const go = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setOpen(false);
    scrollToSection(id);
  };

  return (
    <header className={`nav${scrolled ? ' is-scrolled' : ''}`}>
      <div className="nav__inner container">
        <a href="#top" className="nav__brand" onClick={(e) => go(e, 'top')} aria-label={`${site.name} — back to top`}>
          <span className="nav__mark" aria-hidden="true">
            <svg viewBox="0 0 32 32" width="28" height="28">
              <rect x="6" y="6" width="20" height="20" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
              {[10, 14, 18, 22].map((p) => (
                <g key={p} stroke="currentColor" strokeWidth="1.5">
                  <line x1={p} y1="2" x2={p} y2="6" /><line x1={p} y1="26" x2={p} y2="30" />
                  <line x1="2" y1={p} x2="6" y2={p} /><line x1="26" y1={p} x2="30" y2={p} />
                </g>
              ))}
              <text x="16" y="19.5" textAnchor="middle" fontSize="8.5" fontFamily="var(--font-mono)" fill="currentColor" fontWeight="700">{site.initials}</text>
            </svg>
          </span>
          <span className="nav__name">{site.name}</span>
        </a>

        <nav aria-label="Primary" className="nav__links">
          <ul>
            {navItems.map((n) => (
              <li key={n.id}>
                <a href={`#${n.id}`} onClick={(e) => go(e, n.id)} aria-current={active === n.id ? 'true' : undefined}
                  className={active === n.id ? 'is-active' : undefined}>
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="nav__actions">
          <a className="btn btn--ghost btn--sm nav__resume" href={site.resumeUrl} download={site.resumeFileName}>
            <IconDownload size={15} /> Résumé
          </a>
          <button ref={menuBtn} type="button" className="nav__menu-btn" aria-expanded={open} aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen((v) => !v)}>
            {open ? <IconClose size={20} /> : <IconMenu size={20} />}
          </button>
        </div>
      </div>

      <div id="mobile-menu" ref={panel} className={`mobile-menu${open ? ' is-open' : ''}`} hidden={!open}>
        <nav aria-label="Mobile">
          <ol>
            {navItems.map((n, i) => (
              <li key={n.id}>
                <a href={`#${n.id}`} onClick={(e) => go(e, n.id)}>
                  <span className="mobile-menu__idx">0x{String(i + 1).padStart(2, '0')}</span>
                  {n.label}
                </a>
              </li>
            ))}
          </ol>
          <div className="mobile-menu__actions">
            <a className="btn btn--primary btn--block" href={site.resumeUrl} download={site.resumeFileName}>
              <IconDownload size={16} /> Download Résumé
            </a>
            <button type="button" className="btn btn--ghost btn--block"
              onClick={() => { setOpen(false); window.dispatchEvent(new Event('open-terminal')); }}>
              <IconTerminal size={16} /> Open Terminal
            </button>
          </div>
        </nav>
      </div>
    </header>
  );
}
