import { cache } from "react"
import { notFound, redirect } from "next/navigation"
import { getCircuitsWithGrandstandsAction } from "@/actions/db/grandstands-actions"
import { slugify } from "@/lib/series"

interface PageProps {
  params: Promise<{ slug: string }>
}

/**
 * Circuits have no slug column, so resolve by slugifying the stored name — the
 * same lookup app/circuits/[slug]/grandstands/page.tsx uses.
 */
const findCircuit = cache(async (slug: string) => {
  const { data: circuits } = await getCircuitsWithGrandstandsAction()
  return (circuits ?? []).find(c => slugify(c.name) === slug) ?? null
})

/**
 * Temporary: there is no circuit hub yet, so /circuits/<slug> forwards to the
 * circuit's grandstand guide when one exists. Replace this with a real hub page
 * once one is built.
 */
export default async function CircuitPage({ params }: PageProps) {
  const { slug } = await params
  const circuit = await findCircuit(slug)
  if (!circuit) return notFound()

  redirect(`/circuits/${slug}/grandstands`)
}
