import "@/app/global-styles"
import { PublicShell } from "@/components/public-shell"

export default function PlanLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <PublicShell>{children}</PublicShell>
}
