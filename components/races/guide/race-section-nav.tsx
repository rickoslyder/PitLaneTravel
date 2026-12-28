"use client"

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent
} from "react"
import { Ticket } from "lucide-react"
import { RACE_TAB_EVENT } from "@/lib/race-tab-event"
import { isScrolledFromTop } from "@/lib/scroll-signals"
import {
  canonicalGuideId,
  resolveGuideTarget,
  type RaceGuideNavItem
} from "./race-guide-sections"
import {
  activeSectionId,
  chipRowFades,
  chipRowScrollTarget,
  isAtDocumentBottom,
  nextHeaderHidden,
  readingLine,
  readingRootMargin,
  stickyOffset
} from "./race-nav-math"
import "@/styles/race-guide.css"

const NAV_HEIGHT = 52
const PHONE_QUERY = "(max-width: 639px)"
const DEFAULT_HEADER = 64

type RaceSectionNavProps = {
  items: readonly RaceGuideNavItem[]
  /** The red button on the right of the nav, on a desktop, in the buy-now state only. */
  cta?: { href: string; label: string } | null
  /** Extra attributes for the nav element, such as a test hook. */
  navAttributes?: Record<string, string>
}

function siteHeaderHeight(): number {
  const header = document.querySelector<HTMLElement>("[data-site-header]")
  return header?.offsetHeight || DEFAULT_HEADER
}

/**
 * The sticky "On this page" chips under the site header. One implementation
 * for every race page, the IndyCar guide included.
 *
 * - The chip of the section being read is marked `aria-current`. A pixel
 *   reading line decides which one, and it is rebuilt on resize.
 * - Above the first section the first chip is active and the row is at 0.
 * - On a phone the site header hides while reading down and returns on the
 *   way up, and the nav takes its place at the top.
 * - A click scrolls, pushes the hash, and moves focus to the section heading.
 */
export function RaceSectionNav({
  items,
  cta = null,
  navAttributes
}: RaceSectionNavProps) {
  const [active, setActive] = useState(items[0]?.id)
  const [fades, setFades] = useState({ start: false, end: false })
  const [ctaVisible, setCtaVisible] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const row = useRef<HTMLUListElement>(null)
  const dragging = useRef(false)
  const locked = useRef(false)
  const headerHidden = useRef(false)
  const unlockTimer = useRef(0)
  const ids = items.map(item => item.id).join("|")
  // Every section a link may point at: a chip's own and the ones it covers.
  const targets = items
    .flatMap(item => [item.id, ...(item.also ?? [])])
    .join("|")
  const itemsRef = useRef(items)
  itemsRef.current = items

  const offset = useCallback(
    () =>
      stickyOffset({
        navHeight: NAV_HEIGHT,
        headerHeight: siteHeaderHeight(),
        headerHidden: headerHidden.current
      }),
    []
  )

  const publishOffset = useCallback(() => {
    const root = document.documentElement
    const phone = window.matchMedia(PHONE_QUERY).matches
    const hidden = phone && headerHidden.current
    if (hidden) root.setAttribute("data-race-header", "hidden")
    else root.removeAttribute("data-race-header")
    root.style.setProperty(
      "--race-nav-top",
      hidden ? "0px" : "var(--site-header-height)"
    )
    root.style.setProperty("--race-sticky-offset", `${offset()}px`)
  }, [offset])

  const computeActive = useCallback(() => {
    const sections = ids
      .split("|")
      .filter(Boolean)
      .map(id => ({
        id,
        el: document.getElementById(id)
      }))
      .filter((section): section is { id: string; el: HTMLElement } =>
        Boolean(section.el)
      )
      .map(section => ({
        id: section.id,
        top: section.el.getBoundingClientRect().top
      }))
    const next = activeSectionId({
      sections,
      readY: readingLine(window.innerHeight, offset()),
      atBottom: isAtDocumentBottom({
        scrollY: window.scrollY,
        innerHeight: window.innerHeight,
        scrollHeight: document.documentElement.scrollHeight
      })
    })
    if (next) setActive(previous => (previous === next ? previous : next))
  }, [ids, offset])

  /** Scroll to a section, the way a click does. */
  const goTo = useCallback(
    (id: string, options: { smooth: boolean; push: boolean }) => {
      const section = document.getElementById(id)
      if (!section) return
      const phone = window.matchMedia(PHONE_QUERY).matches
      const top = section.getBoundingClientRect().top + window.scrollY
      // Going down hides the phone header, going up shows it. Settle that
      // first so the landing spot is worked out with the final offset.
      if (phone) headerHidden.current = top > window.scrollY
      publishOffset()
      locked.current = true
      // A scroll that never moves (already there) still lets go.
      window.clearTimeout(unlockTimer.current)
      unlockTimer.current = window.setTimeout(() => {
        locked.current = false
      }, 1500)
      // A section without a chip marks the chip that covers it.
      setActive(
        itemsRef.current.find(item => item.also?.includes(id))?.id ?? id
      )
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
      window.scrollTo({
        top: Math.max(0, top - offset() - 16),
        behavior: options.smooth && !reduce ? "smooth" : "auto"
      })
      if (options.push && window.location.hash !== `#${id}`) {
        window.history.pushState(null, "", `#${id}`)
      }
      section.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true })
    },
    [offset, publishOffset]
  )

  // Page offset, reading line, header hiding and the nav's own state.
  useEffect(() => {
    let frame = 0
    let previousY = window.scrollY
    let release = 0
    let observer: IntersectionObserver | null = null

    const observe = () => {
      observer?.disconnect()
      if (typeof IntersectionObserver === "undefined") return
      observer = new IntersectionObserver(
        () => {
          if (!locked.current) computeActive()
        },
        { rootMargin: readingRootMargin(window.innerHeight, offset()) }
      )
      for (const id of ids.split("|")) {
        const section = document.getElementById(id)
        if (section) observer.observe(section)
      }
    }

    const update = () => {
      frame = 0
      const phone = window.matchMedia(PHONE_QUERY).matches
      if (!locked.current) {
        headerHidden.current = nextHeaderHidden({
          previousY,
          currentY: window.scrollY,
          hidden: headerHidden.current,
          isPhone: phone
        })
        publishOffset()
        computeActive()
      }
      previousY = window.scrollY
    }

    const onScroll = () => {
      if (locked.current) {
        window.clearTimeout(release)
        release = window.setTimeout(() => {
          window.clearTimeout(unlockTimer.current)
          locked.current = false
          previousY = window.scrollY
          computeActive()
        }, 160)
        return
      }
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    const onResize = () => {
      publishOffset()
      observe()
      computeActive()
    }

    publishOffset()
    observe()
    computeActive()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onResize)
    window.addEventListener("scrollend", onScroll)
    return () => {
      observer?.disconnect()
      window.cancelAnimationFrame(frame)
      window.clearTimeout(release)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onResize)
      window.removeEventListener("scrollend", onScroll)
      const root = document.documentElement
      root.removeAttribute("data-race-header")
      root.style.removeProperty("--race-nav-top")
      root.style.removeProperty("--race-sticky-offset")
    }
  }, [ids, computeActive, offset, publishOffset])

  // Deep links: ?tab=, #getting-there and the other old anchors.
  useEffect(() => {
    const available = targets.split("|").filter(Boolean)
    const params = new URLSearchParams(window.location.search)
    const tab = params.get("tab")
    const target = resolveGuideTarget({
      tab,
      hash: window.location.hash,
      available
    })
    if (target) {
      // After layout and the sticky offsets are published.
      const frame = window.requestAnimationFrame(() => {
        if (tab) {
          params.delete("tab")
          const query = params.toString()
          window.history.replaceState(
            window.history.state,
            "",
            `${window.location.pathname}${query ? `?${query}` : ""}#${target}`
          )
        }
        goTo(target, { smooth: false, push: false })
      })
      return () => window.cancelAnimationFrame(frame)
    }
  }, [targets, goTo])

  // Same-page links (hero buttons, "Where to sit") and the old tab event.
  useEffect(() => {
    const available = targets.split("|").filter(Boolean)
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return
      const link = (event.target as Element | null)?.closest?.("a[href^='#']")
      if (!link || link.closest("[data-race-jump-nav]")) return
      const target = resolveGuideTarget({
        hash: link.getAttribute("href"),
        available
      })
      if (!target) return
      event.preventDefault()
      goTo(target, { smooth: true, push: true })
    }
    const onTab = (event: Event) => {
      const tab = (event as CustomEvent<string>).detail
      const target = resolveGuideTarget({ tab, available })
      if (target) goTo(target, { smooth: true, push: false })
    }
    document.addEventListener("click", onClick)
    window.addEventListener(RACE_TAB_EVENT, onTab)
    return () => {
      document.removeEventListener("click", onClick)
      window.removeEventListener(RACE_TAB_EVENT, onTab)
    }
  }, [targets, goTo])

  // The active chip is kept wholly in view, by scrolling the row and never the
  // page, and never while the reader is dragging the row. Fonts arriving and
  // the screen turning both change what fits, so those check again.
  const revealActiveChip = useCallback(() => {
    const list = row.current
    if (!list || dragging.current) return
    const chip = list.querySelector<HTMLElement>('[aria-current="true"]')
    if (!chip) return
    const target = chipRowScrollTarget({
      scrollLeft: list.scrollLeft,
      rowWidth: list.clientWidth,
      chipLeft: chip.offsetLeft - list.offsetLeft,
      chipWidth: chip.offsetWidth,
      isFirst: chip.getAttribute("href") === `#${itemsRef.current[0]?.id}`
    })
    if (target !== null) list.scrollLeft = target
  }, [])

  useEffect(() => {
    revealActiveChip()
  }, [active, items, revealActiveChip])

  useEffect(() => {
    void document.fonts?.ready.then(revealActiveChip)
    window.addEventListener("resize", revealActiveChip)
    return () => window.removeEventListener("resize", revealActiveChip)
  }, [revealActiveChip])

  // The edge fades follow whichever side of the row overflows.
  useEffect(() => {
    const list = row.current
    if (!list) return
    const measure = () =>
      setFades(previous => {
        const next = chipRowFades({
          scrollLeft: list.scrollLeft,
          clientWidth: list.clientWidth,
          scrollWidth: list.scrollWidth
        })
        return previous.start === next.start && previous.end === next.end
          ? previous
          : next
      })
    measure()
    list.addEventListener("scroll", measure, { passive: true })
    window.addEventListener("resize", measure)
    // Chips change width when the fonts arrive, so measure again then.
    const resizeObserver =
      typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure)
    resizeObserver?.observe(list)
    void document.fonts?.ready.then(measure)
    const startDrag = () => {
      dragging.current = true
    }
    const endDrag = () => {
      window.setTimeout(() => {
        dragging.current = false
      }, 200)
    }
    list.addEventListener("pointerdown", startDrag)
    list.addEventListener("touchstart", startDrag, { passive: true })
    window.addEventListener("pointerup", endDrag)
    window.addEventListener("touchend", endDrag)
    window.addEventListener("pointercancel", endDrag)
    return () => {
      list.removeEventListener("scroll", measure)
      window.removeEventListener("resize", measure)
      resizeObserver?.disconnect()
      list.removeEventListener("pointerdown", startDrag)
      list.removeEventListener("touchstart", startDrag)
      window.removeEventListener("pointerup", endDrag)
      window.removeEventListener("touchend", endDrag)
      window.removeEventListener("pointercancel", endDrag)
    }
  }, [ids])

  // A soft shadow once the page leaves the top, as the old tab bar had.
  useEffect(() => {
    const update = () => setScrolled(isScrolledFromTop(window.scrollY))
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])

  // The sticky red button shows only while no red buy button is on screen.
  useEffect(() => {
    if (!cta || typeof IntersectionObserver === "undefined") return
    const visible = new Set<Element>()
    let observer: IntersectionObserver | null = null
    const start = () => {
      observer?.disconnect()
      visible.clear()
      observer = new IntersectionObserver(
        entries => {
          for (const entry of entries) {
            if (entry.isIntersecting) visible.add(entry.target)
            else visible.delete(entry.target)
          }
          setCtaVisible(visible.size === 0)
        },
        { rootMargin: `-${offset()}px 0px 0px 0px` }
      )
      // Every red buy button counts, marked or not; the sticky one does not.
      const buttons = document.querySelectorAll(
        "[data-race-buy], .rg-btn-cta:not([data-race-sticky-cta])"
      )
      buttons.forEach(button => observer?.observe(button))
      if (buttons.length === 0) setCtaVisible(false)
    }
    start()
    window.addEventListener("resize", start)
    return () => {
      observer?.disconnect()
      window.removeEventListener("resize", start)
    }
  }, [cta, offset])

  const onChipClick = (
    event: ReactMouseEvent<HTMLAnchorElement>,
    id: string
  ) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    goTo(canonicalGuideId(id) ?? id, { smooth: true, push: true })
  }

  return (
    <nav
      aria-label="On this page"
      data-race-jump-nav=""
      className={scrolled ? "rg-jump shadow-md" : "rg-jump"}
      {...navAttributes}
    >
      <div className="rg-jump-inner">
        <div
          className="rg-jump-scroll"
          data-fade-start={fades.start ? "" : undefined}
          data-fade-end={fades.end ? "" : undefined}
        >
          <ul ref={row}>
            {items.map(item => (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={active === item.id ? "true" : undefined}
                  onClick={event => onChipClick(event, item.id)}
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        {cta ? (
          <div className="rg-jump-cta" hidden={!ctaVisible}>
            <a
              href={cta.href}
              className="rg-btn rg-btn-cta"
              data-race-sticky-cta=""
              aria-label={cta.label}
            >
              <Ticket aria-hidden="true" />
              <span>{cta.label}</span>
            </a>
          </div>
        ) : null}
      </div>
    </nav>
  )
}
