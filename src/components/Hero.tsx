import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import { site } from '../config/site';
import { publication } from '../data/content';
import { useTypewriter } from '../hooks/useTypewriter';
import { scrollToSection } from '../lib/scroll';
import { CircuitBackground } from './CircuitBackground';
import { IconArrowRight, IconCheck, IconCopy, IconDownload, IconGithub, IconLinkedin, IconPin } from './Icons';
import { McuChip } from './McuChip';

const focusAreas = ['Embedded C', 'FreeRTOS', 'Zephyr', 'Bluetooth LE Audio', 'Cortex-M33', 'CAN-FD'];

/** Stagger index for the load-in sequence */
const d = (i: number) => ({ '--d': i } as CSSProperties);

export function Hero() {
  const [copied, setCopied] = useState(false);
  const go = (id: string) => (e: MouseEvent) => { e.preventDefault(); scrollToSection(id); };
  const words = site.name.split(' ');
  const { typed, done } = useTypewriter(site.title, 900);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(site.contact.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${site.contact.email}`;
    }
  };

  const status = [
    { k: 'Focus', v: 'Real-time firmware & Bluetooth LE Audio', target: 'experience' },
    { k: 'Building', v: 'An RTOS platform for autonomous robots', target: 'projects' },
    { k: 'Published', v: 'Affordable LE Audio test automation', target: 'publication', title: publication.title },
  ];

  // Depth parallax: the copy and the 3D board drift in opposite directions with the pointer,
  // and (on desktop) the hero recedes in 3D as you scroll past it.
  const heroRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = heroRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0, px = 0, py = 0;
    const paint = () => {
      raf = 0;
      el.style.setProperty('--px', px.toFixed(3));
      el.style.setProperty('--py', py.toFixed(3));
      el.style.setProperty('--sp', Math.min(1, window.scrollY / Math.max(1, el.offsetHeight)).toFixed(3));
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(paint); };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      px = e.clientX / window.innerWidth - 0.5;
      py = e.clientY / window.innerHeight - 0.5;
      queue();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', queue, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', queue);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="top" ref={heroRef} className="hero" aria-labelledby="hero-title">
      <CircuitBackground />
      <div className="hero__floor" aria-hidden="true" />
      <div className="container hero__grid">
        <div className="hero__copy">
          <p className="hero__eyebrow load-in" style={d(0)}>
            <span className="led" aria-hidden="true" />
            <span>firmware@{site.social.githubHandle}</span>
            <span className="hero__eyebrow-sep" aria-hidden="true">~</span>
            <span className="hero__loc"><IconPin size={13} /> {site.location}</span>
          </p>

          <h1 id="hero-title" className="hero__title">
            {words.map((w, i) => (
              <span key={w} className={`hero__word ${i === 0 ? 'hero__first' : 'hero__last'}`}>
                <span className="hero__word-inner" style={d(i + 1)}>{w}</span>
              </span>
            ))}
          </h1>

          <p className="hero__role">
            <span className="sr-only">{site.title}</span>
            <span aria-hidden="true">
              <span className="hero__role-bracket">[</span>
              <span className="hero__role-text">{typed}</span>
              {done && <span className="hero__role-bracket is-shown">]</span>}
              <span className={`caret${done ? '' : ' caret--typing'}`} />
            </span>
          </p>

          <p className="hero__intro load-in" style={d(4)}>{site.intro}</p>
          <p className="hero__about load-in" style={d(5)}>{site.about}</p>

          <ul className="hero__focus" aria-label="Focus areas">
            {focusAreas.map((f, i) => <li key={f} className="load-in load-in--chip" style={d(6 + i * 0.35)}>{f}</li>)}
          </ul>

          <div className="hero__cta load-in" style={d(8)}>
            <a className="btn btn--primary btn--shine" href={site.resumeUrl} download={site.resumeFileName}>
              <IconDownload size={17} /> Download Résumé
            </a>
            <a className="btn btn--ghost" href="#projects" onClick={go('projects')}>
              View Projects <IconArrowRight size={17} />
            </a>
            <span className="hero__social">
              <button
                type="button"
                className={`btn btn--ghost btn--sm hero__copy${copied ? ' is-copied' : ''}`}
                onClick={copyEmail}
                aria-label="Copy email address"
              >
                {copied ? <IconCheck size={15} /> : <IconCopy size={15} />}
                <span>{copied ? 'Copied!' : 'Copy Email'}</span>
              </button>
              <a className="icon-btn" href={site.social.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile (opens in new tab)">
                <IconGithub size={19} />
              </a>
              <a className="icon-btn" href={site.social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile (opens in new tab)">
                <IconLinkedin size={18} />
              </a>
            </span>
          </div>
        </div>

        <div className="hero__visual load-in load-in--scale" style={d(3)}>
          <McuChip />
        </div>
      </div>

      <div className="container">
        <ul className="hero__status load-in" style={d(9)} aria-label="Currently">
          {status.map((s) => (
            <li key={s.k}>
              <a href={`#${s.target}`} onClick={go(s.target)} className="hero__status-item" title={s.title}>
                <span className="hero__status-k">{s.k}</span>
                <span className="hero__status-v">{s.v}</span>
                <IconArrowRight size={14} className="hero__status-go" />
              </a>
            </li>
          ))}
        </ul>
      </div>

      <a href="#experience" className="hero__scroll no-print" onClick={go('experience')} aria-label="Scroll to experience">
        <span className="hero__scroll-line" aria-hidden="true" />
      </a>
    </section>
  );
}
