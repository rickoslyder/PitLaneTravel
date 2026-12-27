/*
<ai_context>
This client component provides a theme switcher for the app.
</ai_context>
*/

"use client"

import { cn } from "@/lib/utils"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"
import { ButtonHTMLAttributes, ReactNode, useEffect, useState } from "react"

interface ThemeSwitcherProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children?: ReactNode
}

export const ThemeSwitcher = ({ className, ...props }: ThemeSwitcherProps) => {
  const { setTheme, theme } = useTheme()
  // The server can't know the stored theme, so the first client render
  // matches the server (light icon) and the real theme shows after mount.
  // Reading it during hydration made dark-mode pages fail to hydrate.
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const isDark = mounted && theme === "dark"

  const handleChange = (next: "dark" | "light") => {
    localStorage.setItem("theme", next)
    setTheme(next)
  }

  return (
    <button
      {...props}
      type="button"
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center hover:cursor-pointer hover:opacity-50",
        className
      )}
      aria-pressed={isDark}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={() => handleChange(isDark ? "light" : "dark")}
    >
      {isDark ? (
        <Moon aria-hidden="true" className="size-6" />
      ) : (
        <Sun aria-hidden="true" className="size-6" />
      )}
    </button>
  )
}
