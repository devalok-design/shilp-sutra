'use client'

import { useState } from 'react'
import { SegmentedControl } from '@devalok/shilp-sutra/ui/segmented-control'
import { Button } from '@devalok/shilp-sutra/ui/button'
import { toast } from '@devalok/shilp-sutra/ui/toast'
import { Toaster } from '@devalok/shilp-sutra/ui/toaster'

type Position = 'top-right' | 'bottom-center' | 'bottom-right'

export function ToasterHero() {
  const [position, setPosition] = useState<Position>('bottom-right')
  return (
    <div className="flex flex-col items-start gap-ds-04">
      <Toaster position={position} closeButton />
      <SegmentedControl
        aria-label="Toast position"
        selectedId={position}
        onSelect={(id) => setPosition(id as Position)}
        options={[
          { id: 'top-right', text: 'Top right' },
          { id: 'bottom-center', text: 'Bottom center' },
          { id: 'bottom-right', text: 'Bottom right' },
        ]}
      />
      <Button onClick={() => toast.success('Changes saved')}>Show a toast</Button>
    </div>
  )
}
