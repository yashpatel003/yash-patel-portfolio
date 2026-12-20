import { useEffect, useState } from 'react';
import { telemetry } from '../data/content';
import { scrollToSection } from '../lib/scroll';
import { IconDoc } from './Icons';

interface Props {
  datasheet: boolean;
  onToggleDatasheet: () => void;
}

function useUptime() {
  const [s, setS] = useState(0);
  useEffect(() => {
    const t0 = performance.now();
    const id = window.setInterval(() => setS(Math.floor((performance.now() - t0) / 1000)), 1000);
    return () => window.clearInterval(id);
  }, []);
  const hh = String(Math.floor(s / 3600)).padStart(2, '0');
  const mm = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

/** Compact hardware-telemetry strip pinned to the top of the page. */
export function TelemetryBar({ datasheet, onToggleDatasheet }: Props) {
  const uptime = useUptime();
  return (
    <div className="telemetry" role="region" aria-label="Hardware telemetry">
      <div className="telemetry__inner">
        <ul className="telemetry__list">
          {telemetry.map((item) => (
            <li key={item.key} className="telemetry__cell">
              <button
                type="button"
                className={`telemetry__item${item.status === 'ok' ? ' is-ok' : ''}`}
                onClick={() => scrollToSection(item.target)}
                aria-label={`${item.key}: ${item.value}. ${item.hint}`}
              >
                <span className="telemetry__key">{item.key}</span>
                <span className="telemetry__value">
                  {item.status === 'ok' && <span className="led" aria-hidden="true" />}
                  {item.value}
                </span>
                <span className="telemetry__tip" role="tooltip">{item.hint}</span>
              </button>
            </li>
          ))}
          <li className="telemetry__cell telemetry__cell--uptime" aria-hidden="true">
            <span className="telemetry__item telemetry__item--static">
              <span className="telemetry__key">UPTIME</span>
              <span className="telemetry__value">{uptime}</span>
            </span>
          </li>
        </ul>
        <button
          type="button"
          className="datasheet-toggle"
          role="switch"
          aria-checked={datasheet}
          onClick={onToggleDatasheet}
          title="Switch to a clean, high-contrast, print-friendly specification layout"
        >
          <IconDoc size={14} />
          <span className="datasheet-toggle__label">Datasheet</span>
          <span className="datasheet-toggle__track" aria-hidden="true"><span className="datasheet-toggle__thumb" /></span>
        </button>
      </div>
    </div>
  );
}
