'use client'

import { Badge } from '@devalok/shilp-sutra/ui/badge'
import { Button } from '@devalok/shilp-sutra/ui/button'
import { Stack } from '@devalok/shilp-sutra/ui/stack'
import { Text } from '@devalok/shilp-sutra/ui/text'

export function StackHero() {
  return (
    <Stack gap="ds-05" className="max-w-md">
      <Stack gap="ds-02">
        <Text variant="heading-sm" as="h3">Delete this draft?</Text>
        <Text variant="body-sm" className="text-surface-fg-muted">
          You can restore it from the archive for 30 days.
        </Text>
      </Stack>
      <Stack direction="horizontal" gap="ds-03">
        <Button color="error">Delete draft</Button>
        <Button variant="soft">Keep it</Button>
      </Stack>
    </Stack>
  )
}

export function StackVariants() {
  return (
    <div className="grid grid-cols-1 gap-ds-06 sm:grid-cols-2">
      <Block title='direction="vertical"'>
        <Stack gap="ds-02" align="start"><Items /></Stack>
      </Block>
      <Block title='direction="horizontal"'>
        <Stack direction="horizontal" gap="ds-02"><Items /></Stack>
      </Block>
      <Block title='gap="ds-06"'>
        <Stack direction="horizontal" gap="ds-06"><Items /></Stack>
      </Block>
      <Block title='justify="between"'>
        <Stack direction="horizontal" justify="between"><Items /></Stack>
      </Block>
    </div>
  )
}

function Items() {
  return (
    <>
      <Badge variant="soft">One</Badge>
      <Badge variant="soft">Two</Badge>
      <Badge variant="soft">Three</Badge>
    </>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-ds-03 p-ds-05 rounded-ds-md border border-surface-border-subtle bg-surface-panel">
      <span className="text-ds-xs font-mono text-surface-fg-subtle">{title}</span>
      {children}
    </div>
  )
}
