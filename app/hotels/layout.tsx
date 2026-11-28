import { ToolLayout } from "@/components/tool-layout"

export default function HotelsLayout({
  children
}: {
  children: React.ReactNode
}) {
  return <ToolLayout href="/hotels">{children}</ToolLayout>
}
