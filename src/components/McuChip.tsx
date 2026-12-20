import { useState, type CSSProperties, type KeyboardEvent } from 'react';
import { useTilt3d } from '../hooks/useTilt3d';

type Slot = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

interface Target {
  id: string;
  part: string;
  vendor: string;
  /** Second line printed on the die */
  die: string;
  /** Caption shown under the schematic */
  subtitle: string;
  /** Simulated bus frame preview */
  frame: { bus: string; id: string; payload: string };
  /** Active buses: which trace slot carries which signal */
  buses: { slot: Slot; label: string }[];
}

/** Platforms worked on — one is shown at a time. */
const TARGETS: Target[] = [
  {
    id: 'mcx',
    part: 'MCX N236',
    vendor: 'NXP',
    die: 'ARM CORTEX-M33',
    subtitle: 'NXP Cortex-M33 • CAN-FD & Real-Time Control',
    frame: { bus: 'CAN-FD 5Mbps', id: '0x18A', payload: '48 65 6C 6C 6F 00 4F 4B' },
    buses: [
      { slot: 2, label: 'CAN-FD' },
      { slot: 1, label: 'SWD' },
      { slot: 4, label: 'SPI' },
      { slot: 3, label: 'UART' },
    ],
  },
  {
    id: 'nrf',
    part: 'nRF5340',
    vendor: 'NORDIC',
    die: 'AUDIO DK · DUAL M33',
    subtitle: 'nRF5340 Audio DK • LE Audio & HCI Automation',
    frame: { bus: 'BAP ISO/LC3', id: 'CIS:01', payload: '10ms · 48kHz · 96kbps' },
    buses: [
      { slot: 4, label: 'BLE / LC3' },
      { slot: 5, label: 'USB HCI' },
      { slot: 3, label: 'I2S' },
      { slot: 1, label: 'SWD' },
    ],
  },
  {
    id: 'esp',
    part: 'ESP32',
    vendor: 'ESPRESSIF',
    die: 'WI-FI + BLE SoC',
    subtitle: 'Espressif • FreeRTOS & Wireless Edge',
    frame: { bus: 'BLE GATT', id: 'ADV:EXT', payload: '02 01 06 09 FF 59 4B 50' },
    buses: [
      { slot: 4, label: 'Wi-Fi / BLE' },
      { slot: 2, label: 'UART' },
      { slot: 5, label: 'SPI' },
      { slot: 6, label: 'PWM' },
    ],
  },
];

/* Fixed routing for eight trace slots: pin → bend → via, plus where the label sits. */
const SLOTS: { d: string; via: [number, number]; label: [number, number]; anchor: 'start' | 'middle' | 'end' }[] = [
  { d: 'M240.1 120 V90 L190 40', via: [190, 40], label: [190, 24], anchor: 'middle' },           // 0 top-left
  { d: 'M293.2 120 V90 L343 40', via: [343, 40], label: [343, 24], anchor: 'middle' },           // 1 top-right
  { d: 'M170 150.3 H128 L108 130.3 H48', via: [48, 130.3], label: [40, 114], anchor: 'start' },  // 2 left-top
  { d: 'M170 256.5 H128 L108 276.5 H48', via: [48, 276.5], label: [40, 302], anchor: 'start' },  // 3 left-bottom
  { d: 'M350 150.3 H392 L412 130.3 H472', via: [472, 130.3], label: [480, 114], anchor: 'end' }, // 4 right-top
  { d: 'M350 256.5 H392 L412 276.5 H472', via: [472, 276.5], label: [480, 302], anchor: 'end' }, // 5 right-bottom
  { d: 'M240.1 300 V330 L190 380', via: [190, 380], label: [190, 404], anchor: 'middle' },       // 6 bottom-left
  { d: 'M293.2 300 V330 L343 380', via: [343, 380], label: [343, 404], anchor: 'middle' },       // 7 bottom-right
];

/** Pin offsets along each 160-unit package edge */
const PINS = Array.from({ length: 12 }, (_, i) => 7 + i * (146 / 11));

/** Interactive multi-MCU schematic: pick a platform, its active buses light up with moving signals. */
export function McuChip() {
  const [idx, setIdx] = useState(0);
  const [txSeq, setTxSeq] = useState(1);
  const [txPulse, setTxPulse] = useState(false);
  const tilt = useTilt3d<HTMLElement>({ max: 9 });
  const t = TARGETS[idx];
  const active = new Map(t.buses.map((b) => [b.slot, b.label]));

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
      className="mcu tilt-3d"
      style={{ ...tilt.style, '--idx': idx, '--n': TARGETS.length } as CSSProperties}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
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
