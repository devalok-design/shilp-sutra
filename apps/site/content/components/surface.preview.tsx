'use client'

import { Surface } from '@devalok/shilp-sutra/ui/surface'
import { Text } from '@devalok/shilp-sutra/ui/text'

export function SurfaceHero() {
  return (
    <Surface elevation="raised" padding="lg" className="max-w-sm">
      <Text variant="heading-xs" as="h3">Storage</Text>
      <Text variant="body-sm" className="text-surface-fg-muted">42 GB of 100 GB used</Text>
    </Surface>
  )
}

export function SurfaceVariants() {
  return (
    <div className="flex flex-col gap-ds-06">
      <div className="grid grid-cols-2 gap-ds-05 sm:grid-cols-4">
        <Surface elevation="flat" bordered padding="md"><Label>flat, bordered</Label></Surface>
        <Surface elevation="raised" padding="md"><Label>raised</Label></Surface>
        <Surface elevation="floating" padding="md"><Label>floating</Label></Surface>
        <Surface elevation="overlay" padding="md"><Label>overlay</Label></Surface>
      </div>
      <div className="grid grid-cols-2 gap-ds-05 sm:grid-cols-4">
        <Surface bordered radius="none" padding="md"><Label>radius none</Label></Surface>
        <Surface bordered radius="control" padding="md"><Label>control</Label></Surface>
        <Surface bordered radius="surface" padding="md"><Label>surface</Label></Surface>
        <Surface bordered radius="pill" padding="md"><Label>pill</Label></Surface>
      </div>
    </div>
  )
}

function Label({ children }: { children: React.ReactNode }) {
  return <span className="text-ds-xs font-mono text-surface-fg-muted">{children}</span>
}
