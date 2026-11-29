/**
 * The page template owns the one H1. A `#` heading inside rendered markdown
 * becomes an H2.
 */
export const demotedMarkdownHeadings = { h1: "h2" } as const
