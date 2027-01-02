'use client'

import { useState } from 'react'
import { InlineEdit } from '@devalok/shilp-sutra/composed/inline-edit'

export function InlineEditHero() {
  const [title, setTitle] = useState('Website redesign')
  return <InlineEdit aria-label="Title" value={title} onSave={setTitle} textClassName="text-ds-lg font-semibold" />
}

export function InlineEditVariants() {
  const [name, setName] = useState('Takes a second to save')
  const [note, setNote] = useState('')
  return (
    <div className="grid grid-cols-1 gap-ds-06 sm:grid-cols-2">
      <Block title="async onSave">
        <InlineEdit
          aria-label="Name"
          value={name}
          onSave={async (next) => {
            await new Promise((resolve) => setTimeout(resolve, 1000))
            setName(next)
          }}
        />
      </Block>
      <Block title="empty, with a placeholder">
        <InlineEdit aria-label="Note" value={note} onSave={setNote} placeholder="Add a note" />
      </Block>
      <Block title="readOnly">
        <InlineEdit value="Locked title" onSave={() => {}} readOnly />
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
