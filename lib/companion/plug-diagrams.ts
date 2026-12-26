import { PLUG_LETTERS, type PlugLetter } from "@/lib/companion/plug-guidance"

/**
 * The one place that decides where a plug diagram lives. The race page, the
 * JSON twin, the API and the MCP tools all read these paths, so the files in
 * `public/images/plugs/` are the only diagram assets that are ever served.
 *
 * Files follow `type-{letter}-socket.svg` (front-on socket) and
 * `type-{letter}-pair.svg` (socket and plug together), letters lower case.
 */
const PLUG_DIAGRAM_DIRECTORY = "/images/plugs"

export type PlugDiagramPaths = {
  /** Primary view: the socket seen front-on. */
  socket: string
  /** The socket and its plug side by side. */
  pair: string
}

/** "c", "C" and "Type C" all mean Type C. Null for anything else. */
export function parsePlugLetter(value: string): PlugLetter | null {
  const match = /^\s*(?:type\s+)?([A-Za-z])\s*$/i.exec(value)
  if (!match) return null
  const letter = match[1].toUpperCase()
  return (PLUG_LETTERS as readonly string[]).includes(letter)
    ? (letter as PlugLetter)
    : null
}

export function getPlugDiagramPaths(plugType: PlugLetter): PlugDiagramPaths {
  const letter = plugType.toLowerCase()
  return {
    socket: `${PLUG_DIAGRAM_DIRECTORY}/type-${letter}-socket.svg`,
    pair: `${PLUG_DIAGRAM_DIRECTORY}/type-${letter}-pair.svg`
  }
}
