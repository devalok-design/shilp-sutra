'use client'

import { IconCalendarEvent } from '@tabler/icons-react'
import { format, setMonth, setYear } from 'date-fns'
import * as React from 'react'

import { Icon } from '../../ui/icon'
import {
  addDays,
  addMonths,
  type DateOnly,
  formatDateOnly,
  formatDMY,
  isDateOnly,
  nextWeekday,
  parseDateOnly,
  relativeLabel,
  toDateOnly,
  todayIn,
} from '../../ui/lib/date-utils'
import { cn } from '../../ui/lib/utils'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../../ui/popover'
import { CalendarGrid, focusCalendarTabStop } from './calendar-grid'
import { MonthPicker } from './month-picker'
import { usePickerField } from './use-picker-field'
import { YearPicker } from './year-picker'

type CalendarView = 'days' | 'months' | 'years'

/** A quick pick shown beside the calendar, e.g. "Next Monday". */
export interface DatePreset {
  label: string
  /** The day this preset means, worked out from today (`'YYYY-MM-DD'`, in the picker's `timeZone`). */
  get: (today: DateOnly) => DateOnly
}

/**
 * The `presets="forward"` set: Today, Tomorrow, Next Monday, In 1 week,
 * In 2 weeks, Next month (the same date next month, clamped to its end).
 */
export const FORWARD_DATE_PRESETS: readonly DatePreset[] = [
  { label: 'Today', get: (t) => t },
  { label: 'Tomorrow', get: (t) => addDays(t, 1) },
  { label: 'Next Monday', get: (t) => nextWeekday(t, 1) },
  { label: 'In 1 week', get: (t) => addDays(t, 7) },
  { label: 'In 2 weeks', get: (t) => addDays(t, 14) },
  { label: 'Next month', get: (t) => addMonths(t, 1) },
]

/** Props shared by both value types. */
interface DatePickerSharedProps extends Omit<React.ComponentPropsWithoutRef<'button'>, 'onChange' | 'value'> {
  placeholder?: string
  /** date-fns format string for the trigger display. @default 'MMM d, yyyy' */
  formatStr?: string
  /** Predicate to disable specific dates (return true to disable). */
  disabledDates?: (date: Date) => boolean
  className?: string
  /**
   * IANA time zone (e.g. `'Asia/Kolkata'`) that decides what "today" is for
   * the presets, `showRelative` and the calendar's today marker.
   * @default the device's time zone
   */
  timeZone?: string
  /**
   * Quick picks beside the calendar, each showing the real date it means
   * ("Tomorrow  Sun 27 Dec"). `'forward'` is the built-in set
   * (`FORWARD_DATE_PRESETS`); or pass your own `{ label, get(today) }` list.
   */
  presets?: 'forward' | readonly DatePreset[]
  /** Adds a "Clear date" action (shown while a date is set). Picking it calls `onChange(null)`. @default false */
  clearable?: boolean
  /**
   * `'field'`: an input-shaped button for forms. `'inline'`: a line of text,
   * e.g. "Due 24 Jul 2026", for property panels.
   * @default 'field'
   */
  trigger?: 'field' | 'inline'
  /** Word shown before the date, e.g. `'Due'` gives "Due 24 Jul 2026". */
  prefix?: string
  /** Adds how far the date is from today: "· 155 days overdue", "· in 3 days", "· today". @default false */
  showRelative?: boolean
  /**
   * How the chosen date is printed. A pattern uses fixed English month names,
   * so September is "Sep", never "Sept": tokens `d dd M MM MMM MMMM yy yyyy EEE EEEE`,
   * text in single quotes kept as is. Or a function of the `'YYYY-MM-DD'` day.
   * Overrides `formatStr`. @default formatStr, or 'd MMM yyyy' when `trigger="inline"`
   */
  displayFormat?: string | ((value: DateOnly) => string)
  /** First day of the week in the calendar: 0 = Sunday, 1 = Monday. @default 0 */
  weekStartsOn?: 0 | 1
}

/**
 * A popover-based date picker with day/month/year drill-down views.
 * Supports min/max date constraints and arbitrary date disabling.
 * With `valueType="string"` the value is a `'YYYY-MM-DD'` day instead of a Date.
 */
export interface DatePickerProps extends DatePickerSharedProps {
  /** `'date'` (default): value is a Date. `'string'`: value is `'YYYY-MM-DD'` (see `DatePickerStringProps`). */
  valueType?: 'date'
  /** Currently selected date (controlled). */
  value?: Date | null
  /** Called when a date is selected. Receives null if cleared. */
  onChange?: (date: Date | null) => void
  /** Earliest selectable date. */
  minDate?: Date
  /** Latest selectable date. */
  maxDate?: Date
}

/**
 * DatePicker with a date-only value: `'YYYY-MM-DD'` in and out, so the day
 * never moves with the device's time zone.
 */
export interface DatePickerStringProps extends DatePickerSharedProps {
  valueType: 'string'
  /** Currently selected day as `'YYYY-MM-DD'` (controlled). */
  value?: DateOnly | null
  /** Called with the picked day as `'YYYY-MM-DD'`, or null when cleared. */
  onChange?: (value: DateOnly | null) => void
  /** Earliest selectable day (`'YYYY-MM-DD'` or a Date). */
  minDate?: Date | DateOnly
  /** Latest selectable day (`'YYYY-MM-DD'` or a Date). */
  maxDate?: Date | DateOnly
}

/** Reads a string value; a malformed one is reported and shown as empty. */
function readDateOnly(value: string, prop: string): Date | null {
  if (isDateOnly(value)) return parseDateOnly(value)
  console.error(`DatePicker: ${prop} "${value}" is not a 'YYYY-MM-DD' date; showing no date.`)
  return null
}

function toBound(bound: Date | DateOnly | undefined, prop: string): Date | undefined {
  if (bound == null) return undefined
  if (typeof bound === 'string') return readDateOnly(bound, prop) ?? undefined
  return bound
}

const DatePicker = React.forwardRef<HTMLButtonElement, DatePickerProps | DatePickerStringProps>(
  function DatePicker(
    {
      valueType,
      value,
      onChange,
      placeholder = 'Pick a date',
      className,
      formatStr,
      minDate: minDateProp,
      maxDate: maxDateProp,
      disabledDates,
      timeZone,
      presets: presetsProp,
      clearable = false,
      trigger = 'field',
      prefix,
      showRelative = false,
      displayFormat,
      weekStartsOn,
      ...props
    },
    ref,
  ) {
  const isString = valueType === 'string'
  const selected = React.useMemo<Date | null>(() => {
    if (value == null) return null
    if (typeof value === 'string') return readDateOnly(value, 'value')
    return value
  }, [value])
  const minDate = React.useMemo(() => toBound(minDateProp, 'minDate'), [minDateProp])
  const maxDate = React.useMemo(() => toBound(maxDateProp, 'maxDate'), [maxDateProp])

  const [open, setOpen] = React.useState(false)
  const [currentMonth, setCurrentMonth] = React.useState(
    selected ?? new Date(),
  )
  const [view, setView] = React.useState<CalendarView>('days')

  // Reset view when popover closes
  React.useEffect(() => {
    if (!open) setView('days')
  }, [open])

  const handleOpenChange = (next: boolean) => {
    // Reopen on the chosen date's month (it may have been set by a preset or
    // from outside), in the same render, so focus can land on that day.
    if (next && selected) setCurrentMonth(selected)
    setOpen(next)
  }

  const emit = (date: Date | null) => {
    if (isString) {
      (onChange as DatePickerStringProps['onChange'])?.(date ? toDateOnly(date) : null)
    } else {
      (onChange as DatePickerProps['onChange'])?.(date)
    }
  }

  const handleSelect = (date: Date) => {
    emit(date)
    setOpen(false)
  }

  const handleHeaderClick = () => {
    setView((prev) => (prev === 'days' ? 'months' : 'years'))
  }

  const handleMonthSelect = (month: number) => {
    setCurrentMonth((prev) => setMonth(prev, month))
    setView('days')
  }

  const handleYearSelect = (year: number) => {
    setCurrentMonth((prev) => setYear(prev, year))
    setView('months')
  }

  // "Today" only matters for presets, the relative text and the today marker;
  // without a time zone the calendar keeps its own `new Date()`.
  const needsToday = !!timeZone || !!presetsProp || showRelative
  const today = needsToday ? todayIn(timeZone) : null
  const calendarToday = timeZone && today ? parseDateOnly(today) : undefined

  const presets = presetsProp === 'forward' ? FORWARD_DATE_PRESETS : presetsProp
  const selectedDay = selected ? toDateOnly(selected) : null

  const isUnavailable = (date: Date) =>
    !!disabledDates?.(date) ||
    (!!minDate && date < new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate())) ||
    (!!maxDate && date > new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate()))

  let display: string | null = null
  if (selected && selectedDay) {
    if (typeof displayFormat === 'function') display = displayFormat(selectedDay)
    else if (displayFormat) display = formatDateOnly(selectedDay, displayFormat)
    else if (trigger === 'inline' && !formatStr) display = formatDMY(selectedDay)
    else display = format(selected, formatStr ?? 'MMM d, yyyy')
  }
  const relative = showRelative && selectedDay && today ? relativeLabel(selectedDay, today) : null
  const shown = display ? (prefix ? `${prefix} ${display}` : display) : null
  const spoken = shown ? `${shown}${relative ? `, ${relative.text}` : ''}` : null
  const { triggerProps, requiredHintId } = usePickerField(props, {
    label: spoken ? `Change date, ${spoken}` : placeholder,
    fieldLabel: spoken ?? placeholder,
  })

  const renderView = () => {
    switch (view) {
      case 'years':
        return (
          <YearPicker
            currentYear={currentMonth.getFullYear()}
            selectedYear={selected?.getFullYear()}
            onYearSelect={handleYearSelect}
            minDate={minDate}
            maxDate={maxDate}
          />
        )
      case 'months':
        return (
          <MonthPicker
            currentYear={currentMonth.getFullYear()}
            selectedMonth={selected?.getMonth()}
            onMonthSelect={handleMonthSelect}
            minDate={minDate}
            maxDate={maxDate}
          />
        )
      default:
        return (
          <CalendarGrid
            currentMonth={currentMonth}
            selected={selected}
            onSelect={handleSelect}
            onMonthChange={setCurrentMonth}
            onHeaderClick={handleHeaderClick}
            disabledDates={disabledDates}
            minDate={minDate}
            maxDate={maxDate}
            weekStartsOn={weekStartsOn}
            today={calendarToday}
          />
        )
    }
  }

  const showClear = clearable && !!selected
  // In the quick-pick column the Clear row is reached with the arrow keys
  // (tabIndex -1), so the column stays one Tab stop.
  const renderClear = (tabIndex?: number) => (
    <button
      type="button"
      tabIndex={tabIndex}
      onClick={() => {
        emit(null)
        setOpen(false)
      }}
      className={cn(presetRowClass, 'text-error-11')}
    >
      Clear date
    </button>
  )

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <button
          ref={ref}
          type="button"
          {...props}
          {...triggerProps}
          className={cn(
            trigger === 'inline'
              ? [
                  '-mx-ds-02 inline-flex items-center gap-ds-02 rounded-control px-ds-02 py-ds-02 text-left transition-[background-color,transform] duration-fast-02 ease-productive-standard',
                  'hover:bg-surface-panel-hover active:scale-[0.97] motion-reduce:active:scale-100',
                  'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9 focus-visible:ring-offset-1',
                ]
              : [
                  'inline-flex h-ds-sm-plus items-center gap-ds-03 rounded-surface border border-surface-border-interactive bg-surface-panel-hover px-ds-04 text-left transition-colors duration-fast-01 ease-productive-standard',
                  'hover:border-surface-border-interactive-strong',
                  'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9 focus-visible:ring-offset-2',
                ],
            className,
          )}
        >
          <Icon
            icon={IconCalendarEvent}
            size={trigger === 'inline' ? 'xs' : 'sm'}
            stroke="light"
            className={cn(
              relative?.overdue
                ? 'text-error-9'
                : relative?.soon
                  ? 'text-warning-9'
                  : 'text-surface-fg-subtle',
            )}
          />
          <span
            className={cn(
              'text-body-md',
              shown
                ? relative?.overdue ? 'text-error-11' : 'text-surface-fg'
                : 'text-surface-fg-subtle',
            )}
          >
            {shown ?? placeholder}
          </span>
          {relative && (
            <span
              className={cn(
                'text-body-sm',
                relative.overdue
                  ? 'text-error-11'
                  : relative.soon
                    ? 'text-warning-11'
                    : 'text-surface-fg-subtle',
              )}
            >
              · {relative.text}
            </span>
          )}
          {requiredHintId && <span hidden id={requiredHintId}>Required</span>}
        </button>
      </PopoverTrigger>
      <PopoverContent
        className={cn(
          'w-auto border-surface-border-strong bg-surface-overlay p-ds-04',
          presets && 'flex flex-col gap-ds-05 md:flex-row',
        )}
        align="start"
        sideOffset={4}
        aria-label="Choose a date"
        onOpenAutoFocus={(e) => {
          // Open onto the selected day (or today), not the "Previous month" button
          if (focusCalendarTabStop(e.target)) e.preventDefault()
        }}
      >
        {presets && today ? (
          <>
            <PresetList
              presets={presets}
              today={today}
              selectedDay={selectedDay}
              isUnavailable={isUnavailable}
              onPick={(day) => handleSelect(parseDateOnly(day))}
              footer={showClear ? renderClear(-1) : null}
            />
            <div>{renderView()}</div>
          </>
        ) : (
          <>
            {renderView()}
            {showClear && <div className="mt-ds-03 flex flex-col">{renderClear()}</div>}
          </>
        )}
      </PopoverContent>
    </Popover>
  )
  },
)

DatePicker.displayName = 'DatePicker'

const presetRowClass =
  'flex w-full items-center justify-between gap-ds-04 rounded-control px-ds-03 py-ds-02 text-left text-body-md transition-colors duration-fast-01 ease-productive-standard hover:bg-surface-panel-hover focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9 disabled:pointer-events-none disabled:opacity-action-disabled'

/**
 * The quick-pick column: one Tab stop, ArrowUp/ArrowDown/Home/End move inside
 * it. Each row shows the real date it means.
 */
function PresetList({
  presets,
  today,
  selectedDay,
  isUnavailable,
  onPick,
  footer,
}: {
  presets: readonly DatePreset[]
  today: DateOnly
  selectedDay: DateOnly | null
  isUnavailable: (date: Date) => boolean
  onPick: (day: DateOnly) => void
  footer: React.ReactNode
}) {
  const rows = presets.map((p) => {
    const day = p.get(today)
    return { label: p.label, day, disabled: isUnavailable(parseDateOnly(day)) }
  })
  const listRef = React.useRef<HTMLDivElement>(null)
  const firstEnabled = Math.max(0, rows.findIndex((r) => !r.disabled))
  const [active, setActive] = React.useState(firstEnabled)
  const tabStop = rows[active] && !rows[active].disabled ? active : firstEnabled

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const buttons = Array.from(
      listRef.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? [],
    )
    const at = buttons.indexOf(e.target as HTMLButtonElement)
    if (at === -1) return
    let next: number
    if (e.key === 'ArrowDown') next = (at + 1) % buttons.length
    else if (e.key === 'ArrowUp') next = (at - 1 + buttons.length) % buttons.length
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = buttons.length - 1
    else return
    e.preventDefault()
    buttons[next].focus()
  }

  return (
    <div
      ref={listRef}
      role="toolbar"
      aria-label="Quick dates"
      aria-orientation="vertical"
      className="flex min-w-[200px] flex-col gap-px"
      onKeyDown={onKeyDown}
    >
      {rows.map((r, i) => (
        <button
          key={r.label}
          type="button"
          tabIndex={i === tabStop ? 0 : -1}
          disabled={r.disabled}
          onFocus={() => setActive(i)}
          onClick={() => onPick(r.day)}
          aria-label={`${r.label}, ${formatDateOnly(r.day, 'EEEE d MMMM yyyy')}`}
          className={cn(presetRowClass, r.day === selectedDay && 'bg-surface-panel-active')}
        >
          <span className="whitespace-nowrap text-surface-fg">{r.label}</span>
          <span className="whitespace-nowrap text-body-sm text-surface-fg-subtle">
            {formatDMY(r.day, { year: false, weekday: true })}
          </span>
        </button>
      ))}
      {footer && <div className="mt-auto pt-ds-03">{footer}</div>}
    </div>
  )
}

export { DatePicker }
