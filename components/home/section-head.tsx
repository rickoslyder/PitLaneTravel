export function SectionHead({
  eyebrow,
  title,
  titleId,
  lead
}: {
  eyebrow?: string
  title: string
  titleId: string
  lead?: string
}) {
  return (
    <div className="hp-head">
      <div>
        {eyebrow ? <p className="rg-eyebrow">{eyebrow}</p> : null}
        <h2 className="rg-h2" id={titleId}>
          {title}
        </h2>
      </div>
      {lead ? <p className="rg-lead">{lead}</p> : null}
    </div>
  )
}
