import { useState } from 'react';
import { site } from '../config/site';
import { projects, type Project } from '../data/content';
import { useTilt3d } from '../hooks/useTilt3d';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { IconArrowRight, IconChip, IconGithub } from './Icons';
import { ProjectModal, type ModalTab } from './ProjectModal';
import { SectionHeader } from './SectionHeader';

function ProjectCase({ p, onInspect }: { p: Project; onInspect: (tab: ModalTab) => void }) {
  const repo = site.projectRepos[p.id]?.trim();
  const compact = !p.problem && !p.rootCause && !p.solution;
  const tilt = useTilt3d<HTMLElement>({ max: 3 });
  return (
    <article
      ref={tilt.ref}
      className={`case tilt-3d${compact ? ' case--compact' : ''}`}
      style={tilt.style}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
      aria-labelledby={`${p.id}-name`}
      data-reveal
      data-spotlight
    >
      <div className="case__rail" aria-hidden="true">
        <span className="case__num">{p.index}</span>
      </div>

      <div className="case__main">
        <header className="case__head">
          <div className="case__meta">
            <span className="label"><IconChip size={14} /> Case study {p.index}</span>
            {p.duration && <span className="case__duration">{p.duration}</span>}
          </div>
          <h3 id={`${p.id}-name`} className="case__name">{p.name}</h3>
          <p className="case__tagline">{p.tagline}</p>
          <ul className="tags" aria-label="Technologies">
            {p.tech.map((t) => <li key={t} className="tag tag--tech">{t}</li>)}
          </ul>
        </header>

        <p className="case__overview">{p.overview}</p>

        {(p.problem || p.rootCause || p.solution) && (
          <div className="case__rca" data-stagger>
            {p.problem && (
              <section className="rca rca--problem">
                <p className="rca__step"><span>01</span> Problem</p>
                <p>{p.problem}</p>
              </section>
            )}
            {p.rootCause && (
              <section className="rca rca--cause">
                <p className="rca__step"><span>02</span> Root cause analysis</p>
                <p>{p.rootCause}</p>
              </section>
            )}
            {p.solution && (
              <section className="rca rca--fix">
                <p className="rca__step"><span>03</span> Engineering solution</p>
                <p>{p.solution}</p>
              </section>
            )}
          </div>
        )}

        <div className="case__lower">
          <div className="case__achievements">
            <p className="label">Technical achievements</p>
            <ul className="checklist" data-stagger>
              {p.achievements.map((a) => <li key={a}>{a}</li>)}
            </ul>
          </div>
          <div className="case__arch">
            <p className="label">Architecture</p>
            <ArchitectureDiagram layers={p.architecture} title={p.architectureTitle} compact />
          </div>
        </div>

        <div className="case__actions no-print">
          <button type="button" className="btn btn--primary" onClick={() => onInspect('architecture')}
            aria-haspopup="dialog">
            Inspect Architecture <IconArrowRight size={16} />
          </button>
          {p.snippets.length > 0 && (
            <button type="button" className="btn btn--ghost" onClick={() => onInspect('code')} aria-haspopup="dialog">
              View code excerpts
            </button>
          )}
          {p.challenges && p.challenges.length > 0 && (
            <button type="button" className="btn btn--text" onClick={() => onInspect('challenges')} aria-haspopup="dialog">
              Engineering challenges
            </button>
          )}
          {repo && (
            <a className="btn btn--ghost case__repo" href={repo} target="_blank" rel="noopener noreferrer">
              <IconGithub size={16} /> View source<span className="sr-only"> on GitHub (opens in new tab)</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export function Projects() {
  const [active, setActive] = useState<{ p: Project; tab: ModalTab; opener: HTMLElement | null } | null>(null);

  const close = () => {
    const opener = active?.opener;
    setActive(null);
    window.setTimeout(() => opener?.focus(), 0);
  };

  return (
    <section id="projects" className="section section--alt" aria-labelledby="projects-title">
      <div className="container">
        <SectionHeader id="projects" index="02" label="Featured projects · case studies" title="Selected engineering work"
          lead="Written up like debugging reports: the problem, how the cause was isolated, and what was built. Open the inspector for the interactive architecture, implementation notes and code." />
        <div className="cases">
          {projects.map((p) => (
            <ProjectCase key={p.id} p={p}
              onInspect={(tab) => setActive({ p, tab, opener: document.activeElement as HTMLElement | null })} />
          ))}
        </div>
      </div>
      <ProjectModal project={active?.p ?? null} initialTab={active?.tab ?? 'architecture'} onClose={close} />
    </section>
  );
}
