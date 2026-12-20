import { education } from '../data/content';
import { CountUp } from './CountUp';
import { IconCap } from './Icons';
import { SectionHeader } from './SectionHeader';

export function Education() {
  const pct = (Number(education.cgpa) / Number(education.cgpaScale)) * 100;
  return (
    <section id="education" className="section" aria-labelledby="education-title">
      <div className="container">
        <SectionHeader id="education" index="05" label="Education" title="Academic foundation" />
        <article className="edu" data-reveal data-spotlight>
          <div className="edu__icon" aria-hidden="true"><IconCap size={28} /></div>
          <div className="edu__main">
            <h3 className="edu__degree">{education.degree}</h3>
            <p className="edu__inst">{education.institution}, {education.city}</p>
          </div>
          <dl className="edu__facts">
            <div><dt>Duration</dt><dd>{education.period}</dd></div>
            <div>
              <dt>CGPA</dt>
              <dd>
                <CountUp className="edu__cgpa" value={Number(education.cgpa)} decimals={2} /> / {education.cgpaScale}
                <span className="edu__meter" aria-hidden="true"><span style={{ width: `${pct}%` }} /></span>
              </dd>
            </div>
          </dl>
        </article>
      </div>
    </section>
  );
}
