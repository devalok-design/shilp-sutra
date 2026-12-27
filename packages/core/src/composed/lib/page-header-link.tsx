'use client'

import * as React from 'react'

import { BreadcrumbLink } from '../../ui/breadcrumb'
import { useLink } from '../../ui/lib/link-context'

/**
 * A breadcrumb link that uses the app's own link from `LinkProvider`. Internal.
 *
 * PageHeader is server-safe and must not call a hook, so the hook lives in
 * this client file. `vite.config.ts` lists it as an entry: without that the
 * bundler merges it with PageHeader into one client chunk, and PageHeader
 * quietly stops being a Server Component.
 */
export function PageHeaderLink({ href, children }: { href: string; children: React.ReactNode }) {
  const LinkComp = useLink()
  return (
    <BreadcrumbLink asChild>
      <LinkComp href={href}>{children}</LinkComp>
    </BreadcrumbLink>
  )
}
PageHeaderLink.displayName = 'PageHeaderLink'
