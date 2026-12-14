"use server"

import "@/app/global-styles"
import { getAuthedUserId } from "@/lib/auth"
import { redirect } from "next/navigation"
import { getProfileAction } from "@/actions/db/profiles-actions"
import { AdminSidebar } from "./_components/admin-sidebar"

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
