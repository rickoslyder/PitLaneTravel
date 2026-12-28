/**
 * Creative Commons BY and BY-SA ask for any changes to be indicated. Every
 * site copy is cropped to 16:9, so those credits say so.
 */
export function creditNotesCrop(credit: { licence: string }) {
  return /^CC BY(?:-SA)? \d/.test(credit.licence.trim())
}
