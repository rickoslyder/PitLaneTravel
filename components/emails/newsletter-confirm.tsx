import * as React from "react"
import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
  render
} from "@react-email/components"
import { brand } from "@/config/brand"
import { NEWSLETTER_POSTAL_ADDRESS } from "@/config/newsletter"
import {
  ALL_TOPICS_LABEL,
  formatFrequencySummary
} from "@/lib/newsletter/topic-keys"
import { SITE_ORIGIN } from "@/lib/site-metadata"

export const NEWSLETTER_CONFIRM_SUBJECT = `Confirm your ${brand.name} subscription`

export const NEWSLETTER_CONFIRM_PREVIEW = `Confirm your email address to start receiving ${brand.name} race updates.`

export const NEWSLETTER_CONFIRM_REASON = `You are receiving this email because this address was entered on ${brand.name} to subscribe to race updates.`

export const NEWSLETTER_PRIVACY_URL = `${SITE_ORIGIN}/privacy`

export interface NewsletterConfirmEmailProps {
  confirmUrl: string
  unsubscribeUrl: string
  topicLabels: readonly string[]
  postalAddress: string
  senderName?: string
  senderAddress?: string
  frequencyInstant?: boolean
  frequencyWeekly?: boolean
  privacyUrl?: string
}

const DARK_MODE_STYLES = `
:root {
  color-scheme: light dark;
  supported-color-schemes: light dark;
}
@media (prefers-color-scheme: dark) {
  body,
  .nl-body {
    background-color: #141210 !important;
    color: #f5f1ea !important;
  }
  .nl-card {
    background-color: #1c1916 !important;
    border-color: #3a342e !important;
  }
  .nl-accent-bar {
    background-color: #d9a273 !important;
  }
  .nl-brand {
    color: #f5f1ea !important;
  }
  .nl-heading {
    color: #f5f1ea !important;
  }
  .nl-text {
    color: #e6dfd5 !important;
  }
  .nl-muted {
    color: #d4ccc0 !important;
  }
  .nl-summary-box {
    background-color: #26221e !important;
    border-color: #3a342e !important;
  }
  .nl-button {
    background-color: #d9a273 !important;
    color: #1c1916 !important;
  }
  .nl-hr {
    border-color: #3a342e !important;
  }
  .nl-link {
    color: #d9a273 !important;
  }
}
`

function normalizeTopicList(topicLabels: readonly string[]): string[] {
  const cleaned = topicLabels.map(label => label.trim()).filter(Boolean)
  return cleaned.length > 0 ? cleaned : [ALL_TOPICS_LABEL]
}

export function NewsletterConfirmEmail({
  confirmUrl,
  unsubscribeUrl,
  topicLabels,
  postalAddress = NEWSLETTER_POSTAL_ADDRESS,
  senderName = brand.name,
  senderAddress = "updates@notifications.pitlanetravel.com",
  frequencyInstant = false,
  frequencyWeekly = true,
  privacyUrl = NEWSLETTER_PRIVACY_URL
}: NewsletterConfirmEmailProps) {
  const displayTopics = normalizeTopicList(topicLabels)
  const deliverySummary = formatFrequencySummary({
    frequencyInstant,
    frequencyWeekly
  })

  return (
    <Html lang="en">
      <Head>
        <meta name="color-scheme" content="light dark" />
        <meta name="supported-color-schemes" content="light dark" />
        <style>{DARK_MODE_STYLES}</style>
      </Head>
      <Preview>{NEWSLETTER_CONFIRM_PREVIEW}</Preview>
      <Body className="nl-body" style={bodyStyle}>
        <Container className="nl-card" style={cardStyle}>
          <Section className="nl-accent-bar" style={accentBarStyle} />

          <Section style={contentSectionStyle}>
            <Text className="nl-brand" style={brandStyle}>
              {senderName}
            </Text>

            <Heading as="h1" className="nl-heading" style={headingStyle}>
              Confirm your subscription
            </Heading>

            <Text className="nl-text" style={bodyTextStyle}>
              Confirm your email address to start receiving confirmed race date,
              ticket, and travel updates from {senderName}.
            </Text>

            <Section className="nl-summary-box" style={summaryBoxStyle}>
              <Text className="nl-muted" style={summaryEyebrowStyle}>
                Your chosen topics
              </Text>
              {displayTopics.map(label => (
                <Text key={label} className="nl-text" style={topicItemStyle}>
                  &bull; {label}
                </Text>
              ))}
              <Text className="nl-muted" style={deliveryStyle}>
                Delivery: {deliverySummary}
              </Text>
            </Section>

            <Section style={ctaSectionStyle}>
              <Button
                href={confirmUrl}
                className="nl-button"
                style={buttonStyle}
              >
                Confirm my subscription
              </Button>
            </Section>

            <Text className="nl-muted" style={helperTextStyle}>
              This confirmation link expires in 7 days. Once confirmed, you can
              change your topics or delivery frequency at any time.
            </Text>

            <Hr className="nl-hr" style={hrStyle} />

            <Text className="nl-muted" style={footerTextStyle}>
              {NEWSLETTER_CONFIRM_REASON} If you did not request this, you can
              ignore this email or unsubscribe below.
            </Text>

            <Text className="nl-muted" style={footerMetaStyle}>
              Sent by {senderName} ({senderAddress})
            </Text>

            <Text className="nl-muted" style={footerMetaStyle}>
              {postalAddress.split("\n").map((line, index, lines) => (
                <React.Fragment key={`${index}-${line}`}>
                  {line}
                  {index < lines.length - 1 ? <br /> : null}
                </React.Fragment>
              ))}
            </Text>

            <Text className="nl-muted" style={footerLinksStyle}>
              <Link href={unsubscribeUrl} className="nl-link" style={linkStyle}>
                Unsubscribe
              </Link>
              {" · "}
              <Link href={privacyUrl} className="nl-link" style={linkStyle}>
                Privacy Policy
              </Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  )
}

export function renderNewsletterConfirmText({
  confirmUrl,
  unsubscribeUrl,
  topicLabels,
  postalAddress = NEWSLETTER_POSTAL_ADDRESS,
  senderName = brand.name,
  senderAddress = "updates@notifications.pitlanetravel.com",
  frequencyInstant = false,
  frequencyWeekly = true,
  privacyUrl = NEWSLETTER_PRIVACY_URL
}: NewsletterConfirmEmailProps): string {
  const displayTopics = normalizeTopicList(topicLabels)
  const deliverySummary = formatFrequencySummary({
    frequencyInstant,
    frequencyWeekly
  })

  const lines = [
    senderName,
    "",
    "Confirm your subscription",
    "",
    `Confirm your email address to start receiving confirmed race date, ticket, and travel updates from ${senderName}.`,
    "",
    "Your chosen topics:",
    ...displayTopics.map(label => `- ${label}`),
    `Delivery: ${deliverySummary}`,
    "",
    "Confirm my subscription:",
    confirmUrl,
    "",
    "This confirmation link expires in 7 days. Once confirmed, you can change your topics or delivery frequency at any time.",
    "",
    "---",
    `${NEWSLETTER_CONFIRM_REASON} If you did not request this, you can ignore this email or unsubscribe below.`,
    "",
    `Sent by ${senderName} (${senderAddress})`,
    postalAddress,
    "",
    `Unsubscribe: ${unsubscribeUrl}`,
    `Privacy Policy: ${privacyUrl}`
  ]

  return lines.join("\n")
}

export async function renderNewsletterConfirmEmail(
  props: NewsletterConfirmEmailProps
): Promise<{ subject: string; html: string; text: string }> {
  const html = await render(NewsletterConfirmEmail(props))
  const text = renderNewsletterConfirmText(props)
  return {
    subject: NEWSLETTER_CONFIRM_SUBJECT,
    html,
    text
  }
}

export default NewsletterConfirmEmail

const bodyStyle = {
  backgroundColor: "#faf7f2",
  color: "#1c1916",
  fontFamily:
    'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  margin: "0",
  padding: "32px 16px"
}

const cardStyle = {
  backgroundColor: "#fffcf7",
  border: "1px solid #e3dcd0",
  borderRadius: "8px",
  margin: "0 auto",
  maxWidth: "560px",
  overflow: "hidden" as const
}

const accentBarStyle = {
  backgroundColor: "#8b5a2e",
  height: "4px",
  width: "100%"
}

const contentSectionStyle = {
  padding: "32px 32px 28px"
}

const brandStyle = {
  color: "#1c1916",
  fontSize: "14px",
  fontWeight: "700",
  letterSpacing: "0.02em",
  margin: "0 0 20px"
}

const headingStyle = {
  color: "#1c1916",
  fontSize: "26px",
  fontWeight: "700",
  letterSpacing: "-0.02em",
  lineHeight: "1.2",
  margin: "0 0 16px"
}

const bodyTextStyle = {
  color: "#1c1916",
  fontSize: "16px",
  lineHeight: "1.6",
  margin: "0 0 24px"
}

const summaryBoxStyle = {
  backgroundColor: "#f3ede3",
  border: "1px solid #e3dcd0",
  borderRadius: "6px",
  margin: "0 0 24px",
  padding: "16px 20px"
}

const summaryEyebrowStyle = {
  color: "#5c5750",
  fontSize: "12px",
  fontWeight: "600",
  letterSpacing: "0.06em",
  margin: "0 0 10px",
  textTransform: "uppercase" as const
}

const topicItemStyle = {
  color: "#1c1916",
  fontSize: "15px",
  fontWeight: "500",
  lineHeight: "1.5",
  margin: "0 0 4px"
}

const deliveryStyle = {
  color: "#5c5750",
  fontSize: "14px",
  lineHeight: "1.5",
  margin: "10px 0 0"
}

const ctaSectionStyle = {
  margin: "0 0 20px"
}

const buttonStyle = {
  backgroundColor: "#8b5a2e",
  borderRadius: "6px",
  color: "#ffffff",
  display: "inline-block",
  fontSize: "16px",
  fontWeight: "600",
  lineHeight: "1.25",
  padding: "14px 24px",
  textDecoration: "none"
}

const helperTextStyle = {
  color: "#5c5750",
  fontSize: "14px",
  lineHeight: "1.5",
  margin: "0 0 24px"
}

const hrStyle = {
  borderColor: "#e3dcd0",
  borderTop: "1px solid #e3dcd0",
  margin: "0 0 20px"
}

const footerTextStyle = {
  color: "#5c5750",
  fontSize: "13px",
  lineHeight: "1.55",
  margin: "0 0 12px"
}

const footerMetaStyle = {
  color: "#5c5750",
  fontSize: "13px",
  lineHeight: "1.5",
  margin: "0 0 4px"
}

const footerLinksStyle = {
  color: "#5c5750",
  fontSize: "13px",
  lineHeight: "1.5",
  margin: "12px 0 0"
}

const linkStyle = {
  color: "#8b5a2e",
  textDecoration: "underline"
}
