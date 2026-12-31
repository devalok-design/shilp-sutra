'use client'

import { useId, type Ref } from 'react'
import { SegmentedControl } from '@devalok/shilp-sutra/ui/segmented-control'
import { Switch } from '@devalok/shilp-sutra/ui/switch'
import type { TryField, TryValue, TryValues } from '@/lib/try-fields'

function Setting({ field, value, onChange }: { field: TryField; value: TryValue; onChange: (value: TryValue) => void }) {
  const id = useId()
  if (field.type === 'switch') {
    return (
      <div className="flex min-h-11 items-center justify-between gap-ds-04 lg:min-h-9">
        <label htmlFor={id} className="text-ds-md text-surface-fg">
          {field.label}
        </label>
        <Switch id={id} size="sm" checked={value === true} onCheckedChange={onChange} />
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-ds-02 py-ds-02">
      <span aria-hidden className="text-ds-md text-surface-fg">
        {field.label}
      </span>
      <SegmentedControl
        size="sm"
        aria-label={field.label}
        options={field.options.map((o) => ({ id: o.id, text: o.text }))}
        value={String(value)}
        onValueChange={onChange}
      />
    </div>
  )
}

/** The settings of a live example: beside it, or in columns under it when the example needs the width. */
export function Settings({
  fields,
  values,
  onChange,
  columns = false,
  ref,
}: {
  fields: TryField[]
  values: TryValues
  onChange: (key: string, value: TryValue) => void
  columns?: boolean
  ref?: Ref<HTMLDivElement>
}) {
  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="group"
      aria-label="Settings of the example"
      className={`rounded-control focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9 ${columns ? 'grid grid-cols-1 gap-x-ds-07 gap-y-ds-01 sm:grid-cols-2 lg:grid-cols-3' : 'flex flex-col gap-ds-01'}`}
    >
      {fields
        .filter((f) => f.when?.(values) ?? true)
        .map((f) => (
          <Setting key={f.key} field={f} value={values[f.key]} onChange={(v) => onChange(f.key, v)} />
        ))}
    </div>
  )
}
