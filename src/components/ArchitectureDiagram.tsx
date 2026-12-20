import { useState } from 'react';
import type { ArchLayer } from '../data/content';

interface Props {
  layers: ArchLayer[];
  title: string;
  note?: string;
  /** Compact read-only rendering (used inline on the page) */
  compact?: boolean;
}

/**
 * Interactive layered architecture stack. Each layer is a button; selecting one
 * reveals its role in the system. Arrows between layers show the call/data path.
 */
export function ArchitectureDiagram({ layers, title, note, compact }: Props) {
  const [sel, setSel] = useState(layers[0].id);
  const current = layers.find((l) => l.id === sel) ?? layers[0];

  return (
    <div className={`arch${compact ? ' arch--compact' : ''}`}>
      <div className="arch__stack" role="list" aria-label={title} data-stagger={compact ? '' : undefined}>
        {layers.map((l, i) => (
          <div key={l.id} role="listitem" className="arch__row">
            {compact ? (
              <div className={`arch__layer arch__layer--${l.tone}`}>
                <span className="arch__name">{l.label}</span>
                {l.blocks
                  ? <span className="arch__blocks">{l.blocks.map((b) => <span key={b} className="arch__block">{b}</span>)}</span>
                  : <span className="arch__sub">{l.sub}</span>}
              </div>
            ) : (
              <button type="button"
                className={`arch__layer arch__layer--${l.tone}${sel === l.id ? ' is-active' : ''}`}
                aria-pressed={sel === l.id}
                aria-controls="arch-detail"
                onClick={() => setSel(l.id)}
                onMouseEnter={() => setSel(l.id)}
                onFocus={() => setSel(l.id)}>
                <span className="arch__lvl" aria-hidden="true">L{layers.length - i - 1}</span>
                <span className="arch__name">{l.label}</span>
                <span className="arch__sub">{l.sub}</span>
                {l.blocks && (
                  <span className="arch__blocks">
                    {l.blocks.map((b) => <span key={b} className="arch__block">{b}</span>)}
                  </span>
                )}
              </button>
            )}
            {i < layers.length - 1 && (
              <span className="arch__link" aria-hidden="true">
                <svg width="14" height="22" viewBox="0 0 14 22"><path className="arch__flow" d="M7 0v18" fill="none" stroke="currentColor" strokeWidth="1.5" /><path d="M2 13l5 6 5-6" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg>
              </span>
            )}
          </div>
        ))}
      </div>

      {!compact && (
        <div id="arch-detail" className={`arch__detail arch__detail--${current.tone}`} aria-live="polite">
          <p className="label">Selected layer</p>
          <h4 className="arch__detail-title">{current.label}</h4>
          <p className="arch__detail-sub">{current.sub}</p>
          <p className="arch__detail-body">{current.detail}</p>
          {note && <p className="arch__note"><span className="label">Note:</span> {note}</p>}
        </div>
      )}
    </div>
  );
}
