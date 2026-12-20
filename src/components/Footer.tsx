import { site } from '../config/site';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <p className="footer__id">
          <span className="led" aria-hidden="true" /> {site.name} · {site.title}
        </p>
        <p className="footer__meta mono-label">
          © {year} · BUILT WITH REACT + TYPESCRIPT · NO TRACKERS ·{' '}
          <a href={site.social.github} target="_blank" rel="noopener noreferrer">GITHUB</a>{' · '}
          <a href={site.social.linkedin} target="_blank" rel="noopener noreferrer">LINKEDIN</a>
        </p>
      </div>
    </footer>
  );
}
