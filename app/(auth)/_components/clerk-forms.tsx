"use client"

import { SignIn, SignUp } from "@clerk/nextjs"
import { dark } from "@clerk/themes"
import { useTheme } from "next-themes"

// The page supplies the title, so Clerk's own card header is hidden.
const elements = { header: { display: "none" } }

export function SignInForm() {
  const { theme } = useTheme()
  return (
    <SignIn
      forceRedirectUrl="/races"
      appearance={{ baseTheme: theme === "dark" ? dark : undefined, elements }}
    />
  )
}

export function SignUpForm() {
  const { theme } = useTheme()
  return (
    <SignUp
      forceRedirectUrl="/races"
      appearance={{ baseTheme: theme === "dark" ? dark : undefined, elements }}
    />
  )
}
