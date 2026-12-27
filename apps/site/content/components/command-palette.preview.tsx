'use client'

import { useState } from 'react'
import { IconFolder, IconPlus, IconSettings } from '@tabler/icons-react'
import { CommandPalette, type CommandItem } from '@devalok/shilp-sutra/composed/command-palette'
import { Button } from '@devalok/shilp-sutra/ui/button'
import { Text } from '@devalok/shilp-sutra/ui/text'

export function CommandPaletteHero() {
  const [open, setOpen] = useState(false)
  const [last, setLast] = useState<string | null>(null)
  const item = (id: string, label: string, icon: CommandItem['icon'], shortcut?: string): CommandItem => ({
    id,
    label,
    icon,
    shortcut,
    onSelect: () => setLast(label),
  })

  return (
    <div className="flex flex-col items-start gap-ds-03">
      <Button variant="soft" onClick={() => setOpen(true)}>Open the palette</Button>
      <Text variant="body-sm" className="text-surface-fg-muted">
        {last ? `You chose “${last}”.` : 'Type to filter, use the arrow keys to move, press Enter to choose.'}
      </Text>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        keybinding={false}
        groups={[
          {
            label: 'Go to',
            items: [
              item('projects', 'Projects', <IconFolder />, 'G P'),
              item('settings', 'Settings', <IconSettings />, 'G S'),
            ],
          },
          { label: 'Create', items: [item('new-task', 'New task', <IconPlus />, 'C')] },
        ]}
      />
    </div>
  )
}
