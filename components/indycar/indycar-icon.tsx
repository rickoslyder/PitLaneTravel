import {
  Bike,
  Bus,
  Calendar,
  Car,
  Flag,
  Gauge,
  Plane,
  Smartphone,
  SquareParking,
  Tent,
  Ticket,
  TrainFront,
  Users,
  type LucideIcon
} from "lucide-react"
import type { IndyCarIcon } from "@/content/indycar-venues/types"
import { cn } from "@/lib/utils"

const ICONS: Record<IndyCarIcon, LucideIcon> = {
  bike: Bike,
  bus: Bus,
  calendar: Calendar,
  camping: Tent,
  car: Car,
  flag: Flag,
  gauge: Gauge,
  parking: SquareParking,
  plane: Plane,
  rideshare: Smartphone,
  ticket: Ticket,
  train: TrainFront,
  users: Users
}

export function IndyCarIconMark({
  name,
  className
}: {
  name: IndyCarIcon
  className?: string
}) {
  const Icon = ICONS[name]
  return (
    <Icon aria-hidden="true" className={cn("size-4 shrink-0", className)} />
  )
}
