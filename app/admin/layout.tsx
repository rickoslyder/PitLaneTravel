import "@/app/global-styles"
import { getAuthedUserId } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getProfileAction } from "@/actions/db/profiles-actions"
import { AdminSidebar } from "./_components/admin-sidebar"

// Every admin page reads the signed-in user and the live database, so none of
// them can be prerendered. Without this, `next build` renders each one against
// the production pooler and a single stalled read fails the whole deploy. This
// layout must stay a plain server component: a "use server" file may only
// export async functions, so it cannot carry route segment config.
export const dynamic = "force-dynamic"

export default async function AdminLayout({
  children
}: {
  children: React.ReactNode
}) {
  const userId = await getAuthedUserId()

  if (!userId) {
    redirect("/")
  }

  const result = await getProfileAction(userId)
  if (!result.isSuccess || !result.data.isAdmin) {
    redirect("/")
  }

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 md:flex-row">
      <AdminSidebar />
      <main
        id="main-content"
        tabIndex={-1}
        className="min-w-0 flex-1 p-4 md:p-8 md:pl-64"
      >
        {children}
      </main>
    </div>
  )
}
