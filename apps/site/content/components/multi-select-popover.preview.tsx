'use client'

import { useState } from 'react'
import { MultiSelectPopover } from '@devalok/shilp-sutra/composed/multi-select-popover'
import { Button } from '@devalok/shilp-sutra/ui/button'

export function MultiSelectPopoverHero() {
  const [tags, setTags] = useState<string[]>(['web'])
  return (
    <MultiSelectPopover
      value={tags}
      onValueChange={setTags}
      searchPlaceholder="Search tags"
      groups={[
        { label: 'Medium', items: [{ id: 'web', label: 'Web' }, { id: 'print', label: 'Print' }] },
        {
          label: 'Stage',
          items: [
            { id: 'draft', label: 'Draft' },
            { id: 'review', label: 'In review' },
            { id: 'archived', label: 'Archived', disabled: true },
          ],
        },
      ]}
    >
      <Button variant="soft">Tags: {tags.length}</Button>
    </MultiSelectPopover>
  )
}
