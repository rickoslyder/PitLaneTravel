"use client"

import { RaceWithDetails } from "@/types/race"
import { SelectTicket, SelectTicketPackage } from "@/db/schema"
import { Suspense, useState } from "react"
import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TicketCard } from "./TicketCard"
import { PackageCard } from "./PackageCard"
import { TicketCardSkeleton } from "./TicketCardSkeleton"
import { officialTicketOffer } from "@/config/official-ticket-sellers"
import { raceHasFinished } from "@/lib/finished-race"
import {
  checkedListingStatus,
  raceKeyFacts,
  ticketKeyFact
} from "@/lib/race-key-facts"
import { raceTicketState } from "@/lib/race-ticket-sale"
import "@/styles/prose.css"
import { hasTicketListings } from "./ticket-availability"
import { OfficialTicketLink, TicketsEmptyState } from "./TicketsEmptyState"
import type { TicketData } from "./use-tickets"
import {
  ticketCheckedListingApplies,
  ticketSectionIntro,
  ticketSellerLinkCopy,
  ticketShowsBuyButton,
  ticketShowsOfficialSellerLink
} from "./ticket-presentation"
import {
  affiliatePartnerFromUrl,
  affiliatePartnersOnPage
} from "@/lib/ticket-affiliate"
import { AffiliateDisclosure } from "@/components/partners/affiliate-disclosure"

type Ticket = SelectTicket & { features: any[]; currentPrice: any }

const EMPTY_TICKETS: TicketData = { tickets: [], packages: [] }

export function TicketSection({
  race,
  tickets = EMPTY_TICKETS,
  embedded = false
}: {
  race: RaceWithDetails
  tickets?: TicketData
  /** Inside a page section that already has its own heading. */
  embedded?: boolean
}) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedType, setSelectedType] = useState<string>("all")
  const data = tickets

  const filteredTickets = data?.tickets?.filter((ticket: Ticket) => {
    const matchesSearch =
      searchQuery === "" ||
      ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.seatingDetails?.toLowerCase().includes(searchQuery.toLowerCase())

    const matchesType =
      selectedType === "all" || ticket.ticketType === selectedType

    return matchesSearch && matchesType
  })
  const packages = data?.packages ?? []
  const hasPackages = packages.length > 0

  const finished = raceHasFinished(
    {
      status: race.status,
      date: race.date,
      weekend_end: race.weekend_end
    },
    new Date()
  )
  const officialOffer = finished
    ? null
    : officialTicketOffer({
        seriesSlug: race.series?.slug,
        season: race.season
      })

  const Heading = embedded ? "h3" : "h2"
  const keyFactTicket = finished ? null : ticketKeyFact(race.slug)
  const checked = finished ? null : checkedListingStatus(race.slug)
  const checkedApplies = (ticket: Ticket) =>
    Boolean(
      checked &&
        ticketCheckedListingApplies({
          availability: ticket.availability,
          resellerUrl: ticket.resellerUrl,
          checkedSellerUrl: checked.sellerUrl,
          checkedStatus: checked.status,
          replacesStoredListing: checked.replacesStoredListing,
          raceDate: race.date
        })
    )

  const catalogueAffiliates = affiliatePartnersOnPage(
    (data?.tickets ?? []).filter(ticket => !checkedApplies(ticket))
  )
  const displayedTickets = (filteredTickets ?? []).filter(
    ticket => !checkedApplies(ticket)
  )
  const affiliatePartners = affiliatePartnersOnPage(
    displayedTickets.filter(
      ticket =>
        ticketShowsBuyButton(ticket.availability, race.date) ||
        ticketShowsOfficialSellerLink(
          ticket.availability,
          ticket.resellerUrl,
          race.date
        )
    )
  )
  if (
    checked &&
    (filteredTickets ?? []).some(ticket => checkedApplies(ticket))
  ) {
    const checkedAffiliate = affiliatePartnerFromUrl(checked.sellerUrl)
    if (checkedAffiliate && !affiliatePartners.includes(checkedAffiliate)) {
      affiliatePartners.push(checkedAffiliate)
    }
  }

  const officialHref = keyFactTicket?.sellerUrl ?? officialOffer?.href ?? null
  const officialLink = officialHref
    ? {
        href: officialHref,
        ...ticketSellerLinkCopy({
          href: officialHref,
          sellerName: keyFactTicket?.sellerName
        })
      }
    : null

  if (!hasTicketListings(data)) {
    const ticketState = raceTicketState({
      hasListings: false,
      slug: race.slug,
      seriesSlug: race.series?.slug,
      season: race.season
    })
    const ticket = raceKeyFacts(race, new Date()).ticket
    // A race with checked prices keeps its dated status here, as in key facts.
    if (
      !ticket?.prices &&
      (ticketState.kind === "on_sale" || ticketState.kind === "not_on_sale")
    ) {
      return <TicketsEmptyState raceName={race.name} notice={ticketState} />
    }
    return (
      <TicketsEmptyState
        raceName={race.name}
        officialTicketUrl={officialLink?.href}
        officialLinkLabel={officialLink?.label}
        officialLinkNote={officialLink?.note}
        ticket={ticket}
      />
    )
  }

  const individualTickets = (
    <div className="grid gap-6 lg:grid-cols-3">
      <Suspense fallback={<TicketCardSkeleton />}>
        {filteredTickets?.length ? null : (
          <p className="text-muted-foreground text-sm">
            No listings match this search.
          </p>
        )}
        {filteredTickets?.map((ticket: Ticket, index: number) => (
          <TicketCard
            key={ticket.id}
            ticket={ticket}
            index={index}
            raceDate={race.date}
            checked={checked}
          />
        ))}
      </Suspense>
    </div>
  )

  return (
    <div className="space-y-8">
      <div className="prose prose-gray dark:prose-invert max-w-none">
        <Heading>
          {catalogueAffiliates.length > 0 ? "Tickets" : "Official tickets"}
        </Heading>
        <p>{ticketSectionIntro(race.name, catalogueAffiliates.length > 0)}</p>
      </div>

      {officialLink ? (
        <OfficialTicketLink
          href={officialLink.href}
          label={officialLink.label}
          note={officialLink.note}
        />
      ) : null}

      {affiliatePartners.length > 0 && (
        <AffiliateDisclosure partners={affiliatePartners} />
      )}

      <TicketFilters
        searchQuery={searchQuery}
        selectedType={selectedType}
        onSearchChange={setSearchQuery}
        onTypeChange={setSelectedType}
      />

      {hasPackages ? (
        <Tabs defaultValue="individual">
          <TabsList>
            <TabsTrigger value="individual">Individual Tickets</TabsTrigger>
            <TabsTrigger value="packages">Ticket Packages</TabsTrigger>
          </TabsList>

          <TabsContent value="individual">{individualTickets}</TabsContent>

          <TabsContent value="packages">
            <div className="grid gap-6 lg:grid-cols-2">
              <Suspense fallback={<TicketCardSkeleton />}>
                {packages.map(
                  (
                    package_: SelectTicketPackage & { tickets: any[] },
                    index: number
                  ) => (
                    <PackageCard
                      key={package_.id}
                      package_={package_}
                      index={index}
                    />
                  )
                )}
              </Suspense>
            </div>
          </TabsContent>
        </Tabs>
      ) : (
        individualTickets
      )}
    </div>
  )
}

function TicketFilters({
  searchQuery,
  selectedType,
  onSearchChange,
  onTypeChange
}: {
  searchQuery: string
  selectedType: string
  onSearchChange: (value: string) => void
  onTypeChange: (value: string) => void
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative w-full sm:w-96">
        <Search className="text-muted-foreground absolute left-2 top-2.5 size-4" />
        <Input
          placeholder="Search tickets..."
          className="pl-8"
          value={searchQuery}
          onChange={e => onSearchChange(e.target.value)}
        />
      </div>
      <Select value={selectedType} onValueChange={onTypeChange}>
        <SelectTrigger className="w-full sm:w-[200px]" aria-label="Ticket type">
          <SelectValue placeholder="Filter by type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Types</SelectItem>
          <SelectItem value="general_admission">General Admission</SelectItem>
          <SelectItem value="grandstand">Grandstand</SelectItem>
          <SelectItem value="vip">VIP</SelectItem>
          <SelectItem value="official_store">Official store</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
