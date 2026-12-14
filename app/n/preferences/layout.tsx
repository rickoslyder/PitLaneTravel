import "@/app/global-styles"
import { PublicShell } from "@/components/public-shell"

export default function NewsletterPreferencesLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <PublicShell>{children}</PublicShell>
}
