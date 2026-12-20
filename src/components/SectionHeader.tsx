interface Props {
  index: string;
  label: string;
  title: string;
  lead?: string;
  id: string;
}

/** Consistent section heading: mono address label + display title. */
export function SectionHeader({ index, label, title, lead, id }: Props) {
  return (
    <header className="section-head" data-reveal>
      <p className="section-head__label">
        <span className="section-head__addr">{index} //</span>
        <span className="section-head__rule" aria-hidden="true" />
        <span>{label}</span>
      </p>
      <h2 id={`${id}-title`} className="section-head__title">{title}</h2>
      {lead && <p className="section-head__lead">{lead}</p>}
    </header>
  );
}
