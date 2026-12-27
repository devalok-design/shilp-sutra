// A Server Component on purpose: no 'use client' here. PageHeader is server-safe,
// and its breadcrumb links read LinkProvider through a client file. This page
// proves that the two work together in a real `next build`.

import { PageHeader } from '@devalok/shilp-sutra/composed/page-header'
import { AppLinkProvider } from '../../components/link-provider'

export default function ServerPage() {
  return (
    <AppLinkProvider>
      <PageHeader breadcrumbs={[{ label: 'Home', href: '/' }, { label: 'Current' }]} />
    </AppLinkProvider>
  )
}
