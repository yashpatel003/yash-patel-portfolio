/** Subtle, decorative PCB-trace backdrop with a few travelling signal pulses. */
export function CircuitBackground() {
  const pulses = [
    'M0 120 H220 L260 160 H520 L560 120 H900',
    'M1400 80 H1120 L1080 120 H860 L820 160 H700',
    'M0 520 H160 L200 480 H420',
    'M1400 560 H1180 L1140 600 H980',
  ];
  return (
    <div className="circuit-bg" aria-hidden="true">
      <svg width="100%" height="100%" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1400 700">
        <defs>
          <pattern id="pcb" width="140" height="140" patternUnits="userSpaceOnUse">
            <g fill="none" stroke="var(--pcb-trace)" strokeWidth="1">
              <path d="M0 30 H50 L70 50 H140" />
              <path d="M30 0 V40 L50 60 V140" />
              <path d="M90 0 V20 L110 40 H140" />
              <path d="M0 100 H30 L50 120 V140" />
              <path d="M80 140 V110 L100 90 H140" />
            </g>
            <g fill="var(--pcb-via)">
              <circle cx="50" cy="60" r="2.2" />
              <circle cx="110" cy="40" r="2.2" />
              <circle cx="30" cy="100" r="2.2" />
              <circle cx="100" cy="90" r="2.2" />
            </g>
          </pattern>
          <radialGradient id="pcbFade" cx="50%" cy="40%" r="70%">
            <stop offset="0" stopColor="#fff" stopOpacity="1" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="pcbMask"><rect width="1400" height="700" fill="url(#pcbFade)" /></mask>
        </defs>
        <g mask="url(#pcbMask)">
          <rect width="1400" height="700" fill="url(#pcb)" />
          {pulses.map((d, i) => (
            <g key={i}>
              <path d={d} className="circuit-bg__trace" />
              <path d={d} className="circuit-bg__pulse" style={{ animationDelay: `${i * 1.7}s` }} />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}
