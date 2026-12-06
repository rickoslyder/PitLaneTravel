"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

export function CircuitExplorerSkeleton() {
  return (
    <section className="bg-muted/60 py-section mt-20">
      <div className="max-w-page px-gutter mx-auto w-full">
        <Skeleton className="mx-auto mb-12 h-12 w-72" />
        <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-2">
          <Card className="overflow-hidden">
            <Skeleton className="h-64 w-full" />
            <CardHeader>
              <Skeleton className="h-8 w-48" />
            </CardHeader>
            <CardContent>
              <Skeleton className="mb-4 h-20 w-full" />
              <Skeleton className="h-12 w-full" />
            </CardContent>
          </Card>
          <div>
            <Skeleton className="mb-4 h-8 w-48" />
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
