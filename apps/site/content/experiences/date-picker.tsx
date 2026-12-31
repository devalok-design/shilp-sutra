'use client'

import { useRef, useState, type KeyboardEvent } from 'react'
import { Button } from '@devalok/shilp-sutra/ui/button'
import { FormField, FormHelperText } from '@devalok/shilp-sutra/ui/form'
import { Label } from '@devalok/shilp-sutra/ui/label'
import {
  CalendarGrid,
  DatePicker,
  DateRangePicker,
  DateTimePicker,
  TimePicker,
} from '@devalok/shilp-sutra/composed/date-picker'
import { FramedDemo } from '@/components/workbench/framed-demo'
import { Workbench, useTry, type DemoProps } from '@/components/workbench/workbench'
import type { TryEvent } from '@/components/workbench/frame-messages'
import type { TryField, TryValues } from '@/lib/try-fields'
import { useHydrated } from '@/lib/use-hydrated'
import { Choose, SectionTitle } from './choose'

const day = (v: TryValues) => v.kind === 'day'
const range = (v: TryValues) => v.kind === 'range'
const clock = (v: TryValues) => v.kind === 'moment' || v.kind === 'time'

export const fields: TryField[] = [
  {
    key: 'kind',
    label: 'What people pick',
    type: 'choice',
    default: 'day',
    options: [
      { id: 'day', text: 'Day' },
      { id: 'range', text: 'Range' },
      { id: 'moment', text: 'Day and time' },
      { id: 'time', text: 'Time' },
    ],
  },
  {
    key: 'value',
    label: 'Value your code gets',
    type: 'choice',
    default: 'date',
    options: [
      { id: 'date', text: 'Date' },
      { id: 'text', text: 'Text' },
    ],
    when: day,
  },
  {
    key: 'look',
    label: 'Looks like',
    type: 'choice',
    default: 'field',
    options: [
      { id: 'field', text: 'Field' },
      { id: 'inline', text: 'Line of text' },
    ],
    when: day,
  },
  { key: 'quick', label: 'Quick picks', type: 'switch', default: false, when: (v) => day(v) || range(v) },
  { key: 'clear', label: 'Can be cleared', type: 'switch', default: false, when: day },
  { key: 'relative', label: 'Says how far away', type: 'switch', default: false, when: day },
  { key: 'monday', label: 'Week starts on Monday', type: 'switch', default: false, when: day },
  { key: 'weekdays', label: 'No weekends', type: 'switch', default: false, when: (v) => v.kind !== 'time' },
  {
    key: 'months',
    label: 'Months side by side',
    type: 'choice',
    default: '1',
    options: [
      { id: '1', text: '1' },
      { id: '2', text: '2' },
    ],
    when: range,
  },
  {
    key: 'hours',
    label: 'Clock',
    type: 'choice',
    default: '12h',
    options: [
      { id: '12h', text: '12 hours' },
      { id: '24h', text: '24 hours' },
    ],
    when: clock,
  },
  {
    key: 'step',
    label: 'Minutes in steps of',
    type: 'choice',
    default: '15',
    options: [
      { id: '5', text: '5' },
      { id: '15', text: '15' },
      { id: '30', text: '30' },
    ],
    when: clock,
  },
]

const isWeekend = (date: Date) => date.getDay() === 0 || date.getDay() === 6

/** What a Date looks like when your code prints it, and when it is sent or stored. */
function describe(date: Date | null): string {
  return date ? `${date.toString().replace(/ \(.*/, '')}, as JSON ${date.toJSON()}` : 'null'
}

export function DatePickerDemo({ values: v, report }: DemoProps) {
  const [date, setDate] = useState<Date | null>(null)
  const [text, setText] = useState<string | null>(null)
  const [span, setSpan] = useState<{ start: Date | null; end: Date | null }>({ start: null, end: null })
  const [moment, setMoment] = useState<Date | null>(null)
  const [time, setTime] = useState<Date | null>(null)

  const disabledDates = v.weekdays ? isWeekend : undefined
  const hours = v.hours === '24h' ? '24h' : '12h'
  const minuteStep = Number(v.step)

  if (v.kind === 'range') {
    return (
      <DateRangePicker
        startDate={span.start}
        endDate={span.end}
        numberOfMonths={Number(v.months)}
        presets={v.quick ? ['last7days', 'last30days', 'thisMonth', 'lastMonth'] : undefined}
        disabledDates={disabledDates}
        onChange={(next) => {
          setSpan(next)
          report({ name: 'onChange', detail: `start ${next.start?.toDateString() ?? 'null'}, end ${next.end?.toDateString() ?? 'null'}` })
        }}
      />
    )
  }
  if (v.kind === 'moment') {
    return (
      <DateTimePicker
        value={moment}
        timeFormat={hours}
        minuteStep={minuteStep}
        disabledDates={disabledDates}
        onChange={(next) => {
          setMoment(next)
          report({ name: 'onChange', detail: describe(next) })
        }}
      />
    )
  }
  if (v.kind === 'time') {
    return (
      <TimePicker
        value={time}
        format={hours}
        minuteStep={minuteStep}
        onChange={(next) => {
          setTime(next)
          report({ name: 'onChange', detail: describe(next) })
        }}
      />
    )
  }

  const shared = {
    trigger: v.look === 'inline' ? ('inline' as const) : ('field' as const),
    prefix: v.look === 'inline' ? 'Due' : undefined,
    presets: v.quick ? ('forward' as const) : undefined,
    clearable: v.clear === true,
    showRelative: v.relative === true,
    weekStartsOn: v.monday ? (1 as const) : (0 as const),
    disabledDates,
  }
  if (v.value === 'text') {
    return (
      <DatePicker
        {...shared}
        valueType="string"
        value={text}
        onChange={(next) => {
          setText(next)
          setDate(next ? new Date(`${next}T00:00:00`) : null)
          report({ name: 'onChange', detail: next ? `"${next}"` : 'null' })
        }}
      />
    )
  }
  return (
    <DatePicker
      {...shared}
      value={date}
      onChange={(next) => {
        setDate(next)
        const pad = (n: number) => String(n).padStart(2, '0')
        setText(next ? `${next.getFullYear()}-${pad(next.getMonth() + 1)}-${pad(next.getDate())}` : null)
        report({ name: 'onChange', detail: describe(next) })
      }}
    />
  )
}

function tag(name: string, props: (string | false)[]) {
  return `<${name}\n${props.filter(Boolean).map((p) => `  ${p}`).join('\n')}\n/>`
}

const NO_WEEKENDS = 'disabledDates={(date) => date.getDay() === 0 || date.getDay() === 6}'

export function code(v: TryValues): string {
  const file = (name: string, state: string, jsx: string) =>
    `import { useState } from 'react'\nimport { ${name} } from '@devalok/shilp-sutra/composed/date-picker'\n\n${state}\n\n${jsx}`

  if (v.kind === 'range') {
    return file(
      'DateRangePicker',
      'const [range, setRange] = useState({ start: null, end: null })',
      tag('DateRangePicker', [
        'startDate={range.start}',
        'endDate={range.end}',
        'onChange={setRange}',
        v.months === '2' && 'numberOfMonths={2}',
        v.quick === true && "presets={['last7days', 'last30days', 'thisMonth', 'lastMonth']}",
        v.weekdays === true && NO_WEEKENDS,
      ]),
    )
  }
  if (v.kind === 'moment') {
    return file(
      'DateTimePicker',
      'const [start, setStart] = useState(null)',
      tag('DateTimePicker', [
        'value={start}',
        'onChange={setStart}',
        `timeFormat="${v.hours}"`,
        `minuteStep={${v.step}}`,
        v.weekdays === true && NO_WEEKENDS,
      ]),
    )
  }
  if (v.kind === 'time') {
    return file(
      'TimePicker',
      'const [time, setTime] = useState(null)',
      tag('TimePicker', ['value={time}', 'onChange={setTime}', v.hours === '24h' && 'format="24h"', `minuteStep={${v.step}}`]),
    )
  }
  return file(
    'DatePicker',
    `const [due, setDue] = useState(null)${v.value === 'text' ? " // '2026-07-24'" : ''}`,
    tag('DatePicker', [
      v.value === 'text' && 'valueType="string"',
      'value={due}',
      'onChange={setDue}',
      v.look === 'inline' && 'trigger="inline"',
      v.look === 'inline' && 'prefix="Due"',
      v.quick === true && 'presets="forward"',
      v.clear === true && 'clearable',
      v.relative === true && 'showRelative',
      v.monday === true && 'weekStartsOn={1}',
      v.weekdays === true && NO_WEEKENDS,
    ]),
  )
}

/** A Date is a moment. East of UTC, midnight here is still the day before there. */
function DayTrap({ events, values }: { events: TryEvent[]; values: TryValues }) {
  const picked = events[0]?.detail
  if (!picked || values.kind !== 'day' || values.value !== 'date' || picked === 'null') return null
  const [printed, json] = picked.split(', as JSON ')
  const here = new Date(printed)
  const saved = json?.slice(8, 10)
  if (!saved || Number.isNaN(here.getTime())) return null
  const shifts = Number(saved) !== here.getDate()
  return (
    <p className="max-w-prose text-ds-md text-surface-fg">
      {shifts
        ? `Look at the day: you picked ${here.getDate()}, and the saved text says ${Number(saved)}. For a day without a time, change the value to Text.`
        : 'The day is the same in both here. For someone in India the saved text says the day before. For a day without a time, change the value to Text.'}
    </p>
  )
}

const KEYS: { keys: string[]; does: string }[] = [
  { keys: ['ArrowLeft', 'ArrowRight'], does: 'One day back or forward' },
  { keys: ['ArrowUp', 'ArrowDown'], does: 'One week back or forward' },
  { keys: ['Home', 'End'], does: 'Start or end of the week' },
  { keys: ['PageUp', 'PageDown'], does: 'One month back or forward. With Shift, one year' },
  { keys: ['Enter', ' '], does: 'Picks the day' },
]
const KEY_NAMES: Record<string, string> = {
  ArrowLeft: '←',
  ArrowRight: '→',
  ArrowUp: '↑',
  ArrowDown: '↓',
  PageUp: 'Page Up',
  PageDown: 'Page Down',
  ' ': 'Space',
}

function KeyTrainer() {
  const [month, setMonth] = useState(() => new Date())
  const [picked, setPicked] = useState<Date | null>(null)
  const [pressed, setPressed] = useState<string | null>(null)
  const root = useRef<HTMLDivElement>(null)

  const onKey = (e: KeyboardEvent) => {
    if (KEYS.some((k) => k.keys.includes(e.key))) setPressed(e.key)
  }
  const start = () => root.current?.querySelector<HTMLElement>('[role="grid"] [data-date][tabindex="0"]')?.focus()

  return (
    <div className="grid gap-ds-07 sm:grid-cols-[auto_minmax(0,1fr)]">
      <div className="flex flex-col items-start gap-ds-04">
        {/* The calendar inside handles the keys; this only watches which one was pressed. */}
        <div ref={root} onKeyDownCapture={onKey}>
          <CalendarGrid currentMonth={month} onMonthChange={setMonth} selected={picked} onSelect={setPicked} />
        </div>
        <Button variant="soft" size="sm" onClick={start}>
          Put the focus on a day
        </Button>
      </div>
      <table aria-label="Keys in the calendar" className="w-full self-start text-ds-md">
        <tbody>
          {KEYS.map(({ keys, does }) => {
            const now = pressed !== null && keys.includes(pressed)
            return (
              <tr key={does} className="border-b border-surface-border-subtle last:border-b-0">
                <th scope="row" className="py-ds-03 pr-ds-05 text-left font-normal whitespace-nowrap">
                  {keys.map((k) => (
                    <kbd
                      key={k}
                      className={`mr-ds-02 inline-block rounded-control-inner border px-ds-03 py-ds-01 font-mono text-ds-sm text-surface-fg ${k === pressed ? 'border-surface-fg font-semibold' : 'border-surface-border-strong'}`}
                    >
                      {KEY_NAMES[k] ?? k}
                    </kbd>
                  ))}
                </th>
                <td className={`py-ds-03 ${now ? 'font-semibold text-surface-fg' : 'text-surface-fg-muted'}`}>{does}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

function States() {
  const hydrated = useHydrated()
  const [leave, setLeave] = useState<string | null>(null)
  const [delivery, setDelivery] = useState<string | null>(null)
  const [paid, setPaid] = useState<string | null>('2026-01-15')
  return (
    <div className="grid gap-ds-07 sm:grid-cols-2">
      <FormField required state={leave ? 'helper' : 'error'}>
        <Label>First day of leave</Label>
        <DatePicker valueType="string" value={leave} onChange={setLeave} placeholder="Pick a day" />
        <FormHelperText>{leave ? 'Your lead gets this today.' : 'Pick the first day you are away.'}</FormHelperText>
      </FormField>
      <FormField>
        <Label>Delivery day</Label>
        <DatePicker
          valueType="string"
          value={delivery}
          onChange={setDelivery}
          placeholder="Pick a weekday"
          disabledDates={isWeekend}
        />
        <FormHelperText>We do not deliver on Saturday and Sunday.</FormHelperText>
      </FormField>
      <div className="flex flex-col items-start gap-ds-03">
        <p className="text-ds-md font-medium text-surface-fg">Late, in a task</p>
        {/* The number of days depends on today, so it waits for the visitor's clock. */}
        <div className="min-h-9">
          {hydrated && (
            <DatePicker valueType="string" value={paid} onChange={setPaid} trigger="inline" prefix="Due" showRelative clearable placeholder="Set a due date" />
          )}
        </div>
        <p className="text-ds-sm text-surface-fg-muted">The colour says late, and so do the words.</p>
      </div>
      <div className="flex flex-col items-start gap-ds-03">
        <p className="text-ds-md font-medium text-surface-fg">A time that cannot be changed</p>
        <TimePicker disabled value={new Date(2026, 0, 1, 9, 30)} onChange={() => {}} />
        <p className="text-ds-sm text-surface-fg-muted">Say next to it why it is fixed.</p>
      </div>
    </div>
  )
}

export function DatePickerExperience() {
  const { values, set, load } = useTry(fields)
  const hydrated = useHydrated()
  const show = (next: TryValues) => () => {
    load(next)
    document.getElementById('preview')?.scrollIntoView()
  }
  const setUp = (next: TryValues, name: string) => (
    <Button variant="soft" size="sm" aria-label={`Set it up: ${name}`} onClick={show(next)}>
      Set it up
    </Button>
  )

  return (
    <div className="mb-ds-09 flex flex-col gap-ds-09">
      <section aria-labelledby="preview" className="flex flex-col gap-ds-05">
        <SectionTitle id="preview">Try it</SectionTitle>
        <Workbench
          slug="date-picker"
          title="DatePicker"
          fields={fields}
          values={values}
          onChange={set}
          onReset={() => load({})}
          Demo={DatePickerDemo}
          code={code}
          hears="Pick something, and the value your code gets is shown here."
          got={(events) => <DayTrap events={events} values={values} />}
        />
      </section>

      <section aria-labelledby="which-one" className="flex flex-col gap-ds-04">
        <SectionTitle id="which-one">Which one to use</SectionTitle>
        <Choose
          label="Which date control to use"
          rows={[
            {
              need: 'A due date or a delivery day',
              use: 'DatePicker with a text value',
              why: 'A day has no time, so it must not move with the time zone.',
              action: setUp({ kind: 'day', value: 'text', quick: true, clear: true, relative: true }, 'a due date'),
            },
            {
              need: 'From one day to another, such as leave',
              use: 'DateRangePicker',
              why: 'People see both ends and the days between.',
              action: setUp({ kind: 'range', months: '2' }, 'from one day to another'),
            },
            {
              need: 'The dates of a report',
              use: 'DateRangePicker with quick picks',
              why: 'Most people want last month, and that is one click.',
              action: setUp({ kind: 'range', quick: true }, 'the dates of a report'),
            },
            {
              need: 'A meeting',
              use: 'DateTimePicker',
              why: 'A moment. Here a Date is the right value.',
              action: setUp({ kind: 'moment', step: '15', weekdays: true }, 'a meeting'),
            },
            {
              need: 'An opening time',
              use: 'TimePicker',
              why: 'Only the hours and minutes of the value count.',
              action: setUp({ kind: 'time', step: '30' }, 'an opening time'),
            },
            {
              need: 'A date of birth',
              use: 'Input',
              why: 'Nobody wants to page back forty years. Typing is faster.',
              action: (
                <Button asChild variant="soft" size="sm">
                  <a href="/components/input">Go to Input</a>
                </Button>
              ),
            },
          ]}
        />
      </section>

      <section aria-labelledby="states" className="flex flex-col gap-ds-05">
        <SectionTitle id="states">In a form</SectionTitle>
        <States />
      </section>

      <section aria-labelledby="keyboard" className="flex flex-col gap-ds-05">
        <SectionTitle id="keyboard">Try the keyboard</SectionTitle>
        <div className="min-h-80">{hydrated && <KeyTrainer />}</div>
      </section>
    </div>
  )
}

export function DatePickerFrame() {
  return <FramedDemo fields={fields} Demo={DatePickerDemo} />
}
