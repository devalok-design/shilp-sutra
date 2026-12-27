'use client'

import { useState } from 'react'
import { ScheduleView } from '@devalok/shilp-sutra/composed/schedule-view'

const at = (day: number, hour: number, minute = 0) => new Date(2026, 0, day, hour, minute)
const EVENTS = [
  { id: 'review', title: 'Design review', start: at(12, 10), end: at(12, 11), color: 'accent' as const },
  { id: 'client', title: 'Client call', start: at(13, 11, 30), end: at(13, 12, 30), color: 'info' as const },
  { id: 'print', title: 'Print check', start: at(14, 9), end: at(14, 10, 30), color: 'warning' as const },
  { id: 'launch', title: 'Launch', start: at(15, 14), end: at(15, 15), color: 'success' as const },
]

export function ScheduleViewHero() {
  const [selected, setSelected] = useState<string>()
  return (
    <div className="w-full overflow-x-auto">
      <ScheduleView
        className="min-w-[640px]"
        view="week"
        date={at(12, 9)}
        events={EVENTS}
        startHour={9}
        endHour={16}
        height={360}
        selectedEventId={selected}
        onEventClick={(event) => setSelected(event.id)}
      />
    </div>
  )
}

export function ScheduleViewVariants() {
  return (
    <Block title='view="day"'>
      <ScheduleView view="day" date={at(12, 9)} events={EVENTS} startHour={9} endHour={13} height={240} />
    </Block>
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
