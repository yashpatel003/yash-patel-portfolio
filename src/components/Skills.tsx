import { useId, useState, type ReactNode } from 'react';
import { skillGroups } from '../data/content';
import { SectionHeader } from './SectionHeader';

/** Wrap every case-insensitive occurrence of `needle` in <mark>. */
function highlight(text: string, needle: string): ReactNode {
  if (!needle) return text;
  const lower = text.toLowerCase();
  const out: ReactNode[] = [];
  let from = 0;
  let at = lower.indexOf(needle, from);
  while (at !== -1) {
    if (at > from) out.push(text.slice(from, at));
    out.push(<mark key={at}>{text.slice(at, at + needle.length)}</mark>);
    from = at + needle.length;
    at = lower.indexOf(needle, from);
  }
  if (from < text.length) out.push(text.slice(from));
  return out;
}

export function Skills() {
  const [q, setQ] = useState('');
  const inputId = useId();
  const needle = q.trim().toLowerCase();
  const hitsByGroup = skillGroups.map((g) => (needle ? g.items.filter((s) => s.toLowerCase().includes(needle)).length : null));
  const matchCount = needle ? hitsByGroup.reduce<number>((n, h) => n + (h ?? 0), 0) : null;

  return (
    <section id="skills" className="section" aria-labelledby="skills-title">
      <div className="container">
        <SectionHeader id="skills" index="03" label="Technical skills · pin map" title="Toolchain & technical stack"
          lead="Grouped the way a board is: languages and runtimes, the buses they speak, the silicon they run on, and the instruments used to debug them." />

        <div className="skills__probe no-print" data-empty={matchCount === 0 || undefined} data-reveal>
          <label htmlFor={inputId} className="skills__prompt"><span aria-hidden="true">$</span> grep -i</label>
          <input id={inputId} type="search" value={q} onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Escape' && q) { e.preventDefault(); setQ(''); } }}
            placeholder="Filter skills — e.g. BLE, RTOS, GDB" autoComplete="off" spellCheck={false} />
          <span className="skills__count" role="status" aria-live="polite">
            {matchCount === null ? '' : matchCount === 0 ? 'No matches' : `${matchCount} match${matchCount === 1 ? '' : 'es'}`}
          </span>
          {q && (
            <button type="button" className="skills__clear" onClick={() => setQ('')} aria-label="Clear skill filter">
              Clear <kbd>Esc</kbd>
            </button>
          )}
        </div>

        <div className="skills">
          {skillGroups.map((g, gi) => (
            <section key={g.id} className={`port port--${g.tone}`} data-empty={hitsByGroup[gi] === 0 || undefined}
              aria-labelledby={`skills-${g.id}`} data-reveal data-spotlight>
              <header className="port__head">
                <span className="port__id">{g.port}</span>
                <h3 id={`skills-${g.id}`} className="port__name">{g.name}</h3>
                <span className="port__n">
                  {hitsByGroup[gi] === null ? `${String(g.items.length).padStart(2, '0')} pins` : `${hitsByGroup[gi]}/${g.items.length}`}
                </span>
              </header>
              <ul className="port__pins" data-stagger>
                {g.items.map((s, i) => {
                  const hit = needle ? s.toLowerCase().includes(needle) : null;
                  return (
                    <li key={s} className={`pin${hit === true ? ' is-hit' : hit === false ? ' is-dim' : ''}`}>
                      <span className="pin__no" aria-hidden="true">P{String(i).padStart(2, '0')}</span>
                      <span className="pin__name">{hit ? highlight(s, needle) : s}</span>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </section>
  );
}
