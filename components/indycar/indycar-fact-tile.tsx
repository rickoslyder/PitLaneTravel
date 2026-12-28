import { measured } from "@/components/units/measure"
import { Hourglass } from "lucide-react"
import type { IndyCarTile } from "@/content/indycar-venues/types"
import { cn } from "@/lib/utils"
import { IndyCarIconMark } from "./indycar-icon"

export const INDYCAR_MISSING_VALUE = "Not announced yet"

/**
 * One fact. A gap is a dashed tile with an hourglass; a value that can still
 * change gets a warning border, and its words say why.
 */
export function IndyCarFactTile({ tile }: { tile: IndyCarTile }) {
  const state = tile.value ? tile.state : "pending"
  return (
    <div
      data-fact={tile.label}
      data-tile-state={state ?? "filled"}
      className={cn(
        "bg-card flex min-w-0 flex-col gap-1 rounded-lg border p-3 sm:p-4",
        state === "pending" && "bg-muted border-dashed",
        state === "warn" && "border-warning"
      )}
    >
      <dt className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide">
        {state === "pending" ? (
          <Hourglass aria-hidden="true" className="size-4 shrink-0" />
        ) : (
          <IndyCarIconMark name={tile.icon} />
        )}
        <span className="min-w-0 break-words">{tile.label}</span>
      </dt>
      <dd className="break-words font-semibold">
        {measured(tile.value) ?? INDYCAR_MISSING_VALUE}
      </dd>
      {tile.meta ? (
        <dd className="text-muted-foreground break-words text-sm">
          {measured(tile.meta)}
        </dd>
      ) : null}
      {tile.link ? (
        <dd className="text-sm">
          <a
            href={tile.link.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4"
          >
            {tile.link.text}
          </a>
        </dd>
      ) : null}
    </div>
  )
}
