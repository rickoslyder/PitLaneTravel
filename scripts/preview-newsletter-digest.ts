import { mkdirSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { renderWeeklyDigest } from "@/components/emails/newsletter-weekly-digest"
import { DEV_WEEKLY_DIGEST_FIXTURE } from "@/lib/newsletter/digest-fixture.dev"

async function main() {
  const outFlagIndex = process.argv.indexOf("--out")
  const outDir =
    outFlagIndex !== -1 && process.argv[outFlagIndex + 1]
      ? path.resolve(process.argv[outFlagIndex + 1])
      : path.join(os.tmpdir(), "pitlane-digest-preview")

  const rendered = await renderWeeklyDigest(DEV_WEEKLY_DIGEST_FIXTURE)
  mkdirSync(outDir, { recursive: true })

  const htmlPath = path.join(outDir, "weekly-digest.html")
  const textPath = path.join(outDir, "weekly-digest.txt")
  writeFileSync(htmlPath, rendered.html, "utf8")
  writeFileSync(textPath, rendered.text, "utf8")

  const htmlKb = (Buffer.byteLength(rendered.html, "utf8") / 1024).toFixed(1)
  process.stdout.write(
    [
      `Subject: ${rendered.subject}`,
      `Preview: ${rendered.previewText}`,
      `HTML size: ${htmlKb} KB`,
      `HTML: ${htmlPath}`,
      `Text: ${textPath}`
    ].join("\n") + "\n"
  )
}

main().catch(error => {
  process.stderr.write(
    `${error instanceof Error ? error.message : String(error)}\n`
  )
  process.exit(1)
})
