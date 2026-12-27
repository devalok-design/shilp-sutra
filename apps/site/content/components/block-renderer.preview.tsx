'use client'

import { useState } from 'react'
import { BlockRenderer } from '@devalok/shilp-sutra/ai/block-renderer'
import { Text } from '@devalok/shilp-sutra/ui/text'

export function BlockRendererHero() {
  const [answer, setAnswer] = useState<string | null>(null)
  return (
    <div className="flex w-full max-w-xl flex-col gap-ds-04">
      <BlockRenderer
        onAction={(id, type) => setAnswer(`${id}: ${type}`)}
        blocks={[
          { type: 'text', data: { content: 'Two tasks are **late**. Both belong to the website project.' } },
          {
            type: 'stat_row',
            data: { stats: [{ label: 'Open', value: 12 }, { label: 'Late', value: 2 }, { label: 'Done', value: 31 }] },
          },
          {
            type: 'table',
            data: {
              columns: [
                { key: 'task', label: 'Task' },
                { key: 'owner', label: 'Owner' },
                { key: 'days', label: 'Days late', variant: 'number' },
              ],
              rows: [
                { task: 'Contact form', owner: 'Asha', days: 3 },
                { task: 'Image credits', owner: 'Imran', days: 1 },
              ],
            },
          },
          {
            type: 'confirm',
            data: { actionId: 'move-dates', label: 'Move both to Friday', description: 'Asha and Imran will be told about the new date.' },
          },
        ]}
      />
      {answer && <Text variant="body-sm" className="text-surface-fg-muted">onAction received {answer}</Text>}
    </div>
  )
}

export function BlockRendererVariants() {
  return (
    <div className="grid grid-cols-1 gap-ds-06 sm:grid-cols-2">
      <Block title="success"><BlockRenderer blocks={[{ type: 'success', data: { title: 'Dates moved', message: 'Both tasks are now due on Friday.' } }]} /></Block>
      <Block title="error"><BlockRenderer blocks={[{ type: 'error', data: { title: 'Could not move the dates', message: 'You do not have permission to edit this project.' } }]} /></Block>
      <Block title="info"><BlockRenderer blocks={[{ type: 'info', data: { message: 'Archived projects are not included.' } }]} /></Block>
      <Block title="loading"><BlockRenderer blocks={[{ type: 'loading', data: { lines: 3 } }]} /></Block>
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
