import { award, publication } from '../data/content';
import { IconArrowUpRight, IconArticle, IconAward } from './Icons';
import { SectionHeader } from './SectionHeader';

export function Recognition() {
  return (
    <section id="publication" className="section section--alt" aria-labelledby="publication-title">
      <div className="container">
        <SectionHeader id="publication" index="04" label="Publication · recognition" title="Writing & recognition" />

        <div className="recog">
          <article className="pub" aria-labelledby="pub-title" data-reveal data-spotlight>
            <div className="pub__icon" aria-hidden="true"><IconArticle size={26} /></div>
            <p className="label">Featured article · {publication.publisher}</p>
            <h3 id="pub-title" className="pub__title">{publication.title}</h3>
            <p className="pub__desc">{publication.description}</p>
            <ul className="tags" aria-label="Topics">
              {publication.topics.map((t) => <li key={t} className="tag">{t}</li>)}
            </ul>
            <a className="btn btn--primary" href={publication.url} target="_blank" rel="noopener noreferrer">
              Read Article <IconArrowUpRight size={16} />
              <span className="sr-only"> (opens in new tab)</span>
            </a>
            <svg className="pub__wave" viewBox="0 0 400 60" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 30 Q 25 5 50 30 T 100 30 T 150 30 T 200 30 T 250 30 T 300 30 T 350 30 T 400 30" />
            </svg>
          </article>

          <article className="award" aria-labelledby="award-title" data-reveal data-spotlight>
            <div className="award__seal" aria-hidden="true">
              <svg className="award__rings" viewBox="0 0 120 120">
                <circle cx="60" cy="60" r="54" className="award__ring" />
                <circle cx="60" cy="60" r="44" className="award__ring award__ring--inner" />
                {Array.from({ length: 36 }, (_, i) => {
                  const a = (i / 36) * Math.PI * 2;
                  return <line key={i} x1={60 + Math.cos(a) * 48} y1={60 + Math.sin(a) * 48}
                    x2={60 + Math.cos(a) * 51} y2={60 + Math.sin(a) * 51} className="award__tick" />;
                })}
              </svg>
              <IconAward size={38} />
            </div>
            <p className="label">Award</p>
            <h3 id="award-title" className="award__name">{award.name}</h3>
            <p className="award__cat">for {award.category}</p>
            <p className="award__org">{award.organization}</p>
          </article>
        </div>
      </div>
    </section>
  );
}
