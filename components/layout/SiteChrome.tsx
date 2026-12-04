'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

/** Routes that draw their own chrome in place of the navbar and footer. */
const BARE_ROUTES = ['/bandsite']

/**
 * Renders the marketing navbar or footer passed to it, except on a bare
 * route. A client component so it can read the path, while the footer it
 * wraps stays a server component.
 */
export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? ''
  const bare = BARE_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  )
  return bare ? null : <>{children}</>
}
