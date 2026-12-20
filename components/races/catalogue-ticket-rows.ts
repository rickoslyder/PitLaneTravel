"use client"

import { createContext } from "react"

/**
 * Whether the catalogue holds ticket or package rows for the race on the page.
 * The key facts name a seller only when it holds none.
 */
export const CatalogueTicketRows = createContext(false)
