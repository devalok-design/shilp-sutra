'use client'

import { DevadootIcon } from '@devalok/shilp-sutra/ai'

export function DevadootIconHero() {
  return (
    <div className="grid grid-cols-2 gap-ds-06 sm:grid-cols-4">
      <Block title='"idle"'><DevadootIcon size={48} /></Block>
      <Block title='"processing"'><DevadootIcon size={48} state="processing" /></Block>
      <Block title='"responded"'><DevadootIcon size={48} state="responded" /></Block>
      <Block title='"error"'><DevadootIcon size={48} state="error" /></Block>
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
