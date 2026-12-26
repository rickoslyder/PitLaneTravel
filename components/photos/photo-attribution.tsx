"use client"

import { Info } from "lucide-react"
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode
} from "react"
import { cn } from "@/lib/utils"
import "@/styles/photo-attribution.css"

const EDGE = 8
const GAP = 4
const HOVER_CLOSE_MS = 150

/**
 * A photograph's credit, behind a small "i" button in a corner of the picture.
 * The full credit (author, licence, source links) is always in the markup and
 * opens on hover, keyboard focus or a tap.
 *
 * Place it inside a `relative` box around the picture and never inside a link:
 * it holds a button and links of its own.
 */
export function PhotoAttribution({
  children,
  html,
  label = "Photo credit",
  corner = "bottom-right",
  className,
  ...rest
}: {
  children?: ReactNode
  /** A pre-built credit line, used when there are no children. */
  html?: string
  label?: string
  corner?: "bottom-right" | "bottom-left" | "top-right" | "top-left"
  className?: string
} & Record<`data-${string}`, string | undefined>) {
  const [pinned, setPinned] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const open = pinned || hovered || focused
  const panelId = useId()
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const closeTimer = useRef<ReturnType<typeof setTimeout>>()
  const ignoreFocus = useRef(false)

  const close = useCallback(() => {
    clearTimeout(closeTimer.current)
    setPinned(false)
    setHovered(false)
    setFocused(false)
  }, [])

  useEffect(() => () => clearTimeout(closeTimer.current), [])

  // The panel sits in the top layer, so no card can clip it. Keep it beside
  // its button and inside the screen.
  useLayoutEffect(() => {
    const panel = panelRef.current
    const button = buttonRef.current
    if (!open || !panel || !button) return
    if (!panel.matches(":popover-open")) panel.showPopover?.()
    const place = () => {
      const anchor = button.getBoundingClientRect()
      const { clientWidth, clientHeight } = document.documentElement
      const width = panel.offsetWidth
      const height = panel.offsetHeight
      const left = Math.max(
        EDGE,
        Math.min(anchor.right - width, clientWidth - width - EDGE)
      )
      const above = anchor.top - height - GAP
      const top =
        above >= EDGE
          ? above
          : Math.min(anchor.bottom + GAP, clientHeight - height - EDGE)
      panel.style.left = `${left}px`
      panel.style.top = `${top}px`
    }
    place()
    window.addEventListener("resize", place)
    window.addEventListener("scroll", place, true)
    return () => {
      window.removeEventListener("resize", place)
      window.removeEventListener("scroll", place, true)
      if (panel.isConnected && panel.matches(":popover-open")) {
        panel.hidePopover?.()
      }
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close()
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return
      close()
      if (rootRef.current?.contains(document.activeElement)) {
        ignoreFocus.current = true
        buttonRef.current?.focus()
        ignoreFocus.current = false
      }
    }
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [open, close])

  return (
    <div
      {...rest}
      ref={rootRef}
      className={cn("photo-attribution", className)}
      data-photo-attribution=""
      data-corner={corner}
      data-state={open ? "open" : "closed"}
      // A card around the photograph may open its page on click.
      onClick={event => event.stopPropagation()}
      onPointerEnter={event => {
        if (event.pointerType !== "mouse") return
        clearTimeout(closeTimer.current)
        setHovered(true)
      }}
      onPointerLeave={event => {
        if (event.pointerType !== "mouse") return
        closeTimer.current = setTimeout(() => setHovered(false), HOVER_CLOSE_MS)
      }}
      onFocus={event => {
        // Keyboard focus opens it; a click or tap is handled by the button.
        if (ignoreFocus.current) return
        if (event.target.matches(":focus-visible")) setFocused(true)
      }}
      onBlur={event => {
        const next = event.relatedTarget
        if (next instanceof Node && event.currentTarget.contains(next)) return
        setFocused(false)
        if (next) setPinned(false)
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        className="photo-attribution-button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          if (pinned) close()
          else setPinned(true)
        }}
      >
        <span className="photo-attribution-face" aria-hidden="true">
          <Info className="size-3.5" />
        </span>
      </button>
      {html !== undefined && children === undefined ? (
        <div
          ref={panelRef}
          id={panelId}
          className="photo-attribution-panel"
          popover="manual"
          data-open={open ? "" : undefined}
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <div
          ref={panelRef}
          id={panelId}
          className="photo-attribution-panel"
          popover="manual"
          data-open={open ? "" : undefined}
        >
          {children}
        </div>
      )}
    </div>
  )
}
