import { ToolLayout } from "@/components/tool-layout"

export default function TransportLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <ToolLayout href="/transport">{children}</ToolLayout>
}
