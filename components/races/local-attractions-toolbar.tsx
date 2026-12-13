import { Button } from "@/components/ui/button"
import { Info, Loader2 } from "lucide-react"

interface LocalAttractionsToolbarProps {
  /** True only when the server has confirmed the signed-in user is an admin. */
  canSync: boolean
  syncing: boolean
  onSync: () => void
  onToggleDebug: () => void
}

/**
 * Controls above the attractions list. Saving attractions is admin-only on the
 * server, so the sync button is rendered for admins and left out for everyone
 * else.
 */
export function LocalAttractionsToolbar({
  canSync,
  syncing,
  onSync,
  onToggleDebug
}: LocalAttractionsToolbarProps) {
  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        size="icon"
        onClick={onToggleDebug}
        title="Toggle debug info"
      >
        <Info className="size-4" />
      </Button>
      {canSync ? (
        <Button onClick={onSync} disabled={syncing}>
          {syncing ? (
            <Loader2 className="mr-2 size-4 motion-safe:animate-spin" />
          ) : null}
          Sync with Google Places
        </Button>
      ) : null}
    </div>
  )
}
