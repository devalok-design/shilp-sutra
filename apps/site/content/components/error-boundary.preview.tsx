'use client'

import { useState } from 'react'
import { ErrorBoundary, ErrorDisplay } from '@devalok/shilp-sutra/composed/error-boundary'
import { Button } from '@devalok/shilp-sutra/ui/button'

export function ErrorBoundaryHero() {
  const [broken, setBroken] = useState(false)
  return (
    <ErrorBoundary
      onReset={() => setBroken(false)}
      onError={() => {}}
      fallback={({ error, onReset }) => <ErrorDisplay error={error} onReset={onReset} fullPage={false} autoFocusReset />}
    >
      <Report broken={broken} onBreak={() => setBroken(true)} />
    </ErrorBoundary>
  )
}

function Report({ broken, onBreak }: { broken: boolean; onBreak: () => void }) {
  if (broken) throw new Error('The report could not be drawn')
  return <Button variant="soft" onClick={onBreak}>Break this section</Button>
}

export function ErrorBoundaryVariants() {
  return (
    <div className="grid grid-cols-1 gap-ds-06 sm:grid-cols-2">
      <Block title="status: 404"><ErrorDisplay error={{ status: 404 }} fullPage={false} /></Block>
      <Block title="status: 403"><ErrorDisplay error={{ status: 403 }} fullPage={false} /></Block>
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
