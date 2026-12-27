'use client'

import {
  BoardSkeleton,
  CardSkeleton,
  ListSkeleton,
  TableSkeleton,
} from '@devalok/shilp-sutra/composed/loading-skeleton'

export function LoadingSkeletonHero() {
  return (
    <div className="w-full max-w-md">
      <ListSkeleton rows={3} />
    </div>
  )
}

export function LoadingSkeletonVariants() {
  return (
    <div className="flex flex-col gap-ds-06">
      <Block title="CardSkeleton"><CardSkeleton /></Block>
      <Block title="TableSkeleton"><TableSkeleton rows={3} columns={4} /></Block>
      <Block title="BoardSkeleton">
        <div className="overflow-x-auto"><BoardSkeleton columns={3} cardsPerColumn={2} /></div>
      </Block>
    </div>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-ds-03 p-ds-05 rounded-ds-md border border-surface-border-subtle bg-surface-panel">
      <span className="text-ds-xs font-mono text-surface-fg-subtle">{title}</span>
      {children}
    </div>
  )
}
