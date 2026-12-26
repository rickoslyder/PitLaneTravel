/** Writes the checked-in OpenAPI document: `npm run api:openapi`. */
import { mkdirSync, writeFileSync } from "node:fs"
import { buildOpenApiDocument } from "@/lib/api/v1/openapi"

mkdirSync("docs/api", { recursive: true })
writeFileSync(
  "docs/api/openapi-v1.json",
  `${JSON.stringify(buildOpenApiDocument(), null, 2)}\n`
)
