import type { Meta, StoryObj } from '@storybook/react-vite'
import { format } from 'date-fns'
import { useState } from 'react'
import { expect, userEvent, waitFor, within } from 'storybook/test'

import { FormField, FormHelperText } from '../ui/form'
import { Label } from '../ui/label'
import { CalendarGrid, DatePicker, DateRangePicker, DateTimePicker, TimePicker } from './date-picker'

// --- DatePicker ---

const datePickerMeta: Meta<typeof DatePicker> = {
  title: 'Components/Selectors/DatePicker',
  component: DatePicker,
  tags: ['autodocs', 'stable'],
}
export default datePickerMeta
type DatePickerStory = StoryObj<typeof DatePicker>

export const Default: DatePickerStory = {
  parameters: { chromatic: { delay: 500 } },
  args: {},
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    // Click the trigger to open the calendar popover
    await userEvent.click(canvas.getByRole('button', { name: /pick a date/i }))
    // Verify the calendar grid is visible in the portal
    const body = within(document.body)
    await waitFor(() => expect(body.getByRole('grid')).toBeVisible())
  },
}

export const WithValue: DatePickerStory = {
  args: {
    value: new Date(2026, 2, 15),
    formatStr: 'MMM d, yyyy',
  },
}

export const CustomPlaceholder: DatePickerStory = {
  args: {
    placeholder: 'Select due date',
  },
}

export const CustomFormat: DatePickerStory = {
  args: {
    value: new Date(2026, 2, 1),
    formatStr: 'dd/MM/yyyy',
  },
}

export const Controlled: DatePickerStory = {
  render: () => {
    const ControlledDatePicker = () => {
      const [date, setDate] = useState<Date | null>(null)
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <DatePicker value={date} onChange={setDate} placeholder="Pick a date" />
          <p style={{ fontSize: 13, color: 'var(--color-surface-fg-muted)' }}>
            Selected: {date ? date.toLocaleDateString() : 'None'}
          </p>
        </div>
      )
    }
    return <ControlledDatePicker />
  },
}

// --- Constraints ---

export const WithConstraints: DatePickerStory = {
  render: () => (
    <DatePicker
      minDate={new Date(2026, 0, 1)}
      maxDate={new Date(2026, 11, 31)}
      disabledDates={(d) => d.getDay() === 0 || d.getDay() === 6}
    />
  ),
}

export const WithMinMaxDates: DatePickerStory = {
  render: () => {
    const WithMinMax = () => {
      const [date, setDate] = useState<Date | null>(null)
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <DatePicker
            value={date}
            onChange={setDate}
            minDate={new Date(2026, 2, 5)}
            maxDate={new Date(2026, 2, 25)}
            placeholder="Mar 5 - Mar 25 only"
          />
          <p style={{ fontSize: 13, color: 'var(--color-surface-fg-muted)' }}>
            Selected: {date ? date.toLocaleDateString() : 'None'}
          </p>
        </div>
      )
    }
    return <WithMinMax />
  },
}

// --- Year/Month Picker ---

export const WithYearMonthPicker: DatePickerStory = {
  render: () => <DatePicker />,
  // This story demonstrates the month/year navigation by clicking the header
}

// --- DateRangePicker ---

export const RangeDefault: DatePickerStory = {
  render: () => <DateRangePicker />,
}

export const RangeWithValue: DatePickerStory = {
  render: () => (
    <DateRangePicker
      startDate={new Date(2026, 2, 1)}
      endDate={new Date(2026, 2, 15)}
    />
  ),
}

export const RangeCustomPlaceholder: DatePickerStory = {
  render: () => (
    <DateRangePicker placeholder="Select sprint dates" />
  ),
}

export const RangeControlled: DatePickerStory = {
  render: () => {
    const ControlledRange = () => {
      const [start, setStart] = useState<Date | null>(null)
      const [end, setEnd] = useState<Date | null>(null)
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <DateRangePicker
            startDate={start}
            endDate={end}
            onChange={(range) => {
              setStart(range.start)
              setEnd(range.end)
            }}
          />
          <p style={{ fontSize: 13, color: 'var(--color-surface-fg-muted)' }}>
            Start: {start ? start.toLocaleDateString() : 'None'} | End: {end ? end.toLocaleDateString() : 'None'}
          </p>
        </div>
      )
    }
    return <ControlledRange />
  },
}

export const RangeWithConstraints: DatePickerStory = {
  render: () => (
    <DateRangePicker
      minDate={new Date(2026, 0, 1)}
      maxDate={new Date(2026, 11, 31)}
      disabledDates={(d) => d.getDay() === 0 || d.getDay() === 6}
      placeholder="Pick weekdays in 2026"
    />
  ),
}

// --- CalendarGrid ---

export const CalendarGridDefault: DatePickerStory = {
  render: () => {
    const CalendarGridDemo = () => {
      const [month, setMonth] = useState(new Date(2026, 2, 1))
      const [selected, setSelected] = useState<Date | null>(null)
      return (
        <div style={{ padding: 16, border: '1px solid var(--color-surface-border-strong)', borderRadius: 12, display: 'inline-block', background: 'var(--color-surface-base)' }}>
          <CalendarGrid
            currentMonth={month}
            selected={selected}
            onSelect={setSelected}
            onMonthChange={setMonth}
          />
        </div>
      )
    }
    return <CalendarGridDemo />
  },
}

export const CalendarGridWithSelection: DatePickerStory = {
  render: () => {
    const CalendarGridWithSel = () => {
      const [month, setMonth] = useState(new Date(2026, 2, 1))
      return (
        <div style={{ padding: 16, border: '1px solid var(--color-surface-border-strong)', borderRadius: 12, display: 'inline-block', background: 'var(--color-surface-base)' }}>
          <CalendarGrid
            currentMonth={month}
            selected={new Date(2026, 2, 15)}
            onSelect={() => {}}
            onMonthChange={setMonth}
          />
        </div>
      )
    }
    return <CalendarGridWithSel />
  },
}

export const CalendarGridWithRange: DatePickerStory = {
  render: () => {
    const CalendarGridRange = () => {
      const [month, setMonth] = useState(new Date(2026, 2, 1))
      return (
        <div style={{ padding: 16, border: '1px solid var(--color-surface-border-strong)', borderRadius: 12, display: 'inline-block', background: 'var(--color-surface-base)' }}>
          <CalendarGrid
            currentMonth={month}
            rangeStart={new Date(2026, 2, 8)}
            rangeEnd={new Date(2026, 2, 22)}
            onSelect={() => {}}
            onMonthChange={setMonth}
          />
        </div>
      )
    }
    return <CalendarGridRange />
  },
}

export const CalendarGridDisabledDates: DatePickerStory = {
  render: () => {
    const CalendarGridDisabled = () => {
      const [month, setMonth] = useState(new Date(2026, 2, 1))
      const [selected, setSelected] = useState<Date | null>(null)
      return (
        <div style={{ padding: 16, border: '1px solid var(--color-surface-border-strong)', borderRadius: 12, display: 'inline-block', background: 'var(--color-surface-base)' }}>
          <CalendarGrid
            currentMonth={month}
            selected={selected}
            onSelect={setSelected}
            onMonthChange={setMonth}
            minDate={new Date(2026, 2, 5)}
            maxDate={new Date(2026, 2, 25)}
            disabledDates={(d) => d.getDay() === 0 || d.getDay() === 6}
          />
        </div>
      )
    }
    return <CalendarGridDisabled />
  },
}

export const BothPickers: DatePickerStory = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div>
        <p style={{ marginBottom: 8, fontSize: 13, fontWeight: 600, color: 'var(--color-surface-fg-muted)' }}>
          Single Date Picker
        </p>
        <DatePicker value={new Date(2026, 2, 15)} />
      </div>
      <div>
        <p style={{ marginBottom: 8, fontSize: 13, fontWeight: 600, color: 'var(--color-surface-fg-muted)' }}>
          Date Range Picker
        </p>
        <DateRangePicker startDate={new Date(2026, 2, 1)} endDate={new Date(2026, 2, 15)} />
      </div>
    </div>
  ),
}

// --- DateRangePicker with Presets ---

export const RangeWithPresets: DatePickerStory = {
  render: () => (
    <DateRangePicker
      presets={['today', 'last7days', 'last30days', 'thisMonth', 'lastMonth']}
    />
  ),
}

export const RangeWithPresetsAndMultipleMonths: DatePickerStory = {
  render: () => (
    <DateRangePicker
      presets={['today', 'yesterday', 'last7days', 'last30days', 'thisMonth', 'lastMonth', 'thisYear']}
      numberOfMonths={2}
    />
  ),
}

/**
 * Presets and two months in the phone bottom sheet (390 px). Presets sit above
 * the calendar as a wrapping row, and the months stack, so nothing runs past
 * the sheet's right edge.
 */
export const RangeWithPresetsOnPhone: DatePickerStory = {
  parameters: {
    viewport: {
      defaultViewport: 'phone390',
      options: { phone390: { name: 'Phone 390', styles: { width: '390px', height: '844px' } } },
    },
  },
  render: () => (
    <DateRangePicker
      presets={['today', 'yesterday', 'last7days', 'last30days', 'thisMonth', 'lastMonth', 'thisYear']}
      numberOfMonths={2}
    />
  ),
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole('button'))
    const sheet = await waitFor(() => {
      const el = document.querySelector<HTMLElement>('[role="dialog"]')
      expect(el).not.toBeNull()
      return el as HTMLElement
    })
    // Let the slide-up spring settle before measuring.
    await new Promise((r) => setTimeout(r, 800))
    await expect(sheet.scrollWidth).toBeLessThanOrEqual(sheet.clientWidth)
    const sheetRect = sheet.getBoundingClientRect()
    for (const grid of sheet.querySelectorAll<HTMLElement>('[role="grid"]')) {
      await expect(grid.getBoundingClientRect().right).toBeLessThanOrEqual(sheetRect.right)
    }
  },
}

export const RangeMultipleMonths: DatePickerStory = {
  render: () => (
    <DateRangePicker numberOfMonths={2} />
  ),
}

export const RangeThreeMonths: DatePickerStory = {
  render: () => (
    <DateRangePicker numberOfMonths={3} />
  ),
}

// --- TimePicker ---

export const TimePickerDefault: DatePickerStory = {
  render: () => <TimePicker />,
}

export const TimePicker24Hour: DatePickerStory = {
  render: () => <TimePicker format="24h" />,
}

export const TimePickerWith15MinSteps: DatePickerStory = {
  render: () => <TimePicker minuteStep={15} />,
}

export const TimePickerWithSeconds: DatePickerStory = {
  render: () => <TimePicker showSeconds />,
}

export const TimePickerControlled: DatePickerStory = {
  render: () => {
    const ControlledTime = () => {
      const [time, setTime] = useState<Date | null>(null)
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <TimePicker value={time} onChange={setTime} />
          <p style={{ fontSize: 13, color: 'var(--color-surface-fg-muted)' }}>
            Selected: {time ? format(time, 'h:mm a') : 'None'}
          </p>
        </div>
      )
    }
    return <ControlledTime />
  },
}

// --- DateTimePicker ---

export const DateTimePickerDefault: DatePickerStory = {
  render: () => <DateTimePicker />,
}

export const DateTimePickerWithConstraints: DatePickerStory = {
  render: () => (
    <DateTimePicker
      minDate={new Date(2026, 0, 1)}
      maxDate={new Date(2026, 11, 31)}
    />
  ),
}

export const DateTimePickerControlled: DatePickerStory = {
  render: () => {
    const ControlledDateTime = () => {
      const [dt, setDt] = useState<Date | null>(null)
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <DateTimePicker value={dt} onChange={setDt} />
          <p style={{ fontSize: 13, color: 'var(--color-surface-fg-muted)' }}>
            Selected: {dt ? format(dt, 'MMM d, yyyy h:mm a') : 'None'}
          </p>
        </div>
      )
    }
    return <ControlledDateTime />
  },
}

// --- Date-only due date (Karm task wing) ---

/**
 * The Karm task-wing due date next to the default field picker. The inline
 * picker stores a `'YYYY-MM-DD'` day, works out "today" in India time, starts
 * the week on Monday and shows quick picks with their real dates.
 * Not snapshotted: its text depends on today's date.
 */
export const DueDateInline: DatePickerStory = {
  parameters: { chromatic: { disableSnapshot: true } },
  render: () => {
    const DueDateDemo = () => {
      const [date, setDate] = useState<Date | null>(new Date(2026, 6, 24))
      const [due, setDue] = useState<string | null>('2026-07-24')
      return (
        <div className="flex flex-wrap items-start gap-ds-08">
          <div className="flex flex-col gap-ds-03">
            <p className="text-label-md text-surface-fg-muted">Form field (default)</p>
            <DatePicker value={date} onChange={setDate} />
          </div>
          <div className="flex flex-col gap-ds-03">
            <p className="text-label-md text-surface-fg-muted">Task wing (inline, quick picks, Monday start)</p>
            <div className="flex w-[285px] flex-col gap-ds-03 rounded-surface border border-surface-border bg-surface-panel p-ds-04">
              <p className="text-body-md font-semibold text-surface-fg">Send the March invoices</p>
              <div>
                <DatePicker
                  valueType="string"
                  value={due}
                  onChange={setDue}
                  trigger="inline"
                  prefix="Due"
                  placeholder="Set due date"
                  showRelative
                  presets="forward"
                  clearable
                  timeZone="Asia/Kolkata"
                  weekStartsOn={1}
                />
              </div>
            </div>
            <p className="text-body-sm text-surface-fg-subtle">Stored value: {due ? `'${due}'` : 'null'}</p>
          </div>
        </div>
      )
    }
    return <DueDateDemo />
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const trigger = canvas.getByRole('button', { name: /^Change date, Due 24 Jul 2026/ })
    trigger.focus()
    await userEvent.keyboard('{Enter}')
    const body = within(document.body)
    await waitFor(() => expect(body.getByRole('toolbar', { name: 'Quick dates' })).toBeVisible())
    await waitFor(() => expect(document.activeElement).toHaveAttribute('data-date', '2026-07-24'))
    expect(body.getAllByRole('columnheader')[0]).toHaveAccessibleName('Monday')
  },
}

// --- In a FormField ---

/**
 * Each trigger is named by the field's `Label` plus its own value, and picks up
 * the helper text, error and required state.
 */
export const InFormField: DatePickerStory = {
  render: () => {
    const value = new Date(2026, 6, 24, 14, 30)
    return (
      <div className="flex flex-col items-start gap-ds-06">
        <FormField>
          <Label>Due date</Label>
          <DatePicker value={value} />
          <FormHelperText>The client sees this date.</FormHelperText>
        </FormField>
        <FormField state="error" required>
          <Label>Start date</Label>
          <DatePicker />
          <FormHelperText>Choose a start date.</FormHelperText>
        </FormField>
        <FormField>
          <Label>Sprint</Label>
          <DateRangePicker startDate={value} endDate={new Date(2026, 6, 28)} />
        </FormField>
        <FormField>
          <Label>Kick-off</Label>
          <DateTimePicker value={value} />
        </FormField>
        <FormField state="error" required>
          <Label>Reminder</Label>
          <TimePicker value={value} />
          <FormHelperText>Pick a time in office hours.</FormHelperText>
        </FormField>
      </div>
    )
  },
  play: async ({ canvasElement }) => {
    const triggers = within(canvasElement).getAllByRole('button')
    const names = [
      'Due date Jul 24, 2026',
      'Start date Pick a date',
      'Sprint Jul 24, 2026 - Jul 28, 2026',
      'Kick-off Jul 24, 2026 2:30 PM',
      'Reminder 2:30 PM',
    ]
    await expect(triggers).toHaveLength(names.length)
    for (const [i, name] of names.entries()) await expect(triggers[i]).toHaveAccessibleName(name)
    await expect(triggers[1]).toHaveAccessibleDescription('Choose a start date. Required')
  },
}
