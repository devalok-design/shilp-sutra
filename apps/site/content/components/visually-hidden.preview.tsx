'use client'

import { IconStarFilled } from '@tabler/icons-react'
import { Text } from '@devalok/shilp-sutra/ui/text'
import { VisuallyHidden } from '@devalok/shilp-sutra/ui/visually-hidden'

export function VisuallyHiddenHero() {
  return (
    <div className="flex flex-col gap-ds-03">
      <div className="flex items-center gap-ds-01 text-warning-9">
        {[1, 2, 3, 4].map((n) => (
          <IconStarFilled key={n} size={20} aria-hidden />
        ))}
        <VisuallyHidden>Rated 4 out of 5</VisuallyHidden>
      </div>
      <Text variant="body-sm" className="text-surface-fg-muted">
        A screen reader says “Rated 4 out of 5”. On screen there are only stars.
      </Text>
    </div>
  )
}
