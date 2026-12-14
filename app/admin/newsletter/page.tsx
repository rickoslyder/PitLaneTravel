import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { AuthError, requireAdmin } from "@/lib/auth"
import { loadAdminNewsletterOverview } from "@/lib/newsletter/admin-overview"
import { selectAdminIssue } from "@/lib/newsletter/admin-overview-model"
import { NewsletterAdminView } from "./_components/newsletter-admin-view"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Newsletter | Admin | PitLane Travel",
  robots: { index: false, follow: false },
  alternates: { canonical: null }
}

interface AdminNewsletterPageProps {
  searchParams?: Promise<{
    issue?: string | string[]
  }>
}

export default async function AdminNewsletterPage({
  searchParams
}: AdminNewsletterPageProps = {}) {
  try {
    await requireAdmin()
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/")
    }
    throw error
  }

  const resolvedParams = searchParams ? await searchParams : {}
  const overview = await loadAdminNewsletterOverview()
  const selectedIssue = selectAdminIssue(overview.issues, resolvedParams.issue)

  return (
    <NewsletterAdminView
      overview={overview}
      selectedIssueId={selectedIssue?.id ?? null}
    />
  )
}
