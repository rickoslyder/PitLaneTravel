"use client"

import { useState, useCallback } from "react"
import { motion } from "framer-motion"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import {
  Coffee,
  Star,
  Tv,
  Umbrella,
  Utensils,
  Wifi,
  Ticket
} from "lucide-react"
import { cn, formatTicketType } from "@/lib/utils"
import { WaitlistForm } from "./WaitlistForm"
import { SelectTicket } from "@/db/schema"
import { SUPPORTED_CURRENCIES } from "@/config/currencies"
import { convertPriceAction } from "@/actions/db/currency-actions"
import { AffiliateAdTag } from "@/components/affiliate-ad-tag"
import { OfferStatusChip } from "./race-tickets-panels"
import {
  offerStatusFromRow,
  storedTicketPassNote
} from "@/lib/race-tickets-view-model"
import type { RaceKeyFactsTicket } from "@/lib/race-key-facts"
import {
  affiliatePartnerFromUrl,
  ticketOutboundRel
} from "@/lib/ticket-affiliate"
import { ticketGoHref } from "@/lib/ticket-go"
import {
  TICKET_BUY_LABEL,
  checkedTicketCardHeading,
  notOnSaleOfficialLinkLabel,
  raceDateIsBeforeToday,
  ticketAvailabilityLabel,
  ticketCardChipLabel,
  ticketCheckedListingApplies,
  ticketLinkCaption,
  ticketSellerHost,
  ticketShowsBuyButton,
  ticketShowsOfficialSellerLink,
  ticketShowsWaitlist
} from "./ticket-presentation"

interface TicketCardProps {
  ticket: SelectTicket & {
    features: any[]
    currentPrice: any
  }
  index: number
  raceDate?: string | Date | null
  /** A newer on-sale check, shown in place of a stored "not on sale" row. */
  checked?: RaceKeyFactsTicket | null
  /** The best available offer on the page: the only red button. */
  featured?: boolean
  /** The line beside the buy button: the domain and the kind of seller. */
  disclosure?: string | null
}

/**
 * A checked listing is on sale, sold out, or on sale in part. A short wording
 * such as "Grandstands sold out" means only part is on sale, so it takes the
 * amber partial style, not the green check.
 */
function StatusChip({
  status,
  label,
  className
}: {
  status: string
  label?: string
  className?: string
}) {
  return (
    <OfferStatusChip
      status={
        status === "sold_out"
          ? "sold_out"
          : label && label !== "On sale"
            ? "limited"
            : "on_sale"
      }
      label={label}
      className={className}
    />
  )
}

/** Red is for the one live buy button. Every other seller button is ink. */
const BUY_FEATURED =
  "bg-cta text-cta-foreground hover:bg-cta-hover active:bg-cta-pressed"
const BUY_QUIET = "bg-foreground text-background hover:bg-foreground/90"

function getFeatureIcon(category: string) {
  switch (category?.toLowerCase()) {
    case "hospitality":
      return <Coffee className="size-4" />
    case "catering":
      return <Utensils className="size-4" />
    case "access":
      return <Star className="size-4" />
    case "view":
      return <Tv className="size-4" />
    case "comfort":
      return <Umbrella className="size-4" />
    case "connectivity":
      return <Wifi className="size-4" />
    default:
      return <Ticket className="size-4" />
  }
}

/**
 * Attributes read by the delegated outbound link tracker
 * (components/utilities/analytics/outbound-link-tracker.tsx). They carry only
 * a partner token and the ticket category, never a seller URL or a price.
 */
function ticketAnalyticsAttributes(
  affiliatePartner: string | null,
  ticketType: string | null | undefined
) {
  return {
    "data-analytics-event": "ticket",
    "data-analytics-placement": "race_tickets_tab",
    "data-analytics-partner": affiliatePartner ? "p1_travel" : "official",
    "data-analytics-ticket-type": ticketType || undefined
  } as const
}

function TicketSellerLink({
  ticketId,
  ticketType,
  label,
  affiliatePartner,
  linkCaption,
  variant = "default",
  featured = false
}: {
  ticketId: number
  ticketType?: string | null
  label: string
  affiliatePartner: string | null
  linkCaption: string
  variant?: "default" | "secondary"
  featured?: boolean
}) {
  return (
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1 space-y-2">
        <Button
          asChild
          className={cn(
            "w-full",
            variant === "default" && (featured ? BUY_FEATURED : BUY_QUIET)
          )}
          size="lg"
          variant={variant}
        >
          <a
            href={ticketGoHref(ticketId)}
            {...ticketAnalyticsAttributes(affiliatePartner, ticketType)}
            data-race-buy={featured ? "tickets" : undefined}
            target="_blank"
            rel={ticketOutboundRel(affiliatePartner)}
            aria-describedby={
              affiliatePartner ? `affiliate-ad-${ticketId}` : undefined
            }
          >
            {label}
          </a>
        </Button>
        <p className="text-muted-foreground text-xs" data-seller-disclosure="">
          {linkCaption}
        </p>
      </div>
      {affiliatePartner ? (
        <AffiliateAdTag id={`affiliate-ad-${ticketId}`} />
      ) : null}
    </div>
  )
}

export function TicketCard({
  ticket,
  index,
  raceDate,
  checked = null,
  featured = false,
  disclosure = null
}: TicketCardProps) {
  const passNoteText = storedTicketPassNote(ticket, raceDate)
  const [selectedCurrency, setSelectedCurrency] = useState(
    ticket.currentPrice?.currency || SUPPORTED_CURRENCIES[0].code
  )
  const [convertedPrice, setConvertedPrice] = useState<number | null>(null)
  const [conversionRate, setConversionRate] = useState<number | null>(null)
  const showBuyButton = ticketShowsBuyButton(ticket.availability, raceDate)
  const showWaitlist = ticketShowsWaitlist(ticket.availability, raceDate)
  const showOfficialLink = ticketShowsOfficialSellerLink(
    ticket.availability,
    ticket.resellerUrl,
    raceDate
  )
  const raceHasPassed = raceDate
    ? raceDateIsBeforeToday(raceDate, new Date())
    : false
  const checkedListing =
    !raceHasPassed &&
    checked &&
    ticketCheckedListingApplies({
      availability: ticket.availability,
      resellerUrl: ticket.resellerUrl,
      checkedSellerUrl: checked.sellerUrl,
      checkedStatus: checked.status,
      replacesStoredListing: checked.replacesStoredListing,
      raceDate
    })
      ? checked
      : null
  const checkedStatus = checkedListing
    ? (checkedListing.status ?? "on_sale")
    : null
  const checkedSoldOut = checkedStatus === "sold_out"

  const handleCurrencyChange = useCallback(
    async (currency: string) => {
      if (!ticket.currentPrice) return

      if (currency === ticket.currentPrice.currency) {
        setSelectedCurrency(currency)
        setConvertedPrice(null)
        setConversionRate(null)
        return
      }

      try {
        const result = await convertPriceAction(
          Number(ticket.currentPrice.price),
          ticket.currentPrice.currency,
          currency
        )

        if (result.isSuccess) {
          setSelectedCurrency(currency)
          setConvertedPrice(result.data.price)
          setConversionRate(result.data.rate)
        }
      } catch (error) {
        console.error("Error converting price:", error)
      }
    },
    [ticket.currentPrice]
  )

  const formatPrice = (price: string | number) => {
    const numericPrice = typeof price === "string" ? parseFloat(price) : price
    return numericPrice.toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })
  }

  const affiliatePartner = affiliatePartnerFromUrl(ticket.resellerUrl)
  const buyLabel = affiliatePartner
    ? `Buy from ${affiliatePartner}`
    : TICKET_BUY_LABEL
  const linkCaption =
    disclosure ?? ticketLinkCaption(ticket.resellerUrl, affiliatePartner)
  const checkedListingAffiliate = checkedListing
    ? affiliatePartnerFromUrl(checkedListing.sellerUrl)
    : null
  const checkedListingLabel = checkedListingAffiliate
    ? `Buy from ${checkedListingAffiliate}`
    : TICKET_BUY_LABEL
  const checkedListingCaption = checkedListing
    ? ticketLinkCaption(checkedListing.sellerUrl, checkedListingAffiliate)
    : null
  const checkedSellerDiffers =
    checkedListing !== null &&
    ticketSellerHost(checkedListing.sellerUrl) !==
      ticketSellerHost(ticket.resellerUrl)
  const checkedHeading =
    checkedListing && checkedSellerDiffers
      ? checkedTicketCardHeading({
          seatingDetails: ticket.seatingDetails,
          title: ticket.title,
          checkedSellerUrl: checkedListing.sellerUrl,
          checkedSellerName: checkedListing.sellerName
        })
      : null
  const cardTitle = checkedHeading
    ? checkedHeading.title
    : ticket.seatingDetails || ticket.title
  const cardSubtitle = checkedHeading
    ? checkedHeading.subtitle
    : ticket.seatingDetails
      ? ticket.title
      : null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
    >
      <Card
        data-ticket-availability={checkedStatus ?? ticket.availability}
        className={cn(
          "relative overflow-hidden transition-shadow hover:shadow-lg",
          ticket.isChildTicket && "border-primary/50"
        )}
      >
        {ticket.isChildTicket && (
          <div className="bg-primary absolute left-0 top-0 px-2 py-0.5 text-xs text-white">
            Child Ticket
          </div>
        )}

        <CardHeader className="space-y-2">
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1.5">
              <div className="min-w-0 flex-1 basis-[8rem]">
                <CardTitle className="flex items-center gap-2">
                  {cardTitle}
                </CardTitle>
                {cardSubtitle && (
                  <p className="text-muted-foreground mt-1 text-sm">
                    {cardSubtitle}
                  </p>
                )}
              </div>
              {checkedListing && checkedStatus ? (
                <StatusChip
                  status={checkedStatus}
                  label={ticketCardChipLabel(checkedListing)}
                  className="ml-auto shrink-0 whitespace-nowrap"
                />
              ) : (
                <OfferStatusChip
                  status={offerStatusFromRow(ticket.availability)}
                  label={ticketAvailabilityLabel(ticket.availability)}
                  className="ml-auto shrink-0 whitespace-nowrap"
                />
              )}
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="outline">
                {formatTicketType(ticket.ticketType)}
              </Badge>
            </div>
          </div>
          <p className="text-muted-foreground text-sm">
            {checkedListing
              ? `${checkedListing.sellerName}. ${checkedListing.label} (${checkedListing.checkedOnLabel}).`
              : ticket.description}
          </p>
        </CardHeader>

        <CardContent className="space-y-8">
          {ticket.currentPrice && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <div className="text-2xl font-bold">
                    {selectedCurrency}{" "}
                    {formatPrice(convertedPrice ?? ticket.currentPrice.price)}
                  </div>
                  {passNoteText ? (
                    <div className="text-muted-foreground text-sm" data-pass="">
                      {passNoteText} price
                    </div>
                  ) : null}
                  {conversionRate && (
                    <div className="text-muted-foreground text-sm">
                      1 {ticket.currentPrice.currency} ={" "}
                      {formatPrice(conversionRate)} {selectedCurrency}
                    </div>
                  )}
                </div>
                <Select
                  value={selectedCurrency}
                  onValueChange={handleCurrencyChange}
                >
                  <SelectTrigger className="w-[100px]" aria-label="Currency">
                    <SelectValue placeholder="Currency" />
                  </SelectTrigger>
                  <SelectContent>
                    {SUPPORTED_CURRENCIES.map(currency => (
                      <SelectItem key={currency.code} value={currency.code}>
                        {currency.code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          <div className="space-y-6">
            {ticket.features && ticket.features.length > 0 && (
              <div>
                <div className="text-muted-foreground mb-2 text-sm font-medium">
                  Features
                </div>
                <div
                  className={cn(
                    "grid gap-2",
                    ticket.features.length === 1 ? "grid-cols-1" : "grid-cols-2"
                  )}
                >
                  {ticket.features.map(feature => (
                    <div
                      key={feature.id}
                      className="flex items-center gap-2 text-sm"
                    >
                      {getFeatureIcon(feature.category)}
                      {feature.name}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="text-muted-foreground mb-2 text-sm font-medium">
                Days Included
              </div>
              <div className="flex flex-wrap gap-2">
                {["thursday", "friday", "saturday", "sunday"].map(day => {
                  const isIncluded =
                    ticket.daysIncluded &&
                    typeof ticket.daysIncluded === "object"
                      ? (ticket.daysIncluded as Record<string, boolean>)[day]
                      : Array.isArray(ticket.daysIncluded) &&
                        ticket.daysIncluded.includes(day)

                  return (
                    <Badge
                      key={day}
                      variant={isIncluded ? "secondary" : "outline"}
                      className={cn(
                        "capitalize",
                        // Muted, not faded: faded ink fails text contrast.
                        !isIncluded && "text-muted-foreground border-dashed"
                      )}
                    >
                      {day}
                      {isIncluded ? null : (
                        <span className="sr-only"> not included</span>
                      )}
                    </Badge>
                  )
                })}
              </div>
            </div>
          </div>

          {checkedListing ? (
            <div className="mt-4 flex items-start gap-2">
              <div className="min-w-0 flex-1 space-y-2">
                <Button
                  asChild
                  className={cn(
                    "w-full",
                    featured && !checkedSoldOut ? BUY_FEATURED : BUY_QUIET
                  )}
                  size="lg"
                >
                  <a
                    href={checkedListing.sellerUrl}
                    {...ticketAnalyticsAttributes(
                      checkedListingAffiliate,
                      ticket.ticketType
                    )}
                    data-race-buy={
                      featured && !checkedSoldOut ? "tickets" : undefined
                    }
                    target="_blank"
                    rel={ticketOutboundRel(checkedListingAffiliate)}
                    aria-describedby={
                      checkedListingAffiliate
                        ? `affiliate-ad-checked-${ticket.id}`
                        : undefined
                    }
                  >
                    {checkedSoldOut
                      ? notOnSaleOfficialLinkLabel(checkedListing.sellerUrl)
                      : checkedListingLabel}
                  </a>
                </Button>
                <p
                  className="text-muted-foreground text-xs"
                  data-seller-disclosure=""
                >
                  {disclosure ??
                    checkedListingCaption ??
                    `Opens ${ticketSellerHost(checkedListing.sellerUrl) ?? "the official seller's site"}`}
                </p>
              </div>
              {checkedListingAffiliate ? (
                <AffiliateAdTag id={`affiliate-ad-checked-${ticket.id}`} />
              ) : null}
            </div>
          ) : showBuyButton ? (
            <div className="mt-4">
              <TicketSellerLink
                ticketId={ticket.id}
                ticketType={ticket.ticketType}
                label={buyLabel}
                affiliatePartner={affiliatePartner}
                linkCaption={linkCaption}
                featured={featured}
              />
            </div>
          ) : showWaitlist ? (
            <WaitlistForm
              raceId={ticket.raceId}
              ticketCategoryId={String(ticket.id)}
              ticketCategoryName={ticket.title}
              disabled={false}
            />
          ) : raceHasPassed ? (
            <p className="text-muted-foreground text-sm">
              This race date has passed.
            </p>
          ) : ticket.availability === "not_on_sale" ? (
            <div className="mt-4 space-y-3">
              <p className="text-muted-foreground text-sm">Not on sale yet.</p>
              {showOfficialLink ? (
                <TicketSellerLink
                  ticketId={ticket.id}
                  ticketType={ticket.ticketType}
                  label={notOnSaleOfficialLinkLabel(ticket.resellerUrl)}
                  affiliatePartner={affiliatePartner}
                  linkCaption={linkCaption}
                  variant="secondary"
                />
              ) : null}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">
              {affiliatePartner
                ? `Sold out at ${affiliatePartner}.`
                : "Sold out at the official seller."}
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
