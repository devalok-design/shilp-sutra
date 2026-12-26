'use client'

import { useState } from 'react'
import { AICommandProvider } from '@devalok/shilp-sutra/ai/ai-command-provider'
import { AIConversation } from '@devalok/shilp-sutra/ai/conversation'
import { type BlockComponentProps } from '@devalok/shilp-sutra/ai/types'
import { Progress } from '@devalok/shilp-sutra/ui/progress'
import { Text } from '@devalok/shilp-sutra/ui/text'

function ProgressBlock({ data }: BlockComponentProps) {
  return (
    <div className="flex flex-col gap-ds-02">
      <Text variant="body-sm">{String(data.label)}</Text>
      <Progress value={Number(data.value)} aria-label={String(data.label)} />
    </div>
  )
}

export function AICommandProviderHero() {
  const [answer, setAnswer] = useState<string | null>(null)
  return (
    <AICommandProvider
      agent={{ name: 'Assistant' }}
      customBlocks={{ progress: ProgressBlock }}
      onAction={(_, type) => setAnswer(type)}
    >
      <div className="flex w-full max-w-xl flex-col gap-ds-04">
        <AIConversation
          messages={[
            { id: '1', role: 'user', content: 'How far along is the annual report?', createdAt: new Date(2026, 0, 12, 10, 2) },
            {
              id: '2',
              role: 'assistant',
              createdAt: new Date(2026, 0, 12, 10, 3),
              blocks: [
                { type: 'progress', data: { label: 'Pages laid out: 45 of 60', value: 75 } },
                { type: 'confirm', data: { actionId: 'remind', label: 'Send a reminder', description: 'The team has 15 pages left to lay out.' } },
              ],
            },
          ]}
        />
        {answer && <Text variant="body-sm" className="text-surface-fg-muted">onAction received: {answer}</Text>}
      </div>
    </AICommandProvider>
  )
}
