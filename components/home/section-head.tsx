export function SectionHead({
  eyebrow,
  title,
  titleId,
  lead
}: {
  eyebrow: string
  title: string
  titleId: string
  lead: string
}) {
  return (
    <div className="hp-head">
      <div>
        <p className="rg-eyebrow">{eyebrow}</p>
        <h2 className="rg-h2" id={titleId}>
          {title}
        </h2>
      </div>
      <p className="rg-lead">{lead}</p>
    </div>
  )
}
