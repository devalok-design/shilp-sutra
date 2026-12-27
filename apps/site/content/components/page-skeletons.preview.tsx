'use client'

import {
  DashboardSkeleton,
  ProjectListSkeleton,
  TaskDetailSkeleton,
} from '@devalok/shilp-sutra/composed/page-skeletons'

export function PageSkeletonsHero() {
  return <DashboardSkeleton className="w-full" label="Loading dashboard" />
}

export function PageSkeletonsVariants() {
  return (
    <div className="flex flex-col gap-ds-06">
      <Block title="ProjectListSkeleton"><ProjectListSkeleton label="Loading projects" /></Block>
      <Block title="TaskDetailSkeleton"><TaskDetailSkeleton label="Loading task" /></Block>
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
