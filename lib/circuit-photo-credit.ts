/**
 * Circuit photo credits in the site's order: "Photo: Author, licence, via
 * Source". The stored lines mostly read "Author, via Source · licence".
 * A line in any other shape is shown as stored.
 */

const LINK = "<a [^>]*>[^<]*</a>"

const SOURCE_FIRST = new RegExp(
  `^(Photo: ${LINK}),? via (${LINK}) · (${LINK})(\\. Cropped from the original\\.)?$`
)

export function houseCreditHtml(creditHtml: string): string {
  return creditHtml.replace(
    SOURCE_FIRST,
    (_line, author, source, licence, cropped) =>
      `${author}, ${licence}${cropped ? " (cropped)" : ""}, via ${source}`
  )
}
