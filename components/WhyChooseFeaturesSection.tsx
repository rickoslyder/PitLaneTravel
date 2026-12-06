"use client"

import { useState } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle
} from "@/components/ui/card"
import { Calendar, GitCompare, MapPin } from "lucide-react"
import { siteCopy } from "@/config/site-copy"

const featureIcons = [Calendar, MapPin, GitCompare]

export default function WhyChooseFeaturesSection({
  packagesLive = false,
  calendarCard
}: {
  packagesLive?: boolean
  calendarCard?: { title: string; description: string }
}) {
  const section = siteCopy(packagesLive).whyChoose
  const features = section.cards.map((card, index) => ({
    ...card,
    title: index === 0 && calendarCard ? calendarCard.title : card.title,
    description:
      index === 0 && calendarCard ? calendarCard.description : card.description,
    icon: featureIcons[index] ?? Calendar
  }))
  const [activeFeature, setActiveFeature] = useState<number | null>(null)

  return (
    <section className="bg-muted/60 py-section mt-20">
      <div className="max-w-page px-gutter mx-auto w-full">
        <div className="home-rise">
          <h2 className="mb-4 text-center text-4xl font-bold">
            {section.heading}
          </h2>
          <p className="text-muted-foreground mx-auto mb-12 max-w-2xl text-center text-lg">
            {section.intro}
          </p>
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 md:grid-cols-3">
            {features.map((feature, index) => (
              <div
                key={feature.title}
                className="home-rise"
                style={{ animationDelay: `${index * 0.2}s` }}
              >
                <Card
                  className="group h-full cursor-pointer transition-shadow duration-200 hover:shadow-lg"
                  onClick={() =>
                    setActiveFeature(activeFeature === index ? null : index)
                  }
                >
                  <CardHeader>
                    <div className="bg-foreground mb-4 flex size-16 items-center justify-center rounded-full">
                      <feature.icon className="text-background size-8" />
                    </div>
                    <CardTitle className="text-2xl">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <CardDescription className="text-lg">
                      {feature.description}
                      <div
                        className={`mt-4 overflow-hidden motion-safe:transition-[max-height] motion-safe:duration-300 motion-safe:ease-in-out ${
                          activeFeature === index ? "max-h-96" : "max-h-0"
                        }`}
                      >
                        {feature.details}
                      </div>
                    </CardDescription>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
