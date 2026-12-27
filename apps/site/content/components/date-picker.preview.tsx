'use client'

import { useState } from 'react'
import {
  DatePicker,
  DateRangePicker,
  DateTimePicker,
  TimePicker,
} from '@devalok/shilp-sutra/composed/date-picker'

export function DatePickerHero() {
  const [date, setDate] = useState<Date | null>(null)
  return (
    <div className="w-full max-w-xs">
      <DatePicker value={date} onChange={setDate} />
    </div>
  )
}

export function DatePickerVariants() {
  const [range, setRange] = useState<{ start: Date | null; end: Date | null }>({ start: null, end: null })
  const [dateTime, setDateTime] = useState<Date | null>(null)
  const [time, setTime] = useState<Date | null>(null)
  const [weekday, setWeekday] = useState<Date | null>(null)
  return (
    <div className="grid grid-cols-1 gap-ds-06 sm:grid-cols-2">
      <Block title="DateRangePicker">
        <DateRangePicker startDate={range.start} endDate={range.end} onChange={setRange} />
      </Block>
      <Block title="DateTimePicker">
        <DateTimePicker value={dateTime} onChange={setDateTime} minuteStep={15} />
      </Block>
      <Block title="TimePicker">
        <TimePicker value={time} onChange={setTime} minuteStep={5} />
      </Block>
      <Block title="disabledDates: weekends">
        <DatePicker
          value={weekday}
          onChange={setWeekday}
          disabledDates={(d) => d.getDay() === 0 || d.getDay() === 6}
          placeholder="Pick a weekday"
        />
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
