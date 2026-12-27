'use client'

import { useState } from 'react'
import { IconFolder, IconHome, IconUsers } from '@tabler/icons-react'
import { AppCommandPalette } from '@devalok/shilp-sutra/shell/app-command-palette'
import { CommandRegistryProvider } from '@devalok/shilp-sutra/shell/command-registry'
import { Button } from '@devalok/shilp-sutra/ui/button'
import { Text } from '@devalok/shilp-sutra/ui/text'

const REGISTRY = {
  pages: [
    { id: 'home', label: 'Home', icon: <IconHome />, path: '/' },
    { id: 'projects', label: 'Projects', icon: <IconFolder />, path: '/projects' },
  ],
  adminPages: [{ id: 'people', label: 'Manage people', icon: <IconUsers />, path: '/admin/people' }],
}

export function CommandRegistryHero() {
  const [open, setOpen] = useState(false)
  const [path, setPath] = useState<string | null>(null)
  return (
    <CommandRegistryProvider registry={REGISTRY}>
      <div className="flex flex-col items-start gap-ds-03">
        <Button variant="soft" onClick={() => setOpen(true)}>Open the palette</Button>
        <Text variant="body-sm" className="text-surface-fg-muted">
          {path ? `onNavigate received ${path}` : 'The pages in the palette come from the registry.'}
        </Text>
        <AppCommandPalette open={open} onOpenChange={setOpen} keybinding={false} isAdmin onNavigate={setPath} />
      </div>
    </CommandRegistryProvider>
  )
}
