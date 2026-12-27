import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { type DateOnly, nextWeekday } from '../../../ui/lib/date-utils'
import { DatePicker } from '../date-picker'

// Saturday 26 Dec 2026, 12:00 in India (06:30 UTC). Only Date is faked, so
// user-event's timers keep working.
const NOON_IST_26_DEC = new Date('2026-12-26T06:30:00Z')
// 01:30 on Sunday 27 Dec in India, still Saturday 26 Dec in UTC.
const AFTER_MIDNIGHT_IST = new Date('2026-12-26T20:00:00Z')

function setNow(now: Date) {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(now)
}

afterEach(() => {
  vi.useRealTimers()
})

/** The popover animates out before it unmounts. */
async function expectClosed() {
  await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
}

function presetNames() {
  const group = screen.getByRole('toolbar', { name: 'Quick dates' })
  return within(group)
    .getAllByRole('button')
    .map((b) => b.getAttribute('aria-label') ?? b.textContent)
}

function StringHarness(props: { initial: DateOnly | null; onValue?: (v: DateOnly | null) => void } & Record<string, unknown>) {
  const { initial, onValue, ...rest } = props
  const [value, setValue] = useState<DateOnly | null>(initial)
  return (
    <DatePicker
      {...rest}
      valueType="string"
      value={value}
      onChange={(v) => {
        setValue(v)
        onValue?.(v)
      }}
    />
  )
}

describe('DatePicker presets', () => {
  beforeEach(() => setNow(NOON_IST_26_DEC))

  it('"forward" shows six quick picks with the real dates, relative to today in Asia/Kolkata', async () => {
    const user = userEvent.setup()
    render(<DatePicker valueType="string" timeZone="Asia/Kolkata" presets="forward" />)
    await user.click(screen.getByRole('button', { name: 'Pick a date' }))
    expect(presetNames()).toEqual([
      'Today, Saturday 26 December 2026',
      'Tomorrow, Sunday 27 December 2026',
      'Next Monday, Monday 28 December 2026',
      'In 1 week, Saturday 2 January 2027',
      'In 2 weeks, Saturday 9 January 2027',
      'Next month, Tuesday 26 January 2027',
    ])
    // The visible short date sits beside each label
    expect(screen.getByRole('button', { name: /^Today,/ })).toHaveTextContent('TodaySat 26 Dec')
  })

  it('"today" follows timeZone, not the device: 01:30 IST on 27 Dec is still 26 Dec in UTC', async () => {
    setNow(AFTER_MIDNIGHT_IST)
    const user = userEvent.setup()
    const { unmount } = render(<DatePicker valueType="string" timeZone="Asia/Kolkata" presets="forward" />)
    await user.click(screen.getByRole('button', { name: 'Pick a date' }))
    expect(presetNames()[0]).toBe('Today, Sunday 27 December 2026')
    // The calendar's today marker follows the same zone
    expect(document.querySelector('[aria-current="date"]')).toHaveAttribute('data-date', '2026-12-27')
    unmount()

    render(<DatePicker valueType="string" timeZone="UTC" presets="forward" />)
    await user.click(screen.getByRole('button', { name: 'Pick a date' }))
    expect(presetNames()[0]).toBe('Today, Saturday 26 December 2026')
    expect(document.querySelector('[aria-current="date"]')).toHaveAttribute('data-date', '2026-12-26')
  })

  it('accepts a custom list of { label, get(today) }', async () => {
    const user = userEvent.setup()
    render(
      <DatePicker
        valueType="string"
        timeZone="Asia/Kolkata"
        presets={[{ label: 'This Friday', get: (t) => nextWeekday(t, 5) }]}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Pick a date' }))
    expect(presetNames()).toEqual(['This Friday, Friday 1 January 2027'])
  })

  it('picking a preset returns a string in string mode and a local Date in Date mode', async () => {
    const user = userEvent.setup()
    const onString = vi.fn()
    const { unmount } = render(
      <DatePicker valueType="string" timeZone="Asia/Kolkata" presets="forward" onChange={onString} />,
    )
    await user.click(screen.getByRole('button', { name: 'Pick a date' }))
    await user.click(screen.getByRole('button', { name: /^Next Monday,/ }))
    expect(onString).toHaveBeenCalledWith('2026-12-28')
    await expectClosed()
    unmount()

    const onDate = vi.fn()
    render(<DatePicker timeZone="Asia/Kolkata" presets="forward" onChange={onDate} />)
    await user.click(screen.getByRole('button', { name: 'Pick a date' }))
    await user.click(screen.getByRole('button', { name: /^Next Monday,/ }))
    expect(onDate).toHaveBeenCalledWith(new Date(2026, 11, 28))
  })

  it('a preset outside minDate/maxDate is disabled', async () => {
    const user = userEvent.setup()
    render(
      <DatePicker valueType="string" timeZone="Asia/Kolkata" presets="forward" maxDate="2027-01-02" />,
    )
    await user.click(screen.getByRole('button', { name: 'Pick a date' }))
    expect(screen.getByRole('button', { name: /^In 1 week,/ })).toBeEnabled()
    expect(screen.getByRole('button', { name: /^In 2 weeks,/ })).toBeDisabled()
    expect(screen.getByRole('button', { name: /^Next month,/ })).toBeDisabled()
  })

  it('the quick-pick column is one Tab stop; arrow keys move inside it and reach Clear date', async () => {
    const user = userEvent.setup()
    render(<StringHarness initial="2026-12-30" timeZone="Asia/Kolkata" presets="forward" clearable />)
    await user.click(screen.getByRole('button', { name: /^Change date/ }))
    const group = screen.getByRole('toolbar', { name: 'Quick dates' })
    const tabbable = within(group).getAllByRole('button').filter((b) => b.tabIndex === 0)
    expect(tabbable).toHaveLength(1)

    tabbable[0].focus()
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toHaveAccessibleName(/^Tomorrow,/)
    await user.keyboard('{End}')
    expect(document.activeElement).toHaveTextContent('Clear date')
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toHaveAccessibleName(/^Today,/)
  })
})

describe('DatePicker valueType="string"', () => {
  beforeEach(() => setNow(NOON_IST_26_DEC))

  it('shows the string day with the default format and leaves Date mode unchanged', () => {
    render(<DatePicker valueType="string" value="2026-07-24" />)
    expect(screen.getByText('Jul 24, 2026')).toBeInTheDocument()
  })

  it('round-trips: opens on the stored day and a picked day comes back as YYYY-MM-DD', async () => {
    const user = userEvent.setup()
    const onValue = vi.fn()
    render(<StringHarness initial="2026-07-24" onValue={onValue} />)
    await user.click(screen.getByRole('button', { name: /^Change date/ }))
    expect(document.activeElement).toHaveAttribute('data-date', '2026-07-24')
    await user.keyboard('{ArrowRight}{Enter}')
    expect(onValue).toHaveBeenLastCalledWith('2026-07-25')
    expect(screen.getByText('Jul 25, 2026')).toBeInTheDocument()
  })

  describe('in a zone west of UTC', () => {
    const originalTZ = process.env.TZ
    beforeEach(() => {
      process.env.TZ = 'America/Los_Angeles'
    })
    afterEach(() => {
      process.env.TZ = originalTZ
    })

    it('keeps the same day in and out (no 23 Jul from a UTC-midnight parse)', async () => {
      const user = userEvent.setup()
      const onValue = vi.fn()
      render(<StringHarness initial="2026-07-24" onValue={onValue} displayFormat="d MMM yyyy" />)
      expect(screen.getByText('24 Jul 2026')).toBeInTheDocument()
      await user.click(screen.getByRole('button', { name: /^Change date/ }))
      expect(document.activeElement).toHaveAttribute('data-date', '2026-07-24')
      await user.keyboard('{Enter}')
      expect(onValue).toHaveBeenLastCalledWith('2026-07-24')
    })
  })

  it('accepts string minDate/maxDate', async () => {
    const user = userEvent.setup()
    render(<DatePicker valueType="string" value="2026-07-24" minDate="2026-07-20" maxDate="2026-07-28" />)
    await user.click(screen.getByRole('button', { name: /^Change date/ }))
    expect(document.querySelector('[data-date="2026-07-19"]')).toBeDisabled()
    expect(document.querySelector('[data-date="2026-07-20"]')).toBeEnabled()
    expect(document.querySelector('[data-date="2026-07-29"]')).toBeDisabled()
  })

  it('reports a malformed value and shows no date instead of a wrong one', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    render(<DatePicker valueType="string" value="24/07/2026" />)
    expect(screen.getByText('Pick a date')).toBeInTheDocument()
    expect(spy).toHaveBeenCalledWith(expect.stringContaining('"24/07/2026" is not a \'YYYY-MM-DD\' date'))
    spy.mockRestore()
  })
})

describe('DatePicker clearable', () => {
  it('adds "Clear date" while a date is set, which calls onChange(null)', async () => {
    const user = userEvent.setup()
    const onValue = vi.fn()
    render(<StringHarness initial="2026-07-24" onValue={onValue} clearable />)
    await user.click(screen.getByRole('button', { name: /^Change date/ }))
    await user.click(screen.getByRole('button', { name: 'Clear date' }))
    expect(onValue).toHaveBeenLastCalledWith(null)
    expect(screen.getByText('Pick a date')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Pick a date' }))
    expect(screen.queryByRole('button', { name: 'Clear date' })).not.toBeInTheDocument()
  })
})

describe('DatePicker trigger="inline"', () => {
  beforeEach(() => setNow(NOON_IST_26_DEC))

  it('reads "Due 24 Jul 2026 · 155 days overdue"', () => {
    render(
      <DatePicker
        valueType="string"
        value="2026-07-24"
        trigger="inline"
        prefix="Due"
        showRelative
        timeZone="Asia/Kolkata"
      />,
    )
    const trigger = screen.getByRole('button')
    expect(trigger).toHaveTextContent('Due 24 Jul 2026· 155 days overdue')
    expect(trigger).toHaveAccessibleName('Change date, Due 24 Jul 2026, 155 days overdue')
  })

  it('says "in 3 days" for a date ahead', () => {
    render(
      <DatePicker valueType="string" value="2026-12-29" trigger="inline" showRelative timeZone="Asia/Kolkata" />,
    )
    expect(screen.getByRole('button')).toHaveTextContent('29 Dec 2026· in 3 days')
  })

  it('opens with Enter onto the chosen day, closes with Escape back to the trigger, reopens with Space', async () => {
    const user = userEvent.setup()
    render(
      <StringHarness
        initial="2026-07-24"
        trigger="inline"
        prefix="Due"
        presets="forward"
        clearable
        timeZone="Asia/Kolkata"
        weekStartsOn={1}
      />,
    )
    await user.tab()
    const trigger = screen.getByRole('button', { name: /^Change date, Due 24 Jul 2026/ })
    expect(trigger).toHaveFocus()

    await user.keyboard('{Enter}')
    expect(screen.getByRole('dialog', { name: 'Choose a date' })).toBeInTheDocument()
    expect(document.activeElement).toHaveAttribute('data-date', '2026-07-24')

    await user.keyboard('{Escape}')
    await expectClosed()
    expect(trigger).toHaveFocus()

    await user.keyboard(' ')
    expect(screen.getByRole('dialog', { name: 'Choose a date' })).toBeInTheDocument()
    await user.keyboard('{ArrowDown}{Enter}')
    await expectClosed()
    expect(screen.getByRole('button', { name: /^Change date, Due 31 Jul 2026/ })).toBeInTheDocument()
  })

  it('reopens on the month of a date picked from a preset', async () => {
    const user = userEvent.setup()
    render(<StringHarness initial="2026-12-26" trigger="inline" presets="forward" timeZone="Asia/Kolkata" />)
    await user.click(screen.getByRole('button', { name: /^Change date/ }))
    await user.click(screen.getByRole('button', { name: /^Next month,/ }))
    await expectClosed()
    await user.click(screen.getByRole('button', { name: /^Change date, 26 Jan 2027/ }))
    expect(document.activeElement).toHaveAttribute('data-date', '2027-01-26')
  })

  it('is axe-clean while open with presets, Clear and Monday start', async () => {
    const user = userEvent.setup()
    render(
      <StringHarness
        initial="2026-07-24"
        trigger="inline"
        prefix="Due"
        showRelative
        presets="forward"
        clearable
        timeZone="Asia/Kolkata"
        weekStartsOn={1}
      />,
    )
    await user.click(screen.getByRole('button', { name: /^Change date/ }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(await axe(document.body)).toHaveNoViolations()
  })
})

describe('DatePicker displayFormat', () => {
  it('prints Sep with a pattern, and takes a function of the YYYY-MM-DD day', () => {
    const { unmount } = render(<DatePicker value={new Date(2026, 8, 2)} displayFormat="d MMM yyyy" />)
    expect(screen.getByText('2 Sep 2026')).toBeInTheDocument()
    unmount()
    render(<DatePicker valueType="string" value="2026-09-02" displayFormat={(d) => `day ${d}`} />)
    expect(screen.getByText('day 2026-09-02')).toBeInTheDocument()
  })
})

describe('DatePicker weekStartsOn', () => {
  it('starts the week on Monday and Home goes to Monday', async () => {
    const user = userEvent.setup()
    render(<DatePicker valueType="string" value="2026-07-24" weekStartsOn={1} />)
    await user.click(screen.getByRole('button', { name: /^Change date/ }))
    const headers = screen.getAllByRole('columnheader')
    expect(headers[0]).toHaveAccessibleName('Monday')
    expect(headers[6]).toHaveAccessibleName('Sunday')
    // July 2026 starts on a Wednesday: two hidden spacer days (Mon 29, Tue 30 Jun) come first
    const firstRow = screen.getAllByRole('row')[1]
    expect(firstRow.querySelector('[data-date]')).toHaveAttribute('data-date', '2026-06-29')
    await user.keyboard('{Home}')
    expect(document.activeElement).toHaveAttribute('data-date', '2026-07-20')
  })

  it('still starts on Sunday by default', async () => {
    const user = userEvent.setup()
    render(<DatePicker value={new Date(2026, 6, 24)} />)
    await user.click(screen.getByRole('button', { name: /^Change date/ }))
    expect(screen.getAllByRole('columnheader')[0]).toHaveAccessibleName('Sunday')
  })
})
