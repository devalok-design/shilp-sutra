'use client'

import { useState } from 'react'
import { CommandBar } from '@devalok/shilp-sutra/ai/command-bar'
import { Text } from '@devalok/shilp-sutra/ui/text'

export function CommandBarHero() {
  const [state, setState] = useState<'idle' | 'processing' | 'responded'>('idle')
  const [query, setQuery] = useState('')
  const ask = (text: string) => {
    setQuery(text)
    setState('processing')
    setTimeout(() => setState('responded'), 1500)
  }
  return (
    <div className="flex w-full flex-col items-center gap-ds-04">
      <CommandBar
        variant="hero"
        agentName="Devadoot"
        greeting="What do you need?"
        placeholder={['Find late tasks', 'Draft a status update', 'Show this week']}
        state={state}
        onSubmit={ask}
      />
      {state === 'responded' && (
        <Text variant="body-sm" className="text-surface-fg-muted">You asked: {query}</Text>
      )}
    </div>
  )
}

export function CommandBarVariants() {
  return (
    <Block title='variant="inline"'>
      <CommandBar variant="inline" agentName="Devadoot" placeholder="Ask about this project" onSubmit={() => {}} />
    </Block>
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
