"use client"

import { useEffect, useState } from "react"
import "@/styles/admin.css"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger
} from "@/components/ui/collapsible"
import {
  Home,
  Circle,
  Trophy,
  Plane,
  Bus,
  Star,
  Ticket,
  MessageSquare,
  Users,
  ChevronRight,
  BarChart,
  Settings,
  Flag,
  Map,
  Package,
  Hotel,
  CreditCard,
  Briefcase,
  ChevronDown,
  DollarSign,
  LayoutGrid,
  ClipboardCheck,
  Mail
} from "lucide-react"
import { BrandMark } from "@/components/brand-mark"

interface NavSection {
  title: string
  items: {
    title: string
    href: string
    icon: React.ReactNode
  }[]
}

const sections: NavSection[] = [
  {
    title: "Overview",
    items: [
      {
        title: "Dashboard",
        href: "/admin",
        icon: <Home className="mr-2 size-4" />
      }
    ]
  },
  {
    title: "Race Management",
    items: [
      {
        title: "Races",
        href: "/admin/races",
        icon: <Flag className="mr-2 size-4" />
      },
      {
        title: "Coverage",
        href: "/admin/coverage",
        icon: <LayoutGrid className="mr-2 size-4" />
      },
      {
        title: "Page Quality",
        href: "/admin/page-quality",
        icon: <ClipboardCheck className="mr-2 size-4" />
      },
      {
        title: "Championships",
        href: "/admin/championships",
        icon: <Trophy className="mr-2 size-4" />
      },
      {
        title: "Circuits",
        href: "/admin/circuits",
        icon: <Circle className="mr-2 size-4" />
      },
      {
        title: "Supporting Series",
        href: "/admin/series",
        icon: <Trophy className="mr-2 size-4" />
      }
    ]
  },
  {
    title: "Travel & Activities",
    items: [
      {
        title: "Airports",
        href: "/admin/airports",
        icon: <Plane className="mr-2 size-4" />
      },
      {
        title: "Transport",
        href: "/admin/transport",
        icon: <Bus className="mr-2 size-4" />
      },
      {
        title: "Attractions",
        href: "/admin/attractions",
        icon: <Star className="mr-2 size-4" />
      }
    ]
  },
  {
    title: "Sales & Bookings",
    items: [
      {
        title: "Tickets",
        href: "/admin/tickets",
        icon: <Ticket className="mr-2 size-4" />
      },
      {
        title: "Trips",
        href: "/admin/trips",
        icon: <Briefcase className="mr-2 size-4" />
      },
      {
        title: "Flights",
        href: "/admin/flights",
        icon: <Plane className="mr-2 size-4" />
      }
    ]
  },
  {
    title: "Community",
    items: [
      {
        title: "Reviews & Tips",
        href: "/admin/reviews",
        icon: <MessageSquare className="mr-2 size-4" />
      },
      {
        title: "Meetups",
        href: "/admin/meetups",
        icon: <Users className="mr-2 size-4" />
      }
    ]
  },
  {
    title: "System",
    items: [
      {
        title: "Newsletter",
        href: "/admin/newsletter",
        icon: <Mail className="mr-2 size-4" />
      },
      {
        title: "Users",
        href: "/admin/users",
        icon: <Users className="mr-2 size-4" />
      },
      {
        title: "Exchange Rates",
        href: "/admin/exchange-rates",
        icon: <DollarSign className="mr-2 size-4" />
      }
    ]
  }
]

function AdminNav({
  pathname,
  expandedSections,
  toggleSection,
  className
}: {
  pathname: string
  expandedSections: string[]
  toggleSection: (title: string) => void
  className?: string
}) {
  return (
    <nav aria-label="Admin" className={className}>
      {sections.map(section => (
        <div key={section.title}>
          <Button
            variant="ghost"
            className="h-8 w-full justify-between px-2 py-1.5"
            onClick={() => toggleSection(section.title)}
          >
            <span className="text-xs font-semibold uppercase text-gray-400">
              {section.title}
            </span>
            <ChevronDown
              className={cn(
                "size-4 transition-transform",
                expandedSections.includes(section.title)
                  ? "rotate-0"
                  : "-rotate-90"
              )}
            />
          </Button>

          {expandedSections.includes(section.title) && (
            <div className="ml-2 space-y-0.5">
              {section.items.map(item => (
                <Button
                  key={item.href}
                  variant={pathname === item.href ? "secondary" : "ghost"}
                  className="h-8 w-full justify-start py-1"
                  asChild
                >
                  <Link href={item.href}>
                    {item.icon}
                    {item.title}
                  </Link>
                </Button>
              ))}
            </div>
          )}
        </div>
      ))}
    </nav>
  )
}

export function AdminSidebar() {
  const pathname = usePathname()
  const [expandedSections, setExpandedSections] = useState<string[]>(
    sections.map(s => s.title)
  )
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const toggleSection = (title: string) => {
    setExpandedSections(prev =>
      prev.includes(title) ? prev.filter(t => t !== title) : [...prev, title]
    )
  }

  useEffect(() => {
    setMobileNavOpen(false)
  }, [pathname])

  return (
    <>
      <details
        className="border-b bg-white md:hidden"
        open={mobileNavOpen}
        onToggle={event => setMobileNavOpen(event.currentTarget.open)}
        onKeyDown={event => {
          if (event.key === "Escape") {
            setMobileNavOpen(false)
          }
        }}
      >
        <summary
          className="cursor-pointer px-4 py-3 text-sm font-semibold"
          aria-label="Admin menu"
        >
          Admin menu
        </summary>
        <AdminNav
          pathname={pathname}
          expandedSections={expandedSections}
          toggleSection={toggleSection}
          className="space-y-2 px-3 pb-4"
        />
      </details>

      <aside className="fixed left-0 top-0 z-40 hidden h-screen w-64 border-r bg-white md:block">
        <div className="flex h-full flex-col">
          <div className="flex h-16 items-center border-b px-6">
            <BrandMark />
          </div>
          <div className="flex h-16 items-center border-b px-6">
            <h1 className="text-xl font-bold">Admin Panel</h1>
          </div>
          <AdminNav
            pathname={pathname}
            expandedSections={expandedSections}
            toggleSection={toggleSection}
            className="flex-1 space-y-2 px-3 py-4"
          />
        </div>
      </aside>
    </>
  )
}
