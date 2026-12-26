'use client'

import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import {
  addDays,
  addMonths,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  isWithinInterval,
  startOfDay,
  startOfMonth,
  startOfWeek,
  subMonths,
} from 'date-fns'
import * as React from 'react'

import { Icon } from '../../ui/icon'
import { cn } from '../../ui/lib/utils'

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
/** Default first column of the grid (0 = Sunday, as date-fns' default). The `weekStartsOn` prop overrides it. */
const WEEK_STARTS_ON = 0

/**
 * Moves focus to the calendar's single Tab stop (the selected day, else
 * today, else the first available day) inside `root`. The pickers call it from
 * the popover's `onOpenAutoFocus`, so opening a picker lands on a day instead
 * of the "Previous month" button. Returns false when there is no such day.
 */
export function focusCalendarTabStop(root: EventTarget | null): boolean {
  if (!(root instanceof HTMLElement)) return false
  const day = root.querySelector<HTMLElement>('[role="grid"] [data-date][tabindex="0"]')
  if (!day) return false
  day.focus()
  return true
}

export interface CalendarEvent {
  date: Date
  color?: string
  label?: string
}

export interface CalendarGridProps extends Omit<React.ComponentPropsWithoutRef<'div'>, 'onSelect'> {
  currentMonth: Date
  selected?: Date | null
  rangeStart?: Date | null
  rangeEnd?: Date | null
  hoverDate?: Date | null
  onSelect: (date: Date) => void
  onHover?: (date: Date | null) => void
  onMonthChange: (date: Date) => void
  onHeaderClick?: () => void
  disabledDates?: (date: Date) => boolean
  minDate?: Date
  maxDate?: Date
  /** Hide the previous-month navigation arrow */
  hidePrevNav?: boolean
  /** Hide the next-month navigation arrow */
  hideNextNav?: boolean
  /** Events to display as dot indicators on dates */
  events?: CalendarEvent[]
  /** First day of the week: 0 = Sunday, 1 = Monday. @default 0 */
  weekStartsOn?: 0 | 1
  /**
   * The day to mark as today (and to land on when nothing is selected).
   * Pass it to follow a time zone other than the device's. @default new Date()
   */
  today?: Date
}

export const CalendarGrid = React.forwardRef<HTMLDivElement, CalendarGridProps>(
  function CalendarGrid({
  currentMonth,
  selected,
  rangeStart,
  rangeEnd,
  hoverDate,
  onSelect,
  onHover,
  onMonthChange,
  onHeaderClick,
  disabledDates,
  minDate,
  maxDate,
  hidePrevNav,
  hideNextNav,
  events,
  weekStartsOn = WEEK_STARTS_ON,
  today: todayProp,
  className,
  ...props
}, forwardedRef) {
  const today = todayProp ?? new Date()
  const gridRef = React.useRef<HTMLDivElement>(null)

  const eventsByDate = React.useMemo(() => {
    const map = new Map<string, CalendarEvent[]>()
    if (!events) return map
    for (const evt of events) {
      const key = format(evt.date, 'yyyy-MM-dd')
      const arr = map.get(key) ?? []
      arr.push(evt)
      map.set(key, arr)
    }
    return map
  }, [events])

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const calendarStart = startOfWeek(monthStart, { weekStartsOn })
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn })

  const days: Date[] = []
  let day = calendarStart
  while (day <= calendarEnd) {
    days.push(day)
    day = addDays(day, 1)
  }
  const weekdayOrder = Array.from({ length: 7 }, (_, i) => (i + weekStartsOn) % 7)
  const weeks: Date[][] = []
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7))

  const isDateDisabled = (date: Date): boolean => {
    if (disabledDates?.(date)) return true
    if (minDate && isBefore(date, startOfDay(minDate))) return true
    if (maxDate && isAfter(date, startOfDay(maxDate))) return true
    return false
  }

  const isInRange = (date: Date) => {
    if (rangeStart && rangeEnd) {
      const start = isBefore(rangeStart, rangeEnd) ? rangeStart : rangeEnd
      const end = isAfter(rangeEnd, rangeStart) ? rangeEnd : rangeStart
      return isWithinInterval(date, { start, end })
    }
    if (rangeStart && hoverDate) {
      const start = isBefore(rangeStart, hoverDate) ? rangeStart : hoverDate
      const end = isAfter(hoverDate, rangeStart) ? hoverDate : rangeStart
      return isWithinInterval(date, { start, end })
    }
    return false
  }

  const isRangeEdge = (date: Date) => {
    if (rangeStart && isSameDay(date, rangeStart)) return true
    if (rangeEnd && isSameDay(date, rangeEnd)) return true
    return false
  }

  const isAvailable = (date: Date) => isSameMonth(date, currentMonth) && !isDateDisabled(date)

  // Roving tabindex: exactly one day is in the Tab order. It is the day the
  // user last focused (while it is in this month and available), else the
  // selected day / range start, else today, else the first available day.
  const [focusedKey, setFocusedKey] = React.useState<string | null>(null)
  const pickDefaultTabStop = (): Date | undefined => {
    const anchor = selected ?? rangeStart
    if (anchor && isAvailable(anchor)) return anchor
    if (isAvailable(today)) return today
    return days.find(isAvailable)
  }
  const focusedDate = focusedKey ? new Date(focusedKey + 'T00:00:00') : null
  const tabStop = focusedDate && isAvailable(focusedDate) ? focusedDate : pickDefaultTabStop()
  const tabStopKey = tabStop ? format(tabStop, 'yyyy-MM-dd') : null

  // A key that crosses a month edge asks the parent for the new month, then
  // focuses the target day once that month has rendered.
  const pendingFocus = React.useRef<Date | null>(null)
  const monthKey = format(currentMonth, 'yyyy-MM')
  React.useLayoutEffect(() => {
    const target = pendingFocus.current
    if (!target || !gridRef.current) return
    pendingFocus.current = null
    // Some parents move one month per call (schedule-send); fall back to the
    // default tab stop of whatever month is now shown.
    const key = isAvailable(target) ? format(target, 'yyyy-MM-dd') : tabStopKey
    if (!key) return
    setFocusedKey(key)
    gridRef.current.querySelector<HTMLButtonElement>(`[data-date="${key}"]`)?.focus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthKey])

  const focusDate = (target: Date) => {
    if (!gridRef.current) return
    if (isSameMonth(target, currentMonth)) {
      const dateStr = format(target, 'yyyy-MM-dd')
      setFocusedKey(dateStr)
      gridRef.current.querySelector<HTMLButtonElement>(`[data-date="${dateStr}"]`)?.focus()
    } else {
      // Date is in a different month — navigate there and focus after render
      pendingFocus.current = target
      onMonthChange(startOfMonth(target))
    }
  }

  /** Walk from `target` in `step` days until a day that is not disabled. */
  const skipDisabled = (target: Date, step: 1 | -1): Date | null => {
    let d = target
    for (let i = 0; i < 366; i++) {
      if (!isDateDisabled(d)) return d
      d = addDays(d, step)
    }
    return null
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement
    const dateStr = target.getAttribute('data-date')
    if (!dateStr) return

    const current = new Date(dateStr + 'T00:00:00')
    const offset = (current.getDay() - weekStartsOn + 7) % 7
    let next: Date | null = null
    let step: 1 | -1 = 1

    switch (e.key) {
      case 'ArrowLeft':
        next = addDays(current, -1)
        step = -1
        break
      case 'ArrowRight':
        next = addDays(current, 1)
        break
      case 'ArrowUp':
        next = addDays(current, -7)
        step = -1
        break
      case 'ArrowDown':
        next = addDays(current, 7)
        break
      case 'Home':
        // Start of the week; if that day is unavailable, the nearest one after it
        next = addDays(current, -offset)
        break
      case 'End':
        next = addDays(current, 6 - offset)
        step = -1
        break
      case 'PageUp':
        next = addMonths(current, e.shiftKey ? -12 : -1)
        step = -1
        break
      case 'PageDown':
        next = addMonths(current, e.shiftKey ? 12 : 1)
        break
      case 'Enter':
      case ' ': {
        e.preventDefault()
        if (!isDateDisabled(current) && isSameMonth(current, currentMonth)) {
          onSelect(current)
        }
        return
      }
      default:
        return
    }

    e.preventDefault()
    const landing = skipDisabled(next, step)
    if (landing) focusDate(landing)
  }

  return (
    <div ref={forwardedRef} {...props} className={cn("w-[252px]", className)}>
      <div className="flex items-center justify-between px-ds-02 pb-ds-04">
        {hidePrevNav ? (
          <span className="h-ds-xs-plus w-ds-xs-plus" />
        ) : (
          <button
            type="button"
            onClick={() => onMonthChange(subMonths(currentMonth, 1))}
            className="inline-flex h-ds-xs-plus w-ds-xs-plus items-center justify-center rounded-control text-surface-fg-subtle transition-colors duration-fast-01 ease-productive-standard hover:bg-surface-panel-hover hover:text-surface-fg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9"
            aria-label="Previous month"
          >
            <Icon icon={IconChevronLeft} size="sm" stroke="light" />
          </button>
        )}
        <button
          type="button"
          onClick={onHeaderClick}
          className={cn(
            'text-body-md font-semibold text-surface-fg',
            onHeaderClick &&
              'cursor-pointer rounded-control px-ds-02 transition-colors duration-fast-01 ease-productive-standard hover:bg-surface-panel-hover',
          )}
          aria-label={
            onHeaderClick
              ? `${format(currentMonth, 'MMMM yyyy')}, switch to month/year view`
              : undefined
          }
        >
          {format(currentMonth, 'MMMM yyyy')}
        </button>
        {hideNextNav ? (
          <span className="h-ds-xs-plus w-ds-xs-plus" />
        ) : (
          <button
            type="button"
            onClick={() => onMonthChange(addMonths(currentMonth, 1))}
            className="inline-flex h-ds-xs-plus w-ds-xs-plus items-center justify-center rounded-control text-surface-fg-subtle transition-colors duration-fast-01 ease-productive-standard hover:bg-surface-panel-hover hover:text-surface-fg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9"
            aria-label="Next month"
          >
            <Icon icon={IconChevronRight} size="sm" stroke="light" />
          </button>
        )}
      </div>

      {/* Roving tabindex: the grid itself is not a Tab stop; exactly one day inside it is. */}
      {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus */}
      <div
        ref={gridRef}
        role="grid"
        aria-label="Calendar"
        onKeyDown={handleKeyDown}
      >
        <div role="row" className="grid grid-cols-7 gap-0">
          {weekdayOrder.map((i) => (
            <div
              key={WEEKDAYS[i]}
              role="columnheader"
              aria-label={WEEKDAYS_LONG[i]}
              className="flex h-ds-sm items-center justify-center text-label-xs font-semibold uppercase tracking-wider text-surface-fg-subtle"
            >
              {WEEKDAYS[i]}
            </div>
          ))}
        </div>

        {weeks.map((week, wi) => (
          <div key={wi} role="row" className="grid grid-cols-7 gap-0">
            {week.map((d) => {
              const inMonth = isSameMonth(d, currentMonth)
              const disabled = isDateDisabled(d)
              const isSelected = selected && isSameDay(d, selected)
              const inRange = isInRange(d)
              const edge = isRangeEdge(d)
              const isToday = isSameDay(d, today)
              const dateKey = format(d, 'yyyy-MM-dd')
              const dayEvents = eventsByDate.get(dateKey) ?? []

              return (
                <button
                  key={dateKey}
                  type="button"
                  role="gridcell"
                  data-date={dateKey}
                  tabIndex={dateKey === tabStopKey ? 0 : -1}
                  disabled={!inMonth || disabled}
                  onClick={() => {
                    if (inMonth && !disabled) onSelect(d)
                  }}
                  onFocus={() => setFocusedKey(dateKey)}
                  onMouseEnter={() => onHover?.(d)}
                  onMouseLeave={() => onHover?.(null)}
                  aria-label={format(d, 'EEEE, MMMM d, yyyy')}
                  aria-selected={isSelected || edge || undefined}
                  aria-disabled={!inMonth || disabled || undefined}
                  aria-current={isToday && inMonth ? 'date' : undefined}
                  // Days of the next/previous month are invisible spacers
                  aria-hidden={!inMonth || undefined}
                  className={cn(
                    'relative flex h-ds-sm w-ds-sm-plus items-center justify-center rounded-control text-body-md font-body transition-colors duration-fast-01 ease-productive-standard',
                    'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9 focus-visible:ring-offset-1 focus-visible:ring-offset-surface-overlay',
                    !inMonth && 'pointer-events-none opacity-0',
                    inMonth && disabled && 'opacity-action-disabled pointer-events-none cursor-not-allowed',
                    inMonth && !disabled && !isSelected && !edge && !inRange &&
                      'text-surface-fg hover:bg-surface-panel-hover',
                    inRange && !edge &&
                      'rounded-none bg-surface-panel-hover text-surface-fg',
                    (isSelected || edge) &&
                      'bg-accent-9 text-accent-fg hover:bg-accent-10',
                    isToday && !isSelected && !edge && !disabled &&
                      'font-semibold text-accent-11',
                  )}
                >
                  {format(d, 'd')}
                  {dayEvents.length > 0 && (
                    <span className="flex gap-px justify-center absolute bottom-[2px] left-0 right-0">
                      {dayEvents.slice(0, 3).map((evt, idx) => (
                        <span
                          key={idx}
                          data-event-dot
                          className="h-ds-02 w-ds-02 rounded-pill"
                          style={{ backgroundColor: evt.color ?? 'var(--color-accent-9)' }}
                        />
                      ))}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
},
)

CalendarGrid.displayName = 'CalendarGrid'
