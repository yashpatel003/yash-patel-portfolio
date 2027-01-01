import { lazy, Suspense, useEffect, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { PINS, SLOTS, TARGETS, type McuTarget, type Slot } from '../data/mcu';
import { useDatasheet } from '../lib/datasheet';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { useTilt3d } from '../hooks/useTilt3d';

const Chip3D = lazy(() => import('./Chip3D'));

/** WebGL available? (checked client-side) */
function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

/** Flat SVG schematic: reduced motion, Datasheet Mode, no-WebGL, and while the 3D scene loads. */
function Schematic2D({ t, active }: { t: McuTarget; active: Map<Slot, string> }) {
  return (
    <svg className="mcu__svg" viewBox="0 0 520 430" role="img"
      aria-label={`${t.part} schematic. ${t.subtitle}. Active buses: ${t.buses.map((b) => b.label).join(', ')}.`}>
      <defs>
        <linearGradient id="mcuDie" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--chip-hi)" />
          <stop offset="1" stopColor="var(--chip-lo)" />
        </linearGradient>
        <pattern id="mcuDieGrid" width="8" height="8" patternUnits="userSpaceOnUse">
          <path d="M8 0H0V8" fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="0.6" />
        </pattern>
      </defs>

      {SLOTS.map((s, i) => {
        const label = active.get(i as Slot);
        const on = label !== undefined;
        return (
          <g key={i} className={`mcu__line${on ? ' is-active' : ''}`} style={{ '--t': i } as CSSProperties}>
            <path d={s.d} className="mcu__trace" pathLength={1} />
            {on && (
              <g key={`${t.id}-p${i}`}>
                <path d={s.d} className="mcu__pulse" pathLength={1} style={{ animationDelay: `${(i * 0.23) % 1.2}s` }} />
                <path d={s.d} className="mcu__pulse" pathLength={1} style={{ animationDelay: `${((i * 0.23) % 1.2) + 1.1}s` }} />
              </g>
            )}
            <circle cx={s.via[0]} cy={s.via[1]} r="4.5" className="mcu__via" />
            <circle cx={s.via[0]} cy={s.via[1]} r="1.6" className="mcu__via-hole" />
            {on && (
              <text key={`${t.id}-l${i}`} x={s.label[0]} y={s.label[1]} textAnchor={s.anchor} className="mcu__label">
                {label}
              </text>
            )}
          </g>
        );
      })}

      <g className="mcu__pins">
        {PINS.map((p) => (
          <g key={p}>
            <rect x={180 + p - 2.5} y={120} width="5" height="10" />
            <rect x={180 + p - 2.5} y={290} width="5" height="10" />
            <rect x={170} y={130 + p - 2.5} width="10" height="5" />
            <rect x={340} y={130 + p - 2.5} width="10" height="5" />
          </g>
        ))}
      </g>

      <rect x="180" y="130" width="160" height="160" rx="5" className="mcu__pkg" />
      <rect x="196" y="146" width="128" height="128" rx="3" fill="url(#mcuDie)" className="mcu__die" />
      <rect x="196" y="146" width="128" height="128" rx="3" fill="url(#mcuDieGrid)" />
      <circle cx="194" cy="144" r="3" className="mcu__pin1" />
      <g key={t.id} className="mcu__marking">
        <text x="260" y="182" textAnchor="middle" className="mcu__vendor">{t.vendor}</text>
        <text x="260" y="212" textAnchor="middle" className="mcu__part">{t.part}</text>
        <text x="260" y="232" textAnchor="middle" className="mcu__core">{t.die}</text>
      </g>
    </svg>
  );
}

/** Interactive multi-MCU schematic: pick a platform, its active buses light up with moving signals. */
export function McuChip() {
  const [idx, setIdx] = useState(0);
  const [txSeq, setTxSeq] = useState(1);
  const [txPulse, setTxPulse] = useState(false);
  const tilt = useTilt3d<HTMLElement>({ max: 9 });
  const t = TARGETS[idx];
  const active = new Map(t.buses.map((b) => [b.slot, b.label]));
  const reduced = useReducedMotion();
  const datasheet = useDatasheet();
  const [gl, setGl] = useState(false);
  useEffect(() => setGl(hasWebGL()), []);
  // Real 3D board when possible; the flat schematic for reduced motion, Datasheet Mode and no-WebGL.
  const use3D = gl && !reduced && !datasheet;

  const triggerTx = () => {
    setTxSeq((n) => (n >= 99 ? 1 : n + 1));
    setTxPulse(true);
    window.setTimeout(() => setTxPulse(false), 450);
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let n = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % TARGETS.length;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + TARGETS.length) % TARGETS.length;
    if (n < 0) return;
    e.preventDefault();
    setIdx(n);
    (e.currentTarget.parentElement?.querySelectorAll('button')[n] as HTMLElement | undefined)?.focus();
  };

  return (
    <figure
      ref={tilt.ref}
      className={`mcu${use3D ? ' mcu--3d' : ' tilt-3d'}`}
      style={{ ...tilt.style, '--idx': idx, '--n': TARGETS.length } as CSSProperties}
      onMouseMove={use3D ? undefined : tilt.onMouseMove}
      onMouseLeave={use3D ? undefined : tilt.onMouseLeave}
    >
      <div className="mcu__select" role="radiogroup" aria-label="Target platform">
        <span className="mcu__indicator" aria-hidden="true" />
        {TARGETS.map((x, i) => (
          <button key={x.id} type="button" role="radio" aria-checked={i === idx} tabIndex={i === idx ? 0 : -1}
            className={`mcu__opt${i === idx ? ' is-active' : ''}`} onClick={() => setIdx(i)} onKeyDown={(e) => onKey(e, i)}>
            {x.part}
          </button>
        ))}
      </div>

      <div className="mcu__stage">
        {use3D ? (
          <Suspense fallback={<Schematic2D t={t} active={active} />}>
            <Chip3D target={t} index={idx} txTick={txSeq} fallback={<Schematic2D t={t} active={active} />} />
          </Suspense>
        ) : (
          <Schematic2D t={t} active={active} />
        )}
        {use3D && <p className="mcu__hint" aria-hidden="true">Drag to rotate</p>}
      </div>

      <figcaption className="mcu__caption" aria-live="polite">
        <span key={t.id} className="mcu__caption-inner">
          <span className="mcu__caption-title">{t.subtitle}</span>
          <span className="mcu__buses">
            {t.buses.map((b) => <span key={b.label} className="mcu__bus">{b.label}</span>)}
          </span>
        </span>
        <div className={`mcu__tx${txPulse ? ' is-tx' : ''}`}>
          <span className="mcu__tx-meta">
            <span className="led" aria-hidden="true" />
            <span>{t.frame.bus}</span>
            <span className="mcu__tx-id">{t.frame.id}</span>
            <span className="mcu__tx-seq">#{String(txSeq).padStart(2, '0')}</span>
          </span>
          <code className="mcu__tx-data">{t.frame.payload}</code>
          <button type="button" className="mcu__tx-btn" onClick={triggerTx}>
            Simulate TX
          </button>
        </div>
      </figcaption>
    </figure>
  );
}
