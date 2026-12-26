'use client'

import { useState } from 'react'
import { IconFileText, IconPlus } from '@tabler/icons-react'
import { AppCommandPalette, type SearchResult } from '@devalok/shilp-sutra/shell/app-command-palette'
import { Button } from '@devalok/shilp-sutra/ui/button'
import { Text } from '@devalok/shilp-sutra/ui/text'

const RESULTS: SearchResult[] = [
  { id: '1', title: 'Homepage copy', snippet: 'Website redesign', entityType: 'task', icon: <IconFileText /> },
  { id: '2', title: 'Contact form', snippet: 'Website redesign', entityType: 'task', icon: <IconFileText /> },
]

export function AppCommandPaletteHero() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [chosen, setChosen] = useState<string | null>(null)
  const found = query ? RESULTS.filter((r) => r.title.toLowerCase().includes(query.toLowerCase())) : []
  return (
    <div className="flex flex-col items-start gap-ds-03">
      <Button variant="soft" onClick={() => setOpen(true)}>Search the app</Button>
      <Text variant="body-sm" className="text-surface-fg-muted">
        {chosen ? `You chose “${chosen}”.` : 'Try typing “form”.'}
      </Text>
      <AppCommandPalette
        open={open}
        onOpenChange={setOpen}
        user={{ name: 'Asha Rao' }}
        keybinding={false}
        onSearch={setQuery}
        searchResults={found}
        onSearchResultSelect={(result) => setChosen(result.title)}
        extraGroups={[
          {
            label: 'Create',
            items: [{ id: 'new', label: 'New task', icon: <IconPlus />, onSelect: () => setChosen('New task') }],
          },
        ]}
      />
    </div>
  )
}
