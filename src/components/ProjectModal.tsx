import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { site } from '../config/site';
import type { Project } from '../data/content';
import { ArchitectureDiagram } from './ArchitectureDiagram';
import { CodeBlock } from './CodeBlock';
import { IconClose, IconGithub } from './Icons';

export type ModalTab = 'architecture' | 'implementation' | 'challenges' | 'code';

const ALL_TABS: { id: ModalTab; label: string }[] = [
  { id: 'architecture', label: 'Architecture' },
  { id: 'implementation', label: 'Implementation' },
  { id: 'challenges', label: 'Challenges' },
  { id: 'code', label: 'Code' },
];

interface Props {
  project: Project | null;
  initialTab: ModalTab;
  onClose: () => void;
}

/** Case-study inspector built on the native <dialog> (focus trap, Esc, inert backdrop). */
export function ProjectModal({ project, initialTab, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<ModalTab>(initialTab);
  const [snippet, setSnippet] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const TABS = ALL_TABS.filter((t) => {
    if (!project) return true;
    if (t.id === 'implementation') return Boolean(project.implementation?.length);
    if (t.id === 'challenges') return Boolean(project.challenges?.length || project.achievements.length);
    if (t.id === 'code') return project.snippets.length > 0;
    return true;
  });
  const repo = project ? site.projectRepos[project.id]?.trim() : '';

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (project) {
      const available = ALL_TABS.filter((t) =>
        t.id === 'architecture'
        || (t.id === 'implementation' && project.implementation?.length)
        || (t.id === 'challenges' && (project.challenges?.length || project.achievements.length))
        || (t.id === 'code' && project.snippets.length));
      setTab(available.some((t) => t.id === initialTab) ? initialTab : 'architecture');
      setSnippet(0);
      if (!d.open) d.showModal();
      document.body.classList.add('no-scroll');
    } else if (d.open) {
      d.close();
    }
    return () => document.body.classList.remove('no-scroll');
  }, [project, initialTab]);

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    let n = -1;
    if (e.key === 'ArrowRight') n = (i + 1) % TABS.length;
    if (e.key === 'ArrowLeft') n = (i - 1 + TABS.length) % TABS.length;
    if (e.key === 'Home') n = 0;
    if (e.key === 'End') n = TABS.length - 1;
    if (n >= 0) { e.preventDefault(); setTab(TABS[n].id); tabRefs.current[n]?.focus(); }
  };

  return (
    <dialog ref={ref} className="modal" aria-labelledby="modal-title"
      onClose={onClose}
      onCancel={(e) => { e.preventDefault(); onClose(); }}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      {project && (
        <div className="modal__panel">
          <header className="modal__head">
            <div>
              <p className="label">Case study {project.index} · Inspector</p>
              <h2 id="modal-title" className="modal__title">{project.name}</h2>
              <p className="modal__tagline">{project.tagline}</p>
            </div>
            <div className="modal__head-actions">
              {repo && (
                <a className="btn btn--ghost btn--sm" href={repo} target="_blank" rel="noopener noreferrer">
                  <IconGithub size={15} /> Source<span className="sr-only"> on GitHub (opens in new tab)</span>
                </a>
              )}
              <button type="button" className="icon-btn modal__close" onClick={onClose} aria-label="Close case study">
                <IconClose size={20} />
              </button>
            </div>
          </header>

          <div className="modal__tabs" role="tablist" aria-label="Case study sections">
            {TABS.map((t, i) => (
              <button key={t.id} ref={(el) => { tabRefs.current[i] = el; }} type="button" role="tab"
                id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls={`panel-${t.id}`}
                tabIndex={tab === t.id ? 0 : -1} className={`modal__tab${tab === t.id ? ' is-active' : ''}`}
                onClick={() => setTab(t.id)} onKeyDown={(e) => onTabKey(e, i)}>
                <span className="modal__tab-idx" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                {t.id === 'challenges' && !project.challenges?.length ? 'Achievements' : t.label}
              </button>
            ))}
          </div>

          <div className="modal__body">
            {tab === 'architecture' && (
              <section id="panel-architecture" role="tabpanel" aria-labelledby="tab-architecture" tabIndex={0}>
                <h3 className="modal__h">{project.architectureTitle}</h3>
                <p className="modal__hint">Hover, focus or tap a layer to inspect it.</p>
                <ArchitectureDiagram layers={project.architecture} title={project.architectureTitle} note={project.architectureNote} />
                <dl className="specs">
                  {project.specs.map((s) => <div key={s.k}><dt>{s.k}</dt><dd>{s.v}</dd></div>)}
                </dl>
              </section>
            )}

            {tab === 'implementation' && (
              <section id="panel-implementation" role="tabpanel" aria-labelledby="tab-implementation" tabIndex={0}>
                <h3 className="modal__h">Technical implementation</h3>
                <ol className="impl">
                  {(project.implementation ?? []).map((it, i) => (
                    <li key={it.title} className="impl__item">
                      <span className="impl__idx" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                      <div><h4>{it.title}</h4><p>{it.body}</p></div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {tab === 'challenges' && (
              <section id="panel-challenges" role="tabpanel" aria-labelledby="tab-challenges" tabIndex={0}>
                {project.challenges && project.challenges.length > 0 && (
                  <>
                    <h3 className="modal__h">Key engineering challenges</h3>
                    <div className="challenges">
                      {project.challenges.map((c, i) => (
                        <article key={c.title} className="challenge">
                          <p className="mono-label">#{String(i + 1).padStart(2, '0')}</p>
                          <h4>{c.title}</h4>
                          <p>{c.body}</p>
                        </article>
                      ))}
                    </div>
                  </>
                )}
                <h3 className={`modal__h${project.challenges?.length ? ' modal__h--spaced' : ''}`}>Technical achievements</h3>
                <ul className="checklist">
                  {project.achievements.map((a) => <li key={a}>{a}</li>)}
                </ul>
              </section>
            )}

            {tab === 'code' && (
              <section id="panel-code" role="tabpanel" aria-labelledby="tab-code" tabIndex={0}>
                <h3 className="modal__h">Code excerpts</h3>
                <p className="modal__hint">Illustrative, simplified sketches of the techniques described — written for this case study, not copied from proprietary source.</p>
                <div className="snippet-tabs" role="group" aria-label="Choose a code excerpt">
                  {project.snippets.map((s, i) => (
                    <button key={s.file} type="button" className={`chip-btn${snippet === i ? ' is-active' : ''}`}
                      aria-pressed={snippet === i} onClick={() => setSnippet(i)}>
                      {s.title}
                    </button>
                  ))}
                </div>
                {project.snippets[snippet] && <CodeBlock snippet={project.snippets[snippet]} />}
              </section>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
