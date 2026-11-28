import { ToolLayout } from "@/components/tool-layout"

export default function BudgetLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <ToolLayout href="/budget" account>
      {children}
    </ToolLayout>
  )
}
