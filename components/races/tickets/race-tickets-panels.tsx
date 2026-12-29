import {
  Check,
  ChevronDown,
  Clock,
  Hourglass,
  X,
  type LucideIcon
} from "lucide-react"
import { MoreDisclosure } from "@/components/races/guide/more-disclosure"
import { formatIsoCalendarDay } from "@/lib/race-datetime"
import { cn } from "@/lib/utils"
import { passNote } from "@/lib/ticket-coverage"
import {
  sellerRef,
  type GiftCell,
  type OfferStatus,
  type RaceTickets,
  type SellerAction,
  type TicketProduct,
  type TicketSeller
} from "@/lib/race-tickets-view-model"
import "@/styles/race-guide.css"

/** The four chip states the design has. Waitlist and unknown read as not on sale. */
const CHIP: Record<
  OfferStatus,
  {
    state: "on-sale" | "limited" | "sold-out" | "not-on-sale"
    label: string
    Icon: LucideIcon
  }
> = {
  on_sale: { state: "on-sale", label: "On sale", Icon: Check },
  limited: { state: "limited", label: "Limited", Icon: Clock },
  sold_out: { state: "sold-out", label: "Sold out", Icon: X },
  not_on_sale: {
    state: "not-on-sale",
    label: "Not on sale yet",
    Icon: Hourglass
  },
  waitlist: { state: "not-on-sale", label: "Waitlist", Icon: Hourglass },
  unknown: {
    state: "not-on-sale",
    label: "Status not checked",
    Icon: Hourglass
  }
}

/** A status as an icon and a word. Every pair clears 4.5:1 in light and dark. */
export function OfferStatusChip({
  status,
  label,
  className,
  decorative = false
}: {
  status: OfferStatus
  label?: string
  className?: string
  /** A sentence beside the chip already says it, so screen readers skip it. */
  decorative?: boolean
}) {
  const chip = CHIP[status]
  return (
    <span
      className={cn("rg-status", className)}
      data-state={chip.state}
      data-offer-status={status}
      aria-hidden={decorative ? "true" : undefined}
    >
      <chip.Icon aria-hidden="true" />
      {label ?? chip.label}
    </span>
  )
}

export function sellerButtonLabel(
  action: SellerAction,
  displayName: string
): string {
  switch (action) {
    case "buy":
      return `Buy from ${sellerRef(displayName)}`
    case "register":
      return `Register interest with ${sellerRef(displayName)}`
    case "waitlist":
      return "Join official waitlist"
    case "details":
      return "Official ticket page"
  }
}

/**
 * A seller's button and the line that always sits beside it. Red only when it
 * is the live buy button of the featured offer; every other state is ink.
 */
export function SellerButton({
  seller,
  buy = false,
  where = "tickets"
}: {
  seller: TicketSeller
  /** This is the red buy-now button of the section. */
  buy?: boolean
  where?: "tickets" | "hero"
}) {
  if (!seller.href) return null
  const live = buy && seller.action === "buy"
  return (
    <div className="space-y-2" data-seller-button={seller.id}>
      <a
        href={seller.href}
        target="_blank"
        rel={seller.rel}
        className={cn("rg-btn", live ? "rg-btn-cta" : "rg-btn-ink")}
        data-race-buy={live ? where : undefined}
        data-seller-kind={seller.kind}
      >
        {sellerButtonLabel(seller.action, seller.displayName)}
      </a>
      <p className="rg-disc" data-seller-disclosure="">
        {seller.disclosure}
      </p>
    </div>
  )
}

/** One quiet line for each seller that is closed while another is on sale. */
export function ClosedSellerLines({ tickets }: { tickets: RaceTickets }) {
  if (tickets.closedSellers.length === 0) return null
  return (
    <ul className="rg-seller-quiet" data-closed-sellers="">
      {tickets.closedSellers.map(item => (
        <li key={item.displayName}>{item.line}</li>
      ))}
    </ul>
  )
}

/** The words that open the section: the status, the from price, and when it was checked. */
export function TicketsStatusLine({
  tickets,
  dated = null,
  sellerSentence = null
}: {
  /** The sentence the seller guide words for this race, such as "On sale at Formula E". */
  sellerSentence?: string | null
  tickets: RaceTickets
  /** The dated status line from the checked record, such as "On sale since June 16, 2026 (checked December 7, 2026)". */
  dated?: string | null
}) {
  const lead = tickets.primary ?? tickets.sellers[0] ?? null
  const status: OfferStatus = lead
    ? lead.status
    : tickets.status === "sold_out"
      ? "sold_out"
      : "unknown"
  const sentence =
    tickets.state === "buy_now" && tickets.primary
      ? (sellerSentence ??
        (tickets.onSaleDate
          ? `On sale from ${formatIsoCalendarDay(tickets.onSaleDate)} at ${tickets.primary.displayName}`
          : `On sale at ${tickets.primary.displayName}`))
      : null
  return (
    <div className="space-y-2" data-tickets-status={tickets.state}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        {lead ? (
          <OfferStatusChip status={status} decorative={Boolean(sentence)} />
        ) : null}
        {tickets.from ? (
          <p className="m-0 text-base font-semibold" data-tickets-from="">
            {tickets.from.pass
              ? `${tickets.from.pass.charAt(0).toUpperCase()}${tickets.from.pass.slice(1)} from`
              : "From"}{" "}
            {tickets.from.text.replace(/^from\s+/i, "")}
          </p>
        ) : null}
      </div>
      {sentence ? <p className="m-0 text-base">{sentence}</p> : null}
      {dated ? (
        <p className="rg-small m-0" data-tickets-checked="">
          {dated}
        </p>
      ) : tickets.checkedAt ? (
        <p className="rg-small m-0" data-tickets-checked="">
          Checked {formatIsoCalendarDay(tickets.checkedAt)}
        </p>
      ) : null}
    </div>
  )
}

/** What to do when nothing can be bought yet. Never assumes last year's window. */
export function HowToGetTickets({
  tickets,
  raceName
}: {
  tickets: RaceTickets
  raceName: string
}) {
  const sellers = tickets.sellers.filter(seller => seller.href)
  const sentence = (() => {
    switch (tickets.state) {
      case "waitlist":
        return `${raceName} tickets are on a waitlist. Join it at the official seller and they will tell you when sales open.`
      case "sold_out":
        return `${raceName} is sold out at the official seller. Its page lists any returns or resale it offers.`
      case "not_on_sale":
        return tickets.onSaleDate
          ? `Tickets go on sale ${formatIsoCalendarDay(tickets.onSaleDate)}. Register with the official seller to hear first.`
          : "Not on general sale yet. The organiser has not announced a date we can check, so register with the official seller to hear first."
      default:
        return "Tickets aren't listed yet. Check back closer to race weekend."
    }
  })()
  return (
    <div className="rg-howto" data-ticket-howto={tickets.state}>
      <div>
        <p className="rg-eyebrow">How to get tickets</p>
        <p className="m-0 mt-2 max-w-[60ch] text-base">{sentence}</p>
      </div>
      {sellers.length > 0 ? (
        <div>
          {sellers.map(seller => (
            <SellerButton key={seller.id} seller={seller} />
          ))}
        </div>
      ) : null}
    </div>
  )
}

/** What it costs and who you pay stay in view; the rest is counted below. */
const VISIBLE_GIFT_CELLS = 2

function giftCell(cell: GiftCell) {
  return (
    <div
      key={cell.key}
      data-gift-cell={cell.key}
      data-unknown={cell.unknown ? "" : undefined}
    >
      <dt>{cell.label}</dt>
      <dd>
        {cell.text}
        {cell.link ? (
          <a className="rg-gift-link" href={cell.link.href}>
            {cell.link.label}
          </a>
        ) : null}
      </dd>
    </div>
  )
}

/** "Buying as a gift": six cells, always rendered, each saying when it does not know. */
export function GiftBlock({ cells }: { cells: readonly GiftCell[] }) {
  return (
    <section className="rg-gift" aria-labelledby="gift-heading" data-gift="">
      <div className="rg-gift-head">
        <p className="rg-eyebrow">Before you pay</p>
        <h3 id="gift-heading" className="rg-gift-title">
          Buying as a gift
        </h3>
      </div>
      <div className="min-w-0">
        <dl>{cells.slice(0, VISIBLE_GIFT_CELLS).map(giftCell)}</dl>
        {cells.length > VISIBLE_GIFT_CELLS ? (
          <MoreDisclosure
            label="more answers"
            summary={`Show ${cells.length - VISIBLE_GIFT_CELLS} more answers: ${cells
              .slice(VISIBLE_GIFT_CELLS)
              .map(cell => cell.label.toLowerCase())
              .join(", ")}`}
            name="gift-more"
          >
            <dl>{cells.slice(VISIBLE_GIFT_CELLS).map(giftCell)}</dl>
          </MoreDisclosure>
        ) : null}
      </div>
    </section>
  )
}

const live = (status: OfferStatus) =>
  status === "on_sale" || status === "limited"

/** The race-day admission products of a seller that can be bought now. */
export function availableTiers(seller: TicketSeller): TicketProduct[] {
  return seller.products.filter(
    product =>
      product.kind === "admission" &&
      product.admitsRaceDay &&
      live(product.status)
  )
}

/** Everything else the seller lists: add-ons, other days, sold-out tiers. */
export function otherProducts(seller: TicketSeller): TicketProduct[] {
  const tiers = new Set(availableTiers(seller).map(product => product.id))
  return seller.products.filter(product => !tiers.has(product.id))
}

/**
 * Tier cards for one seller's price lines. The featured card holds the red
 * button; a sold-out tier is never featured. The other products sit behind a
 * labelled count.
 */
/** Tier cards in view before "Show all N ticket types". */
const VISIBLE_TIERS = 3

export function SellerTierGrid({
  seller,
  featuredProductId
}: {
  seller: TicketSeller
  featuredProductId: string | null
}) {
  const tiers = availableTiers(seller)
  const others = otherProducts(seller)
  if (tiers.length === 0 && others.length === 0) return null
  // The featured card (it holds the buy button) comes first, then the order
  // the seller lists; three cards stay in view and the rest are counted.
  const ordered = [
    ...tiers.filter(product => product.id === featuredProductId),
    ...tiers.filter(product => product.id !== featuredProductId)
  ]
  const visibleTiers = ordered.slice(0, VISIBLE_TIERS)
  const extraTiers = ordered.slice(VISIBLE_TIERS)
  const renderTier = (product: TicketProduct) => {
    const featured = product.id === featuredProductId
    return (
      <article
        key={product.id}
        className="rg-tier"
        data-featured={featured ? "" : undefined}
        data-product-id={product.id}
      >
        {featured ? <p className="rg-tag">Best available</p> : null}
        <h3 className="rg-h3">{product.name}</h3>
        {passNote(product.name, product.coverage) ? (
          <p className="rg-disc" data-pass="">
            {passNote(product.name, product.coverage)}
          </p>
        ) : null}
        {product.priceText ? (
          <p className="rg-price">
            <strong className="text-2xl font-bold">
              {product.priceIsFrom ? "From " : ""}
              {product.priceText}
            </strong>
          </p>
        ) : null}
        <p className="rg-disc">{product.fee}</p>
        <div className="rg-tier-foot">
          <OfferStatusChip status={product.status} />
          {featured ? <SellerButton seller={seller} buy /> : null}
        </div>
      </article>
    )
  }
  return (
    <div className="space-y-6" data-seller-tiers={seller.id}>
      {tiers.length > 0 ? (
        <>
          <div
            className="rg-tiers"
            data-count={Math.min(visibleTiers.length, 6)}
          >
            {visibleTiers.map(renderTier)}
          </div>
          {extraTiers.length > 0 ? (
            <MoreDisclosure
              label="ticket types"
              count={tiers.length}
              name="more-tiers"
            >
              <div
                className="rg-tiers"
                data-count={Math.min(extraTiers.length, 6)}
              >
                {extraTiers.map(renderTier)}
              </div>
            </MoreDisclosure>
          ) : null}
        </>
      ) : null}
      {tiers.length === 0 && seller.href && live(seller.status) ? (
        <SellerButton seller={seller} buy />
      ) : null}
      {others.length > 0 ? (
        <details className="rg-more" data-more-products="">
          <summary>
            <span>More entry options {others.length}</span>
            <ChevronDown aria-hidden="true" />
          </summary>
          <div>
            <ul className="m-0 grid list-none gap-2 p-0">
              {others.map(product => (
                <li
                  key={product.id}
                  className="flex min-h-14 flex-wrap items-center justify-between gap-x-4 gap-y-1"
                >
                  <span>
                    {product.name}
                    {passNote(product.name, product.coverage)
                      ? ` (${passNote(product.name, product.coverage)})`
                      : null}
                  </span>
                  <span className="flex items-center gap-3">
                    {product.priceText ? (
                      <strong>{product.priceText}</strong>
                    ) : null}
                    <OfferStatusChip status={product.status} />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </details>
      ) : null}
    </div>
  )
}
