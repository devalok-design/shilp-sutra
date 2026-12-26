'use client'

import { IconBold, IconItalic, IconUnderline } from '@tabler/icons-react'
import { Icon } from '@devalok/shilp-sutra/ui/icon'
import { IconGroup } from '@devalok/shilp-sutra/ui/icon-group'

export function IconGroupHero() {
  return <IconGroup size="lg"><Formatting /></IconGroup>
}

export function IconGroupVariants() {
  return (
    <div className="grid grid-cols-1 gap-ds-06 sm:grid-cols-2">
      <Block title="size">
        <IconGroup size="sm"><Formatting /></IconGroup>
        <IconGroup size="md"><Formatting /></IconGroup>
        <IconGroup size="xl"><Formatting /></IconGroup>
      </Block>
      <Block title="stroke">
        <IconGroup size="lg" stroke="light"><Formatting /></IconGroup>
        <IconGroup size="lg" stroke="bold"><Formatting /></IconGroup>
      </Block>
      <Block title='gap="tight"'>
        <IconGroup size="lg" gap="tight"><Formatting /></IconGroup>
      </Block>
      <Block title='gap="loose"'>
        <IconGroup size="lg" gap="loose"><Formatting /></IconGroup>
      </Block>
    </div>
  )
}

function Formatting() {
  return (
    <>
      <Icon icon={IconBold} label="Bold" />
      <Icon icon={IconItalic} label="Italic" />
      <Icon icon={IconUnderline} label="Underline" />
    </>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-ds-03 p-ds-05 rounded-ds-md border border-surface-border-subtle bg-surface-panel">
      <span className="text-ds-xs font-mono text-surface-fg-subtle">{title}</span>
      <div className="flex flex-wrap items-center gap-ds-04">{children}</div>
    </div>
  )
}
