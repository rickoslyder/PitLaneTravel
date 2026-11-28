/*
<ai_context>
This server page returns a simple "Contact Page" component as a (marketing) route.
</ai_context>
*/

"use server"

import { PageContainer, PageIntro } from "@/components/design/page-intro"
import { Card } from "@/components/ui/card"
import { EmailLink } from "@/components/email-link"
import { Mail, MapPin, Phone } from "lucide-react"
import { ContactForm } from "./_components/contact-form"

export default async function ContactPage() {
  return (
    <PageContainer className="py-section">
      <PageIntro
        className="mb-12 py-0"
        eyebrow={
          <span className="inline-block rounded-full bg-red-100 p-3 dark:bg-red-900/30">
            <Mail className="text-foreground size-6" />
          </span>
        }
        title="Contact Us"
        lede="Have questions about planning your F1 race weekend? Our team is here to help."
      />

      <div className="grid gap-12 md:grid-cols-2">
        {/* Contact Information */}
        <div className="space-y-8">
          <Card className="p-6">
            <h2 className="mb-6 text-2xl font-semibold">Get in Touch</h2>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="rounded-full bg-red-100 p-2 dark:bg-red-900/30">
                  <Mail className="text-foreground size-5" />
                </div>
                <div>
                  <h3 className="font-medium">Email</h3>
                  <EmailLink
                    email="support@pitlanetravel.com"
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  />
                </div>
              </div>
            </div>

            <div className="bg-muted mt-8 rounded-lg p-4">
              <h3 className="mb-2 font-medium">Response Time</h3>
              <p className="text-muted-foreground text-sm">
                We typically respond within 24 hours during business days.
                During race weekends, we offer extended support hours.
              </p>
            </div>
          </Card>
        </div>

        {/* Contact Form */}
        <ContactForm />
      </div>
    </PageContainer>
  )
}
