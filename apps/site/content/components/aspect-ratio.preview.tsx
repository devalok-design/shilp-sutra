'use client'

import { AspectRatio } from '@devalok/shilp-sutra/ui/aspect-ratio'

export function AspectRatioHero() {
  return (
    <div className="w-full max-w-md">
      <Frame ratio={16 / 9} label="16 / 9" />
    </div>
  )
}

export function AspectRatioVariants() {
  return (
    <div className="grid grid-cols-1 items-start gap-ds-05 sm:grid-cols-3">
      <Frame ratio={1} label="1" />
      <Frame ratio={4 / 3} label="4 / 3" />
      <Frame ratio={21 / 9} label="21 / 9" />
    </div>
  )
}

function Frame({ ratio, label }: { ratio: number; label: string }) {
  return (
    <AspectRatio ratio={ratio}>
      <div className="flex h-full w-full items-center justify-center rounded-ds-md bg-accent-3 font-mono text-ds-sm text-accent-11">
        {label}
      </div>
    </AspectRatio>
  )
}
