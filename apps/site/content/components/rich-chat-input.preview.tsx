'use client'

import { useState } from 'react'
import { RichChatInput } from '@devalok/shilp-sutra/composed/rich-chat-input'
import { Text } from '@devalok/shilp-sutra/ui/text'

const PEOPLE = [
  { id: 'asha', label: 'Asha Rao' },
  { id: 'imran', label: 'Imran Khan' },
]

export function RichChatInputHero() {
  const [last, setLast] = useState<string | null>(null)
  return (
    <div className="flex w-full max-w-xl flex-col gap-ds-03">
      <RichChatInput
        aria-label="Message to the team"
        placeholder="Write a message, or type @ to mention someone"
        mentions={PEOPLE}
        onSubmit={(message) => setLast(message.plainText)}
      />
      {last && <Text variant="body-sm" className="text-surface-fg-muted">Sent: {last}</Text>}
    </div>
  )
}

export function RichChatInputVariants() {
  return (
    <div className="flex flex-col gap-ds-06">
      <Block title='variant="expanded", maxLength'>
        <RichChatInput aria-label="Expanded composer" variant="expanded" maxLength={200} charCountDisplay="always" onSubmit={() => {}} />
      </Block>
      <Block title='variant="minimal"'>
        <RichChatInput aria-label="Reply composer" variant="minimal" placeholder="Reply" onSubmit={() => {}} />
      </Block>
      <Block title="isStreaming">
        <RichChatInput aria-label="Composer while a reply streams" isStreaming onCancel={() => {}} onSubmit={() => {}} />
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
