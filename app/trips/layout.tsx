import { ToolLayout } from "@/components/tool-layout"

export default function TripsLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <ToolLayout href="/trips" account>
      {children}
    </ToolLayout>
  )
}
