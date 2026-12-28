/**
 * For tests: rendered markup as a reader on US units sees it. The other
 * reading is dropped and the shown one is unwrapped, so copy assertions read
 * as the page does.
 */
export function usReaderMarkup(markup: string): string {
  return markup
    .replace(/<span class="u-(?:c|km)">(?:[^<]|<(?!\/?span))*<\/span>/g, "")
    .replace(/<span class="u-(?:f|mi)">((?:[^<]|<(?!\/?span))*)<\/span>/g, "$1")
}
