import type { Metadata } from "next"
import "@/app/global-styles"
import { PublicShell } from "@/components/public-shell"

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  alternates: { canonical: null }
}

export default function NewsletterUtilityLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <PublicShell>{children}</PublicShell>
}
