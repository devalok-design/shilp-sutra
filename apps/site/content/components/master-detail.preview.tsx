'use client'

import { useState } from 'react'
import { MasterDetail } from '@devalok/shilp-sutra/composed/master-detail'
import { Text } from '@devalok/shilp-sutra/ui/text'

const MESSAGES = [
  { id: 'brief', title: 'Brief approved', body: 'The client signed off the brief this morning.' },
  { id: 'fonts', title: 'Font licence', body: 'The web licence covers three domains.' },
  { id: 'launch', title: 'Launch date', body: 'We go live on Monday at ten.' },
]

export function MasterDetailHero() {
  const [selected, setSelected] = useState<string | null>('brief')
  const message = MESSAGES.find((m) => m.id === selected)
  return (
    <div className="h-64 w-full overflow-hidden rounded-ds-md border border-surface-border-subtle">
      <MasterDetail
        label="Messages"
        selected={selected}
        onSelect={setSelected}
        onBack={() => setSelected(null)}
        masterWidth="200px"
        emptyState={<Text variant="body-sm">Choose a message.</Text>}
      >
        <MasterDetail.List>
          {MESSAGES.map((m) => (
            <MasterDetail.ListItem key={m.id} value={m.id}>{m.title}</MasterDetail.ListItem>
          ))}
        </MasterDetail.List>
        <MasterDetail.Detail>
          {message && (
            <div className="flex flex-col gap-ds-02 p-ds-05">
              <Text variant="heading-xs" as="h3">{message.title}</Text>
              <Text variant="body-sm" className="text-surface-fg-muted">{message.body}</Text>
            </div>
          )}
        </MasterDetail.Detail>
      </MasterDetail>
    </div>
  )
}
