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
import { ticketSellerHost } from "./ticket-presentation"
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
import { officialTicketStatusEntry } from "@/lib/public-ticket-status"
import {
  buildRaceTickets,
  type RaceTickets,
  type TicketRowInput
} from "@/lib/race-tickets-view-model"
import {
  ClosedSellerLines,
  GiftBlock,
  HowToGetTickets,
  SellerButton,
  SellerTierGrid,
  TicketsStatusLine,
  availableTiers
} from "./race-tickets-panels"

type Ticket = SelectTicket & { features: any[]; currentPrice: any }

const EMPTY_TICKETS: TicketData = { tickets: [], packages: [] }

export function TicketSection({
  race,
  tickets = EMPTY_TICKETS,
  embedded = false,
  hideAffiliateDisclosure = false
}: {
  race: RaceWithDetails
  tickets?: TicketData
  /** Inside a page section that already has its own heading. */
  embedded?: boolean
  /** The page shows one disclosure elsewhere that already names these partners. */
  hideAffiliateDisclosure?: boolean
}) {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedType, setSelectedType] = useState<string>("all")
  const data = tickets

  const filteredTickets = data?.tickets?.filter((ticket: Ticket) => {
    if ((data?.tickets?.length ?? 0) < 7) return true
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
  // A row a newer check replaces becomes the checked seller, not a second card.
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

  const rows: TicketRowInput[] = (data?.tickets ?? [])
    .filter(ticket => !checkedApplies(ticket))
    .map(ticket => ({
      id: ticket.id,
      title: ticket.title,
      description: ticket.description,
      ticketType: ticket.ticketType,
      seatingDetails: ticket.seatingDetails,
      availability: ticket.availability,
      daysIncluded: ticket.daysIncluded,
      isChildTicket: ticket.isChildTicket,
      resellerUrl: ticket.resellerUrl,
      currentPrice: ticket.currentPrice
    }))
  const raceTickets = buildRaceTickets({
    race: {
      slug: race.slug,
      name: race.name,
      date: race.date,
      status: race.status,
      weekend_start: race.weekend_start,
      weekend_end: race.weekend_end,
      circuit: race.circuit
    },
    rows,
    checked: finished ? null : (officialTicketStatusEntry(race.slug) ?? null),
    storeOffer: officialOffer
      ? { href: officialOffer.href, label: officialOffer.label }
      : null,
    finished
  })
  // A row that a newer check replaces is still a closed seller, not hidden.
  if (checked && raceTickets.primary) {
    for (const ticket of filteredTickets ?? []) {
      if (!checkedApplies(ticket)) continue
      const host = ticketSellerHost(ticket.resellerUrl)
      if (
        host &&
        host !== raceTickets.primary.finalDomain &&
        !raceTickets.closedSellers.some(item => item.line.includes(host))
      ) {
        const mapped = buildRaceTickets({
          race: { name: race.name, date: race.date },
          rows: [
            {
              id: ticket.id,
              title: ticket.title,
              availability: ticket.availability,
              resellerUrl: ticket.resellerUrl
            }
          ]
        })
        const closed = mapped.sellers[0]
        if (
          closed &&
          closed.status !== "on_sale" &&
          closed.status !== "limited"
        ) {
          raceTickets.closedSellers.push({
            displayName: closed.displayName,
            line: `${closed.displayName}: closed (checked ${checked.checkedOnLabel.replace(/^checked /, "")})`
          })
        }
      }
    }
  }

  const checkedSeller = raceTickets.sellers.find(item =>
    item.id.startsWith("checked-")
  )
  // With no stored rows, the seller guide names the seller, as it always has.
  const guideNotice = hasTicketListings(data)
    ? null
    : raceTicketState({
        hasListings: false,
        slug: race.slug,
        seriesSlug: race.series?.slug,
        season: race.season
      })
  const sellerSentence =
    guideNotice?.kind === "on_sale" ? guideNotice.message : null
  const showFilters = (data?.tickets?.length ?? 0) >= 7
  const keyFact = finished ? null : ticketKeyFact(race.slug)

  if (!hasTicketListings(data) && !checkedSeller) {
    const ticketState = raceTicketState({
      hasListings: false,
      slug: race.slug,
      seriesSlug: race.series?.slug,
      season: race.season
    })
    const ticket = raceKeyFacts(race, new Date()).ticket
    // A race with checked prices keeps its dated status here, as in key facts.
    // "seller" names who sells a NASCAR weekend's tickets, as the hero does.
    if (
      !ticket?.prices &&
      (ticketState.kind === "on_sale" ||
        ticketState.kind === "not_on_sale" ||
        ticketState.kind === "seller")
    ) {
      return (
        <div className="space-y-8" data-race-tickets="empty">
          <TicketsEmptyState raceName={race.name} notice={ticketState} />
          {embedded ? null : <GiftBlock cells={raceTickets.gift} />}
        </div>
      )
    }
    return (
      <div className="space-y-8" data-race-tickets="empty">
        <TicketsEmptyState
          raceName={race.name}
          officialTicketUrl={officialLink?.href}
          officialLinkLabel={officialLink?.label}
          officialLinkNote={officialLink?.note}
          ticket={ticket}
        />
        {embedded ? null : <GiftBlock cells={raceTickets.gift} />}
      </div>
    )
  }

  // The one red button: a row card when the featured offer is a row, the
  // checked seller's featured tier otherwise.
  const featuredRowId = raceTickets.featuredProductId?.startsWith("row-")
    ? Number(raceTickets.featuredProductId.slice(4))
    : null
  const disclosureFor = (ticketId: number) =>
    raceTickets.sellers
      .flatMap(item => item.products.map(product => [item, product] as const))
      .find(([, product]) => product.ticketId === ticketId)?.[0].disclosure ??
    null

  // Every stored row keeps its card. A row a newer check replaces shows the
  // checked seller's link inside its card.
  const allCards: Ticket[] = filteredTickets ?? []
  const individualTickets = (
    <div className="grid gap-6 lg:grid-cols-3">
      <Suspense fallback={<TicketCardSkeleton />}>
        {allCards.length ? null : (
          <p className="text-muted-foreground text-sm">
            No listings match this search.
          </p>
        )}
        {allCards.map((ticket: Ticket, index: number) => (
          <TicketCard
            key={ticket.id}
            ticket={ticket}
            index={index}
            raceDate={race.date}
            checked={checked}
            featured={
              raceTickets.state === "buy_now" && featuredRowId === ticket.id
            }
            disclosure={
              disclosureFor(ticket.id) ??
              (checkedApplies(ticket)
                ? (checkedSeller?.disclosure ?? null)
                : null)
            }
          />
        ))}
      </Suspense>
    </div>
  )

  const cardsBlock =
    allCards.length === 0 && !hasPackages ? null : hasPackages ? (
      <Tabs defaultValue="individual">
        <TabsList>
          <TabsTrigger value="individual">Individual Tickets</TabsTrigger>
          <TabsTrigger value="packages">Ticket Packages</TabsTrigger>
        </TabsList>

        <TabsContent value="individual">
          {allCards.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              The tickets on sale are listed above.
            </p>
          ) : (
            individualTickets
          )}
        </TabsContent>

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
    )

  if (embedded) {
    return (
      <div className="space-y-8" data-race-tickets={raceTickets.state}>
        {!hideAffiliateDisclosure && affiliatePartners.length > 0 && (
          <AffiliateDisclosure partners={affiliatePartners} />
        )}
        {cardsBlock}
      </div>
    )
  }

  const buyNow = raceTickets.state === "buy_now"
  const primary = raceTickets.primary
  // Row sellers show their offers as cards below. Only a checked seller's
  // price lines need tier cards of their own.
  const tierSeller =
    primary &&
    primary.id.startsWith("checked-") &&
    availableTiers(primary).length > 0
      ? primary
      : null
  const lonePrimary =
    buyNow && primary && primary.id.startsWith("checked-") && !tierSeller
      ? primary
      : null

  return (
    <div className="space-y-8" data-race-tickets={raceTickets.state}>
      <TicketsStatusLine
        tickets={raceTickets}
        sellerSentence={sellerSentence}
        dated={keyFact ? `${keyFact.label} (${keyFact.checkedOnLabel})` : null}
      />
      <p className="rg-small max-w-[70ch]">
        {ticketSectionIntro(race.name, catalogueAffiliates.length > 0)}
      </p>
      <ClosedSellerLines tickets={raceTickets} />

      {buyNow ? null : (
        <HowToGetTickets tickets={raceTickets} raceName={race.name} />
      )}
      {tierSeller ? (
        <SellerTierGrid
          seller={tierSeller}
          featuredProductId={raceTickets.featuredProductId}
        />
      ) : null}
      {lonePrimary ? <SellerButton seller={lonePrimary} buy /> : null}

      {!hideAffiliateDisclosure && affiliatePartners.length > 0 && (
        <AffiliateDisclosure partners={affiliatePartners} />
      )}

      {showFilters ? (
        <TicketFilters
          searchQuery={searchQuery}
          selectedType={selectedType}
          onSearchChange={setSearchQuery}
          onTypeChange={setSelectedType}
        />
      ) : null}

      {cardsBlock}

      <GiftBlock cells={raceTickets.gift} />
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
