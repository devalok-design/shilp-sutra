'use client'

import { DevalokGrain } from '@devalok/shilp-sutra/ui/devalok-grain'

export function DevalokGrainHero() {
  return (
    <div className="relative isolate flex h-40 w-full max-w-md items-end overflow-hidden rounded-ds-lg bg-accent-9 p-ds-05">
      <DevalokGrain intensity="heavy" sheen />
      <span className="relative z-[2] text-ds-lg text-accent-fg">Grain on a solid fill</span>
    </div>
  )
}

export function DevalokGrainVariants() {
  return (
    <div className="grid grid-cols-1 gap-ds-05 sm:grid-cols-3">
      <Sample label="subtle"><DevalokGrain intensity="subtle" /></Sample>
      <Sample label="medium"><DevalokGrain intensity="medium" /></Sample>
      <Sample label="heavy"><DevalokGrain intensity="heavy" /></Sample>
    </div>
  )
}

function Sample({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="relative isolate flex h-28 items-end overflow-hidden rounded-ds-md bg-accent-9 p-ds-04">
      {children}
      <span className="relative z-[2] font-mono text-ds-xs text-accent-fg">{label}</span>
    </div>
  )
}
