import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { company, roles, type Role } from '../data/content';
import { useDatasheet } from '../lib/datasheet';
import { IconChevron } from './Icons';
import { SectionHeader } from './SectionHeader';

const toIndex = (ym: string) => { const [y, m] = ym.split('-').map(Number); return y * 12 + (m - 1); };
const nowIndex = () => { const d = new Date(); return d.getFullYear() * 12 + d.getMonth(); };

function months(role: Role) {
  const end = role.end ? toIndex(role.end) : nowIndex();
  return Math.max(1, end - toIndex(role.start) + 1);
}

function fmtDuration(n: number) {
  const y = Math.floor(n / 12), m = n % 12;
  return [y ? `${y} yr${y > 1 ? 's' : ''}` : '', m ? `${m} mo${m > 1 ? 's' : ''}` : ''].filter(Boolean).join(' ');
}

const shortTitle = (t: string) => t.split(' — ')[0];

export function Experience() {
  const datasheet = useDatasheet();
  const [openId, setOpenId] = useState<string>(roles[0].id);
  const listRef = useRef<HTMLOListElement>(null);

  // Draw the timeline rail as the list scrolls through the viewport
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const p = Math.min(1, Math.max(0, (vh * 0.75 - r.top) / r.height));
      el.style.setProperty('--rail', p.toFixed(3));
    };
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); };
  }, []);
  const chronological = useMemo(() => [...roles].reverse(), []);
  const total = chronological.reduce((a, r) => a + months(r), 0);
  const firstYear = Number(chronological[0].start.slice(0, 4));
  const lastYear = new Date().getFullYear();
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => firstYear + i);

  return (
    <section id="experience" className="section" aria-labelledby="experience-title">
      <div className="container">
        <SectionHeader id="experience" index="01" label="Experience · career trace" title="Engineering timeline"
          lead="Three roles, one trajectory: from ESP32 BLE fundamentals to Bluetooth LE Audio feature work and firmware debugging on wearable products." />

        <div className="xp">
          <aside className="xp__company" data-reveal data-spotlight>
            <p className="label">Employer</p>
            <h3 className="xp__company-name">{company.name}</h3>
            <p className="xp__company-sub">{company.parent}</p>
            <p className="xp__company-loc">{company.location}</p>
            <dl className="xp__facts">
              <div><dt>Roles</dt><dd>{roles.length}</dd></div>
              <div><dt>Since</dt><dd>{chronological[0].period.split(' – ')[0]}</dd></div>
              <div><dt>Domain</dt><dd>Wearable Bluetooth</dd></div>
            </dl>
          </aside>

          <div className="xp__main">
            {/* Logic-analyser style time axis */}
            <div className="xp__axis" data-reveal>
              <div className="xp__axis-track" role="group" aria-label="Career time axis — select a role">
                {chronological.map((r) => (
                  <button key={r.id} type="button"
                    className={`xp__seg xp__seg--${r.id}${openId === r.id ? ' is-active' : ''}`}
                    style={{ flexGrow: months(r), flexBasis: 0, minWidth: r.current ? 64 : undefined }}
                    onClick={() => setOpenId(r.id)}
                    aria-pressed={openId === r.id}
                    aria-label={`${r.title}, ${r.period}`}>
                    <span className="xp__seg-label">{shortTitle(r.title)}</span>
                    <span className="xp__seg-dur">{fmtDuration(months(r))}</span>
                  </button>
                ))}
              </div>
              <div className="xp__axis-scale" aria-hidden="true">
                {years.map((y) => <span key={y}>{y}</span>)}
                <span className="xp__axis-now">NOW</span>
              </div>
              <p className="sr-only">Total time: {fmtDuration(total)}</p>
            </div>

            <ol className="xp__list" ref={listRef}>
              {roles.map((r) => {
                const open = datasheet || openId === r.id;
                return (
                  <li key={r.id} className={`xp__item${open ? ' is-open' : ''}${r.current ? ' is-current' : ''}`} data-reveal>
                    <span className="xp__node" aria-hidden="true" />
                    <h3 className="xp__head">
                      <button type="button" className="xp__toggle" aria-expanded={open} aria-controls={`role-${r.id}`}
                        onClick={() => setOpenId(open && !datasheet ? '' : r.id)}>
                        <span className="xp__when">
                          <span className="xp__period">{r.period}</span>
                          {r.current && <span className="badge badge--live"><span className="led" aria-hidden="true" />Current</span>}
                          <span className="xp__dur">{fmtDuration(months(r))}</span>
                        </span>
                        <span className="xp__title">{r.title}</span>
                        <span className="xp__summary">{r.summary}</span>
                        <IconChevron className="xp__chev" size={18} />
                      </button>
                    </h3>
                    <div id={`role-${r.id}`} className="xp__body" aria-hidden={!open}>
                      <div className="xp__body-inner">
                        <ul className="xp__points">
                          {r.points.map((p, i) => <li key={p} style={{ '--i': i } as CSSProperties}>{p}</li>)}
                        </ul>
                        <ul className="tags" aria-label="Key technologies">
                          {r.tags.map((t) => <li key={t} className="tag">{t}</li>)}
                        </ul>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
