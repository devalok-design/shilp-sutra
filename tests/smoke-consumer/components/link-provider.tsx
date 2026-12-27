'use client'

import { LinkProvider } from '@devalok/shilp-sutra/shell/link-context'
import Link from 'next/link'
import type { ReactNode } from 'react'

export function AppLinkProvider({ children }: { children: ReactNode }) {
  return <LinkProvider component={Link}>{children}</LinkProvider>
}
