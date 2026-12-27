'use client'

import * as React from 'react'
import { Dot } from '@devalok/shilp-sutra/ui/dot'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@devalok/shilp-sutra/ui/select'

export function SelectHero() {
  const [value, setValue] = React.useState('in-progress')
  return (
    <div className="w-full max-w-xs">
      <Select value={value} onValueChange={setValue}>
        <SelectTrigger aria-label="Status">
          <SelectValue placeholder="Set status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="backlog">Backlog</SelectItem>
          <SelectItem value="in-progress">In progress</SelectItem>
          <SelectItem value="in-review">In review</SelectItem>
          <SelectItem value="done">Done</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

export function SelectVariants() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-ds-06">
      <Block title="size">
        <Select>
          <SelectTrigger size="xs" aria-label="Extra small">
            <SelectValue placeholder="Extra small" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
            <SelectItem value="b">Option B</SelectItem>
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger size="sm" aria-label="Small">
            <SelectValue placeholder="Small" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
            <SelectItem value="b">Option B</SelectItem>
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger size="md" aria-label="Medium">
            <SelectValue placeholder="Medium" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
            <SelectItem value="b">Option B</SelectItem>
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger size="lg" aria-label="Large">
            <SelectValue placeholder="Large" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
            <SelectItem value="b">Option B</SelectItem>
          </SelectContent>
        </Select>
      </Block>

      <Block title="variant">
        <Select>
          <SelectTrigger variant="default" aria-label="Default">
            <SelectValue placeholder="Default" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
            <SelectItem value="b">Option B</SelectItem>
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger variant="outline" aria-label="Outline">
            <SelectValue placeholder="Outline" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
            <SelectItem value="b">Option B</SelectItem>
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger variant="ghost" aria-label="Ghost">
            <SelectValue placeholder="Ghost" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
            <SelectItem value="b">Option B</SelectItem>
          </SelectContent>
        </Select>
      </Block>

      <Block title="property chips">
        <div className="flex flex-wrap items-center gap-ds-03">
          <StatusChip variant="chip" label="Status, plain chip" />
          <StatusChip variant="chip-soft" label="Status, filled chip" />
        </div>
      </Block>

      <Block title="state">
        <Select>
          <SelectTrigger state="error" aria-label="Error">
            <SelectValue placeholder="Error" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
            <SelectItem value="b">Option B</SelectItem>
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger state="warning" aria-label="Warning">
            <SelectValue placeholder="Warning" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
            <SelectItem value="b">Option B</SelectItem>
          </SelectContent>
        </Select>
        <Select>
          <SelectTrigger state="success" aria-label="Success">
            <SelectValue placeholder="Success" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
            <SelectItem value="b">Option B</SelectItem>
          </SelectContent>
        </Select>
      </Block>

      <Block title="disabled">
        <Select disabled>
          <SelectTrigger aria-label="Disabled">
            <SelectValue placeholder="Disabled" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="a">Option A</SelectItem>
            <SelectItem value="b">Option B</SelectItem>
          </SelectContent>
        </Select>
      </Block>
    </div>
  )
}

const CHIP_STATUSES = [
  { value: 'doing', label: 'In progress', color: 'accent', palette: 'accent' },
  { value: 'blocked', label: 'Blocked', color: 'error', palette: 'error' },
  { value: 'done', label: 'Done', color: 'success', palette: 'success' },
] as const

function StatusChip({ variant, label }: { variant: 'chip' | 'chip-soft'; label: string }) {
  const [value, setValue] = React.useState<string>('doing')
  const palette = CHIP_STATUSES.find((s) => s.value === value)?.palette
  return (
    <Select value={value} onValueChange={setValue}>
      <SelectTrigger variant={variant} size="sm" data-palette={palette} aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {CHIP_STATUSES.map((status) => (
          <SelectItem key={status.value} value={status.value}>
            <span className="inline-flex items-center gap-ds-03">
              <Dot color={status.color} size="sm" /> {status.label}
            </span>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-ds-03 p-ds-05 rounded-control border border-surface-border-subtle bg-surface-panel">
      <span className="text-ds-xs font-mono text-surface-fg-subtle">{title}</span>
      <div className="flex flex-col gap-ds-02">{children}</div>
    </div>
  )
}
