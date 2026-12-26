'use client'

import { useState } from 'react'
import { IconMoodSmile } from '@tabler/icons-react'
import { EmojiPickerPopover } from '@devalok/shilp-sutra/composed/emoji-picker'
import { Button } from '@devalok/shilp-sutra/ui/button'

export function EmojiPickerHero() {
  const [emoji, setEmoji] = useState<string | null>(null)
  return (
    <EmojiPickerPopover onSelect={(picked) => setEmoji(picked.native)}>
      <Button variant="soft" startIcon={emoji ? undefined : <IconMoodSmile />}>
        {emoji ? `${emoji} Change reaction` : 'Add a reaction'}
      </Button>
    </EmojiPickerPopover>
  )
}
