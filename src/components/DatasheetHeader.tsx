import { site } from '../config/site';
import { useDatasheet } from '../lib/datasheet';

/** Title block shown only in Datasheet Mode / print — styled like a part datasheet cover. */
export function DatasheetHeader({ onExit }: { onExit: () => void }) {
  const on = useDatasheet();
  if (!on) return null;
  return (
    <div className="ds-header">
      <div className="container ds-header__inner">
        <div>
          <p className="ds-header__part">YP-FW-{new Date().getFullYear()} · ENGINEER PROFILE DATASHEET</p>
          <p className="ds-header__desc">{site.name} — {site.title} · {site.location} · {site.contact.email} · {site.contact.phoneDisplay}</p>
        </div>
        <div className="ds-header__actions no-print">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => window.print()}>Print / Save PDF</button>
          <button type="button" className="btn btn--text btn--sm" onClick={onExit}>Exit datasheet</button>
        </div>
      </div>
    </div>
  );
}
