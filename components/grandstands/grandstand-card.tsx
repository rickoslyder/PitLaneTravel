import Image from "next/image"
import { FanSayLines } from "@/components/grandstands/circuit-fans-say"
import { GrandstandDiagramFigure } from "@/components/maps/grandstand-diagram"
import { Card } from "@/components/ui/card"
import type { GrandstandFanLine } from "@/content/grandstand-fan-notes"
import type { GrandstandDiagram } from "@/data/grandstand-diagrams"
import { SelectGrandstand } from "@/db/schema/grandstands-schema"
import {
  GRANDSTAND_CARD_BEST_FOR_LABEL,
  formatBestFor,
  formatCoverSun,
  formatPriceTier,
  formatViewRating
} from "@/lib/grandstand-copy"
import { Check, X } from "lucide-react"
import { withMiles } from "@/lib/format-distance"

function Fact({
  label,
  value,
  fact,
  valueLabel
}: {
  label: string
  value: string
  fact: string
  valueLabel?: string
}) {
  return (
    <>
      <dt
        data-fact={fact}
        className="text-muted-foreground text-small font-medium"
      >
        {label}
      </dt>
      <dd className="text-foreground text-small min-w-0 font-medium">
        {value ? <span aria-label={valueLabel}>{value}</span> : "—"}
      </dd>
    </>
  )
}

function standPhoto(imageUrl: string | null | undefined): string {
  return (imageUrl ?? "").trim()
}

export function GrandstandCard({
  grandstand,
  fanLines = [],
  diagram = null
}: {
  grandstand: SelectGrandstand
  fanLines?: readonly GrandstandFanLine[]
  diagram?: GrandstandDiagram | null
}) {
  const bestFor = formatBestFor(grandstand.bestFor)
  const cover = formatCoverSun(grandstand.covered, grandstand.sunExposure)
  const view = formatViewRating(grandstand.viewRating)
  const priceTier = formatPriceTier(grandstand.priceTier)
  const photo = standPhoto(grandstand.imageUrl)
  // Stand copy is prose, so any distance in it gets miles in words.
  const views = (grandstand.viewsOf ?? [])
    .map(viewOf => withMiles(viewOf.trim(), "long"))
    .filter(Boolean)
  const pros = (grandstand.pros ?? []).map(pro => withMiles(pro, "long"))
  const cons = (grandstand.cons ?? []).map(con => withMiles(con, "long"))
  const description = grandstand.description
    ? withMiles(grandstand.description, "long")
    : null

  return (
    <Card
      data-grandstand-card={grandstand.slug}
      data-grandstand-name={grandstand.name}
      className="overflow-hidden"
    >
      <div className="flex flex-col gap-4 p-4 sm:p-6">
        <h3 className="text-foreground text-h3 font-semibold">
          {grandstand.name}
        </h3>

        <dl
          data-grandstand-facts="true"
          className="grid grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-4 gap-y-2 border-y py-3"
        >
          <Fact label="Cover" value={cover} fact="cover" />
          <Fact
            label="View"
            value={view}
            fact="view"
            valueLabel={view ? `${view.replace("/5", "")} out of 5` : undefined}
          />
          <Fact label="Price" value={priceTier} fact="price" />
          <Fact
            label="Screen"
            value={grandstand.hasBigScreen ? "Big screen" : "No big screen"}
            fact="screen"
          />
          <Fact
            label={GRANDSTAND_CARD_BEST_FOR_LABEL}
            value={bestFor}
            fact="best-for"
          />
        </dl>

        {photo ? (
          <div
            data-grandstand-photo
            className="bg-background relative aspect-[16/9] w-full overflow-hidden rounded-md"
          >
            <Image
              src={photo}
              alt={grandstand.name}
              fill
              sizes="(max-width: 768px) 100vw, 42rem"
              className="object-cover"
            />
          </div>
        ) : null}

        {description ? (
          <p className="text-foreground text-base">{description}</p>
        ) : null}

        {views.length > 0 ? (
          <p className="text-muted-foreground text-base">
            <span className="text-foreground font-medium">Looks onto </span>
            {views.join(", ")}
          </p>
        ) : null}

        {diagram ? <GrandstandDiagramFigure diagram={diagram} /> : null}

        {pros.length > 0 || cons.length > 0 ? (
          <div className="grid gap-4 border-t pt-4 text-base sm:grid-cols-2">
            <div className="min-w-0">
              {pros.length > 0 ? (
                <>
                  <p className="text-muted-foreground text-small font-medium">
                    Pros
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {pros.map(pro => (
                      <li key={pro} className="flex items-start gap-1.5">
                        <Check
                          className="text-success mt-0.5 size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{pro}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
            <div className="min-w-0">
              {cons.length > 0 ? (
                <>
                  <p className="text-muted-foreground text-small font-medium">
                    Cons
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {cons.map(con => (
                      <li key={con} className="flex items-start gap-1.5">
                        <X
                          className="text-destructive mt-0.5 size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                        <span>{con}</span>
                      </li>
                    ))}
                  </ul>
                </>
              ) : null}
            </div>
          </div>
        ) : null}

        <FanSayLines lines={fanLines} />
      </div>
    </Card>
  )
}
