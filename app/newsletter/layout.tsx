import "@/app/global-styles"
import { PublicShell } from "@/components/public-shell"

export default function NewsletterLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <PublicShell>{children}</PublicShell>
}
