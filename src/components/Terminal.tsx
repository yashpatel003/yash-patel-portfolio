import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { site } from '../config/site';
import { award, education, projects, publication, roles, skillGroups } from '../data/content';
import { scrollToSection } from '../lib/scroll';
import { IconClose } from './Icons';

type Line = { id: number; kind: 'in' | 'out' | 'err' | 'sys'; content: ReactNode };

interface Props {
  datasheet: boolean;
  onToggleDatasheet: () => void;
}

const PROMPT = `${site.social.githubHandle}@fw:~$`;

const COMMANDS: { name: string; desc: string }[] = [
  { name: 'help', desc: 'list available commands' },
  { name: 'experience', desc: 'career timeline → #experience' },
  { name: 'projects', desc: 'featured case studies → #projects' },
  { name: 'skills', desc: 'technical stack → #skills' },
  { name: 'blog', desc: 'published article → #publication' },
  { name: 'contact', desc: 'ways to reach me → #contact' },
  { name: 'education', desc: 'degree & institution → #education' },
  { name: 'whoami', desc: 'one-line profile' },
  { name: 'resume', desc: 'download the résumé PDF' },
  { name: 'datasheet', desc: 'toggle Datasheet Mode' },
  { name: 'clear', desc: 'clear the screen' },
  { name: 'exit', desc: 'close the terminal' },
];

const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;

/** Floating terminal drawer with real commands that navigate the page. */
export function Terminal({ datasheet, onToggleDatasheet }: Props) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const idRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const push = useCallback((kind: Line['kind'], content: ReactNode) => {
    setLines((ls) => [...ls, { id: idRef.current++, kind, content }]);
  }, []);

  const boot = useCallback(() => {
    setLines([]);
    push('sys', <>FW-SHELL v1.0 · {site.name} · {site.title}</>);
    push('sys', <>Type <b>help</b> to list commands. ↑/↓ history · Tab completes · Esc closes.</>);
  }, [push]);

  useEffect(() => { boot(); }, [boot]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    screenRef.current?.scrollTo({ top: screenRef.current.scrollHeight });
  }, [lines, open]);

  // On phones the button waits until the hero is scrolled past, so it never covers the hero buttons
  const [pastHero, setPastHero] = useState(false);
  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.55);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Other components (e.g. the mobile menu) can open the terminal
  useEffect(() => {
    const open = () => setOpen(true);
    window.addEventListener('open-terminal', open);
    return () => window.removeEventListener('open-terminal', open);
  }, []);

  // Global shortcut: Ctrl/Cmd + ` toggles the terminal
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === '`') { e.preventDefault(); setOpen((o) => !o); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const close = () => { setOpen(false); triggerRef.current?.focus(); };

  const navigate = (id: string) => {
    scrollToSection(id);
    // Keep focus in the shell on large screens; on phones the drawer covers the page, so close it
    if (window.matchMedia('(max-width: 720px)').matches) setOpen(false);
    else window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 50);
  };

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase();
    push('in', raw);
    if (!cmd) return;
    setHistory((h) => [raw, ...h].slice(0, 50));
    setHIdx(-1);

    switch (cmd) {
      case 'help':
        push('out', (
          <table className="term__table"><tbody>
            {COMMANDS.map((c) => <tr key={c.name}><td className="term__cmd">{c.name}</td><td>{c.desc}</td></tr>)}
          </tbody></table>
        ));
        break;
      case 'experience':
        push('out', (
          <div>
            {roles.map((r) => (
              <div key={r.id} className="term__block">
                <span className="term__hl">{r.title}</span>{r.current && <span className="term__ok"> [ACTIVE]</span>}
                <br /><span className="term__dim">{r.period}</span>
                <br />→ {r.summary}
              </div>
            ))}
            <span className="term__dim">↳ scrolled to #experience</span>
          </div>
        ));
        navigate('experience');
        break;
      case 'projects':
        push('out', (
          <div>
            {projects.map((p) => (
              <div key={p.id} className="term__block">
                <span className="term__hl">[{p.index}] {p.name}</span> — {p.tagline}
                <br /><span className="term__dim">{p.tech.join(' · ')}</span>
                {site.projectRepos[p.id] && <><br />source: <a href={site.projectRepos[p.id]} {...ext}>{site.projectRepos[p.id].replace('https://', '')}</a></>}
              </div>
            ))}
            <span className="term__dim">↳ scrolled to #projects — use “Inspect Architecture” for the deep dive</span>
          </div>
        ));
        navigate('projects');
        break;
      case 'skills':
        push('out', (
          <div>
            {skillGroups.map((g) => (
              <div key={g.id} className="term__block">
                <span className="term__hl">{g.port} {g.name}</span><br />{g.items.join(', ')}
              </div>
            ))}
            <span className="term__dim">↳ scrolled to #skills</span>
          </div>
        ));
        navigate('skills');
        break;
      case 'blog':
        push('out', (
          <div>
            <span className="term__hl">“{publication.title}”</span>
            <br />{publication.publisher} · <a href={publication.url} {...ext}>open article ↗</a>
            <br /><span className="term__dim">↳ scrolled to #publication</span>
          </div>
        ));
        navigate('publication');
        break;
      case 'contact':
        push('out', (
          <div>
            email&nbsp;&nbsp;&nbsp; <a href={`mailto:${site.contact.email}`}>{site.contact.email}</a>
            <br />phone&nbsp;&nbsp;&nbsp; <a href={`tel:${site.contact.phoneHref}`}>{site.contact.phoneDisplay}</a>
            <br />linkedin <a href={site.social.linkedin} {...ext}>{site.social.linkedin.replace('https://', '')}</a>
            <br />github&nbsp;&nbsp; <a href={site.social.github} {...ext}>{site.social.github.replace('https://', '')}</a>
            <br /><span className="term__dim">↳ scrolled to #contact</span>
          </div>
        ));
        navigate('contact');
        break;
      case 'education':
        push('out', (
          <div>
            <span className="term__hl">{education.degree}</span>
            <br />{education.institution}, {education.city} · {education.period} · CGPA {education.cgpa}/{education.cgpaScale}
            <br />award: {award.name} for {award.category}
          </div>
        ));
        navigate('education');
        break;
      case 'whoami':
        push('out', <>{site.name} — {site.title}, {site.location}.<br />{site.intro}</>);
        break;
      case 'resume': {
        const a = document.createElement('a');
        a.href = site.resumeUrl;
        a.download = site.resumeFileName;
        document.body.appendChild(a); a.click(); a.remove();
        push('out', <>Downloading <a href={site.resumeUrl} download={site.resumeFileName}>{site.resumeFileName}</a>…</>);
        break;
      }
      case 'datasheet':
        onToggleDatasheet();
        push('out', <>Datasheet Mode {datasheet ? 'OFF — scope display restored' : 'ON — print-friendly spec layout'}.</>);
        break;
      case 'clear':
      case 'cls':
        setLines([]);
        break;
      case 'exit':
      case 'quit':
        close();
        break;
      case 'sudo':
      case 'sudo su':
        push('err', 'Permission denied: this shell runs in user mode only.');
        break;
      default:
        push('err', <>command not found: {raw.trim()} — type <b>help</b></>);
    }
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); run(input); setInput(''); }
    else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const n = Math.min(hIdx + 1, history.length - 1);
      if (n >= 0) { setHIdx(n); setInput(history[n]); }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const n = hIdx - 1;
      setHIdx(Math.max(n, -1));
      setInput(n >= 0 ? history[n] : '');
    } else if (e.key === 'Tab') {
      const pre = input.trim().toLowerCase();
      if (!pre) return;
      e.preventDefault();
      const matches = COMMANDS.filter((c) => c.name.startsWith(pre));
      if (matches.length === 1) setInput(matches[0].name);
      else if (matches.length > 1) push('sys', matches.map((m) => m.name).join('   '));
    } else if (e.key === 'Escape') {
      e.preventDefault(); close();
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault(); setLines([]);
    }
  };

  return (
    <>
      <button ref={triggerRef} type="button" className={`term-fab no-print${open ? ' is-hidden' : ''}${pastHero ? ' is-past-hero' : ''}`}
        onClick={() => setOpen(true)} aria-haspopup="dialog" aria-expanded={open} aria-controls="terminal"
        title="Open terminal (Ctrl + `)">
        <span className="term-fab__prompt" aria-hidden="true">&gt;_</span> Terminal
      </button>

      <div id="terminal" className={`term no-print${open ? ' is-open' : ''}`} role="dialog" aria-modal="false"
        aria-label="Interactive terminal" hidden={!open}
        onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); } }}>
        <div className="term__bar">
          <span className="code__dots" aria-hidden="true"><i /><i /><i /></span>
          <span className="term__title">fw-shell — {site.social.githubHandle}</span>
          <button type="button" className="icon-btn icon-btn--sm" onClick={close} aria-label="Close terminal">
            <IconClose size={16} />
          </button>
        </div>
        <div ref={screenRef} className="term__screen" onClick={() => inputRef.current?.focus({ preventScroll: true })}
          role="log" aria-live="polite" aria-label="Terminal output">
          {lines.map((l) => (
            <div key={l.id} className={`term__line term__line--${l.kind}`}>
              {l.kind === 'in' && <span className="term__prompt" aria-hidden="true">{PROMPT} </span>}
              {l.content}
            </div>
          ))}
          <div className="term__input-row">
            <label htmlFor="term-input" className="term__prompt">{PROMPT}</label>
            <input id="term-input" ref={inputRef} className="term__input" value={input}
              onChange={(e) => setInput(e.target.value)} onKeyDown={onKey}
              autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false}
              aria-describedby="term-hint" enterKeyHint="send" />
          </div>
        </div>
        <div className="term__chips" id="term-hint">
          {['help', 'experience', 'projects', 'skills', 'blog', 'contact', 'clear'].map((c) => (
            <button key={c} type="button" className="term__chip" onClick={() => { run(c); inputRef.current?.focus({ preventScroll: true }); }}>
              {c}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
