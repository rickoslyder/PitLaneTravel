import { ToolLayout } from "@/components/tool-layout"

export default function BookingsLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <ToolLayout href="/bookings" account>
      {children}
    </ToolLayout>
  )
}
