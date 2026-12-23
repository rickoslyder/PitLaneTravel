export function HeroSection() {
  return (
    <div className="bg-background relative overflow-hidden py-4 sm:py-6">
      <div className="absolute inset-0 -z-10 size-full bg-[linear-gradient(to_right,#4f4f4f2e_1px,transparent_1px),linear-gradient(to_bottom,#4f4f4f2e_1px,transparent_1px)] bg-[size:14px_24px]">
        <div className="bg-primary absolute inset-x-0 top-0 -z-10 m-auto size-[310px] rounded-full opacity-20 blur-[100px]" />
      </div>
      <div className="max-w-page mx-auto w-full">
        <div className="max-w-reading">
          <div>
            <h1 className="text-h1 text-foreground font-bold">
              Motorsport Race Calendar
            </h1>
            <h2 className="sr-only">Races</h2>
            <p className="text-muted-foreground text-lead mt-3 sm:mt-6">
              Compare race weekends and plan the trip yourself. PitLane Travel
              does not currently sell race-weekend packages. It does not book or
              issue flights, and it does not sell tickets.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
