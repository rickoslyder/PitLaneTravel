"use client"

import { SignIn, SignUp, useAuth } from "@clerk/nextjs"
import { dark } from "@clerk/themes"
import { useTheme } from "next-themes"
import { useEffect } from "react"
import { watchAuthIntent, type AuthIntent } from "@/lib/analytics/auth-intent"

// The page supplies the title, so Clerk's own card header is hidden.
const elements = { header: { display: "none" } }

/**
 * Marks that a visitor who is signed out started this form, so the identity
 * component can send "login completed" / "sign up completed" once Clerk
 * reports a user. Nothing is written for an already signed-in visitor, and
 * a visitor who grants analytics consent while on the form is marked then.
 */
function useAuthIntent(intent: AuthIntent) {
  const { isLoaded, isSignedIn } = useAuth()
  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      return watchAuthIntent(intent)
    }
  }, [intent, isLoaded, isSignedIn])
}

export function SignInForm() {
  const { theme } = useTheme()
  useAuthIntent("login")
  return (
    <SignIn
      forceRedirectUrl="/races"
      appearance={{ baseTheme: theme === "dark" ? dark : undefined, elements }}
    />
  )
}

export function SignUpForm() {
  const { theme } = useTheme()
  useAuthIntent("signup")
  return (
    <SignUp
      forceRedirectUrl="/races"
      appearance={{ baseTheme: theme === "dark" ? dark : undefined, elements }}
    />
  )
}
