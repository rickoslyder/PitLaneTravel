import { Button } from "@/components/ui/button"
import { FlagIcon } from "lucide-react"
import Link from "next/link"
import { HOME_PAGE_COPY_FALLBACK } from "@/lib/home-page-copy"

export default function CtaSection({
  intro = HOME_PAGE_COPY_FALLBACK.ctaIntro
}: {
  intro?: string
} = {}) {
  return (
    <section className="bg-foreground text-background mt-20 py-20">
      <div className="max-w-page px-gutter mx-auto w-full">
        <div className="home-rise">
          <h2 className="mb-4 text-center text-4xl font-bold">
            Ready to compare race weekends?
          </h2>
          <p className="text-background/90 mx-auto mb-12 max-w-2xl text-center text-lg">
            {intro}
          </p>
          <div className="flex justify-center">
            <Button
              asChild
              size="lg"
              className="h-12 px-8 text-lg font-semibold"
            >
              <Link href="/races">
                <FlagIcon className="mr-2 size-5" />
                View Race Calendar
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}
