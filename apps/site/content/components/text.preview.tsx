'use client'

import { Text } from '@devalok/shilp-sutra/ui/text'

export function TextHero() {
  return (
    <div className="flex max-w-xl flex-col gap-ds-03">
      <Text variant="overline" className="text-surface-fg-subtle">Release notes</Text>
      <Text variant="heading-xl" as="h3">Invoices now carry tax lines</Text>
      <Text variant="body-md" className="text-surface-fg-muted">
        Each line shows its own rate, and the total updates as you type.
      </Text>
    </div>
  )
}

export function TextVariants() {
  return (
    <div className="grid grid-cols-1 gap-ds-06 sm:grid-cols-2">
      <Block title="heading-*">
        <Text variant="heading-2xl" as="p">2xl</Text>
        <Text variant="heading-xl" as="p">Extra large</Text>
        <Text variant="heading-lg" as="p">Large</Text>
        <Text variant="heading-md" as="p">Medium</Text>
        <Text variant="heading-sm" as="p">Small</Text>
        <Text variant="heading-xs" as="p">Extra small</Text>
      </Block>
      <Block title="body-*">
        <Text variant="body-lg">Large body text</Text>
        <Text variant="body-md">Medium body text</Text>
        <Text variant="body-sm">Small body text</Text>
        <Text variant="body-xs">Extra small body text</Text>
      </Block>
      <Block title="label-*, caption, overline">
        <Text variant="label-lg">Large label</Text>
        <Text variant="label-md">Medium label</Text>
        <Text variant="label-sm">Small label</Text>
        <Text variant="caption">Caption</Text>
        <Text variant="overline">Overline</Text>
      </Block>
      <Block title="as">
        <Text variant="body-md">
          A paragraph with <Text variant="label-md" as="strong">a strong label</Text> inside it.
        </Text>
      </Block>
    </div>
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
