import { ToolLayout } from "@/components/tool-layout"

export default function FlightsLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <ToolLayout href="/flights">{children}</ToolLayout>
}
