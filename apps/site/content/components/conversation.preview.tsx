'use client'

import { AIConversation } from '@devalok/shilp-sutra/ai/conversation'

const at = (minute: number) => new Date(2026, 0, 12, 10, minute)

export function ConversationHero() {
  return (
    <AIConversation
      className="w-full max-w-xl"
      agent={{ name: 'Assistant' }}
      messages={[
        { id: '1', role: 'user', content: 'What is due this week?', createdAt: at(2) },
        {
          id: '2',
          role: 'assistant',
          createdAt: at(3),
          blocks: [
            { type: 'text', data: { content: 'Three tasks are due by **Friday**: homepage copy, the contact form and image credits.' } },
          ],
        },
        { id: '3', role: 'user', content: 'Who has the contact form?', createdAt: at(4) },
      ]}
      isProcessing
      processingSteps={[
        { id: 'read', label: 'Reading the project', status: 'done' },
        { id: 'find', label: 'Finding the owner', status: 'active' },
      ]}
    />
  )
}
