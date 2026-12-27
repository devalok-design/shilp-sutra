'use client'

import { useState } from 'react'
import {
  DateSeparator,
  Message,
  MessageInput,
  MessageList,
  SystemMessage,
  TypingIndicator,
} from '@devalok/shilp-sutra/ui/chat'

export function ChatHero() {
  const [sent, setSent] = useState<string[]>([])
  return (
    <div className="flex h-96 w-full max-w-lg flex-col overflow-hidden rounded-ds-md border border-surface-border-subtle">
      <MessageList className="min-h-0 flex-1">
        <DateSeparator key="date" date={new Date(2026, 0, 12)} />
        <Message key="asha">
          <Message.Avatar fallback="AR" />
          <Message.Content>
            <Message.Author name="Asha Rao" formattedTimestamp="10:02" />
            <Message.Body>The new cover is in the project folder.</Message.Body>
          </Message.Content>
        </Message>
        <Message key="imran">
          <Message.Avatar fallback="IK" />
          <Message.Content>
            <Message.Author name="Imran Khan" formattedTimestamp="10:05" />
            <Message.Body>Looks good. Can we try it on the dark stock?</Message.Body>
          </Message.Content>
        </Message>
        {sent.map((text, i) => (
          <Message key={`sent-${i}`}>
            <Message.Avatar fallback="ME" />
            <Message.Content>
              <Message.Author name="You" formattedTimestamp="now" />
              <Message.Body>{text}</Message.Body>
            </Message.Content>
          </Message>
        ))}
      </MessageList>
      <MessageInput onSubmit={(text) => setSent((all) => [...all, text])} />
    </div>
  )
}

export function ChatVariants() {
  return (
    <div className="grid grid-cols-1 gap-ds-06 sm:grid-cols-2">
      <Block title='variant="bubble"'>
        <Message variant="bubble">
          <Message.Content>
            <Message.Author name="Asha Rao" />
            <Message.Body>Are you free at four?</Message.Body>
          </Message.Content>
        </Message>
        <Message variant="bubble" placement="end">
          <Message.Content>
            <Message.Author name="You" />
            <Message.Body>Yes, see you then.</Message.Body>
          </Message.Content>
        </Message>
      </Block>
      <Block title="SystemMessage, TypingIndicator">
        <SystemMessage>Meera joined the project</SystemMessage>
        <TypingIndicator users={[{ name: 'Asha' }]} />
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
