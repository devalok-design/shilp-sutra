'use client'

import { IconCalendarEvent } from '@tabler/icons-react'
import { addMonths,format, isAfter, isBefore, setMonth, setYear } from 'date-fns'
import * as React from 'react'

import { Icon } from '../../ui/icon'
import { cn } from '../../ui/lib/utils'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../../ui/popover'
import { CalendarGrid, focusCalendarTabStop } from './calendar-grid'
import { MonthPicker } from './month-picker'
import type { PresetKey } from './presets'
import { Presets } from './presets'
import { usePickerField } from './use-picker-field'
import { YearPicker } from './year-picker'

type CalendarView = 'days' | 'months' | 'years'

export interface DateRangePickerProps extends Omit<React.ComponentPropsWithoutRef<'button'>, 'onChange'> {
  startDate?: Date | null
  endDate?: Date | null
  onChange?: (range: { start: Date | null; end: Date | null }) => void
  placeholder?: string
  className?: string
  formatStr?: string
  minDate?: Date
  maxDate?: Date
  disabledDates?: (date: Date) => boolean
  /** Show a presets sidebar with quick date range selections */
  presets?: PresetKey[]
  /** Number of calendar months to display side by side (default: 1) */
  numberOfMonths?: number
}

const DateRangePicker = React.forwardRef<HTMLButtonElement, DateRangePickerProps>(
  function DateRangePicker(
    {
      startDate,
      endDate,
      onChange,
      placeholder = 'Pick a date range',
      className,
      formatStr = 'MMM d, yyyy',
      minDate,
      maxDate,
      disabledDates,
      presets,
      numberOfMonths = 1,
      ...props
    },
    ref,
  ) {
  const [open, setOpen] = React.useState(false)
  const [currentMonth, setCurrentMonth] = React.useState(
    startDate ?? new Date(),
  )
  const [rangeStart, setRangeStart] = React.useState<Date | null>(
    startDate ?? null,
  )
  const [rangeEnd, setRangeEnd] = React.useState<Date | null>(
    endDate ?? null,
  )
  const [hoverDate, setHoverDate] = React.useState<Date | null>(null)
  const [view, setView] = React.useState<CalendarView>('days')

  const monthCount = Math.max(1, numberOfMonths)

  React.useEffect(() => {
    setRangeStart(startDate ?? null)
    setRangeEnd(endDate ?? null)
  }, [startDate, endDate])

  // Reset view when popover closes
  React.useEffect(() => {
    if (!open) setView('days')
  }, [open])

  const handleSelect = (date: Date) => {
    if (!rangeStart || (rangeStart && rangeEnd)) {
      setRangeStart(date)
      setRangeEnd(null)
    } else {
      const start = isBefore(date, rangeStart) ? date : rangeStart
      const end = isAfter(date, rangeStart) ? date : rangeStart
      setRangeStart(start)
      setRangeEnd(end)
      onChange?.({ start, end })
      setOpen(false)
    }
  }

  const handlePresetSelect = (start: Date, end: Date) => {
    setRangeStart(start)
    setRangeEnd(end)
    onChange?.({ start, end })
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

  const displayText = () => {
    if (rangeStart && rangeEnd) {
      return `${format(rangeStart, formatStr)} - ${format(rangeEnd, formatStr)}`
    }
    return placeholder
  }

  const { triggerProps, requiredHintId } = usePickerField(props, {
    label: rangeStart && rangeEnd ? `Change date range, ${displayText()}` : placeholder,
    fieldLabel: displayText(),
  })

  const renderCalendarGrids = () => {
    if (monthCount === 1) {
      return (
        <CalendarGrid
          currentMonth={currentMonth}
          rangeStart={rangeStart}
          rangeEnd={rangeEnd}
          hoverDate={hoverDate}
          onSelect={handleSelect}
          onHover={setHoverDate}
          onMonthChange={setCurrentMonth}
          onHeaderClick={handleHeaderClick}
          disabledDates={disabledDates}
          minDate={minDate}
          maxDate={maxDate}
        />
      )
    }

    return (
      <div className="flex flex-row gap-ds-04 max-sm:flex-col">
        {Array.from({ length: monthCount }, (_, i) => (
          <CalendarGrid
            key={i}
            currentMonth={addMonths(currentMonth, i)}
            rangeStart={rangeStart}
            rangeEnd={rangeEnd}
            hoverDate={hoverDate}
            onSelect={handleSelect}
            onHover={setHoverDate}
            onMonthChange={(date) => {
              // Adjust so the first grid stays in sync
              setCurrentMonth(addMonths(date, -i))
            }}
            onHeaderClick={handleHeaderClick}
            disabledDates={disabledDates}
            minDate={minDate}
            maxDate={maxDate}
            hidePrevNav={i > 0}
            hideNextNav={i < monthCount - 1}
          />
        ))}
      </div>
    )
  }

  const renderView = () => {
    switch (view) {
      case 'years':
        return (
          <YearPicker
            currentYear={currentMonth.getFullYear()}
            selectedYear={rangeStart?.getFullYear()}
            onYearSelect={handleYearSelect}
            minDate={minDate}
            maxDate={maxDate}
          />
        )
      case 'months':
        return (
          <MonthPicker
            currentYear={currentMonth.getFullYear()}
            selectedMonth={rangeStart?.getMonth()}
            onMonthSelect={handleMonthSelect}
            minDate={minDate}
            maxDate={maxDate}
          />
        )
      default:
        return renderCalendarGrids()
    }
  }

  const hasPresets = presets && presets.length > 0

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          ref={ref}
          type="button"
          {...props}
          {...triggerProps}
          className={cn(
            'inline-flex h-ds-sm-plus items-center gap-ds-03 rounded-surface border border-surface-border-interactive bg-surface-panel-hover px-ds-04 text-left transition-colors duration-fast-01 ease-productive-standard',
            'hover:border-surface-border-interactive-strong',
            'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9 focus-visible:ring-offset-2',
            className,
          )}
        >
          <Icon icon={IconCalendarEvent} size="sm" stroke="light" className="text-surface-fg-subtle" />
          <span
            className={cn(
              'text-body-md',
              rangeStart && rangeEnd
                ? 'text-surface-fg'
                : 'text-surface-fg-subtle',
            )}
          >
            {displayText()}
          </span>
          {requiredHintId && <span hidden id={requiredHintId}>Required</span>}
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto border-surface-border-strong bg-surface-overlay p-ds-04"
        align="start"
        sideOffset={4}
        aria-label="Choose a date range"
        onOpenAutoFocus={(e) => {
          // Open onto the selected day (or today), not the "Previous month" button
          if (focusCalendarTabStop(e.target)) e.preventDefault()
        }}
      >
        {hasPresets ? (
          <div className="flex flex-row gap-ds-04 max-sm:flex-col">
            {/* Below sm (the phone bottom sheet) presets become a wrapping chip row above the calendar */}
            <div className="min-w-[140px] border-r border-surface-border-strong pr-ds-04 max-sm:min-w-0 max-sm:border-r-0 max-sm:border-b max-sm:pr-0 max-sm:pb-ds-04">
              <Presets
                presets={presets}
                onSelect={handlePresetSelect}
                className="max-sm:flex-row max-sm:flex-wrap max-sm:gap-ds-02 max-sm:[&>button]:w-auto max-sm:[&>button]:rounded-pill max-sm:[&>button]:border max-sm:[&>button]:border-surface-border-strong"
              />
            </div>
            <div>{renderView()}</div>
          </div>
        ) : (
          renderView()
        )}
      </PopoverContent>
    </Popover>
  )
  },
)

DateRangePicker.displayName = 'DateRangePicker'

export { DateRangePicker }
