import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import {
  addDays,
  addMonths,
  diffDays,
  formatDateOnly,
  formatDMY,
  isDateOnly,
  nextWeekday,
  parseDateOnly,
  relativeLabel,
  toDateOnly,
  todayIn,
  weekdayOf,
} from '../date-utils'

describe('date-only helpers: month and year ends', () => {
  it('addDays crosses month, year and leap-day edges', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01')
    expect(addDays('2026-02-28', 1)).toBe('2026-03-01')
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
    expect(addDays('2027-01-01', -1)).toBe('2026-12-31')
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28')
    expect(addDays('2026-12-26', 14)).toBe('2027-01-09')
  })

  it('addMonths keeps the day and clamps to the month end', () => {
    expect(addMonths('2026-12-26', 1)).toBe('2027-01-26')
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28')
    expect(addMonths('2028-01-31', 1)).toBe('2028-02-29')
    expect(addMonths('2026-03-31', -1)).toBe('2026-02-28')
    expect(addMonths('2026-08-31', 1)).toBe('2026-09-30')
    expect(addMonths('2026-11-30', 14)).toBe('2028-01-30')
  })

  it('nextWeekday is strictly after the day', () => {
    expect(weekdayOf('2026-12-26')).toBe(6) // Saturday
    expect(nextWeekday('2026-12-26', 1)).toBe('2026-12-28')
    expect(nextWeekday('2026-12-28', 1)).toBe('2027-01-04') // Monday to next Monday
    expect(nextWeekday('2026-12-31', 5)).toBe('2027-01-01')
  })

  it('diffDays counts whole days across a year end', () => {
    expect(diffDays('2027-01-01', '2026-12-31')).toBe(1)
    expect(diffDays('2026-07-24', '2026-12-26')).toBe(-155)
  })

  it('isDateOnly accepts only real YYYY-MM-DD days', () => {
    expect(isDateOnly('2026-07-24')).toBe(true)
    expect(isDateOnly('2028-02-29')).toBe(true)
    expect(isDateOnly('2026-02-29')).toBe(false)
    expect(isDateOnly('2026-02-31')).toBe(false)
    expect(isDateOnly('2026-7-24')).toBe(false)
    expect(isDateOnly('2026-07-24T00:00:00Z')).toBe(false)
    expect(isDateOnly(new Date())).toBe(false)
    expect(() => addDays('24/07/2026', 1)).toThrow(/Not a YYYY-MM-DD date/)
  })
})

describe('date-only helpers: no time-zone drift', () => {
  const originalTZ = process.env.TZ
  beforeEach(() => {
    // New York has DST changes on 8 Mar and 1 Nov 2026 and sits west of UTC,
    // where `new Date('YYYY-MM-DD')` lands on the previous day.
    process.env.TZ = 'America/New_York'
  })
  afterEach(() => {
    process.env.TZ = originalTZ
  })

  it('the device zone really is west of UTC in this block', () => {
    // The trap these helpers avoid: the string is read as UTC midnight.
    expect(new Date('2026-07-24').getDate()).toBe(23)
  })

  it('adds days across DST changes without losing or gaining one', () => {
    expect(addDays('2026-03-07', 1)).toBe('2026-03-08')
    expect(addDays('2026-03-08', 1)).toBe('2026-03-09')
    expect(addDays('2026-10-31', 2)).toBe('2026-11-02')
    expect(diffDays('2026-03-09', '2026-03-07')).toBe(2)
    expect(diffDays('2026-11-02', '2026-10-31')).toBe(2)
  })

  it('parseDateOnly and toDateOnly round-trip the same day', () => {
    for (const d of ['2026-07-24', '2026-03-08', '2026-11-01', '2026-12-31', '2028-02-29']) {
      const local = parseDateOnly(d)
      expect(local.getDate()).toBe(Number(d.slice(8)))
      expect(local.getHours()).toBe(0)
      expect(toDateOnly(local)).toBe(d)
    }
  })
})

describe('todayIn', () => {
  it('gives the calendar day in the named time zone', () => {
    // 20:00 UTC on 26 Dec is 01:30 on 27 Dec in India.
    const now = new Date('2026-12-26T20:00:00Z')
    expect(todayIn('Asia/Kolkata', now)).toBe('2026-12-27')
    expect(todayIn('UTC', now)).toBe('2026-12-26')
    expect(todayIn('America/Los_Angeles', now)).toBe('2026-12-26')
  })
})

describe('formatting', () => {
  it('prints Sep, never Sept', () => {
    expect(formatDateOnly('2026-09-02', 'd MMM yyyy')).toBe('2 Sep 2026')
    expect(formatDMY('2026-09-02')).toBe('2 Sep 2026')
  })

  it('supports the documented tokens and quoted text', () => {
    expect(formatDateOnly('2026-07-04', 'dd/MM/yy')).toBe('04/07/26')
    expect(formatDateOnly('2026-07-04', 'EEEE d MMMM yyyy')).toBe('Saturday 4 July 2026')
    expect(formatDateOnly('2026-07-04', "EEE, M/d 'at noon'")).toBe('Sat, 7/4 at noon')
  })

  it('formatDMY drops the year or adds the weekday', () => {
    expect(formatDMY('2026-12-26', { year: false, weekday: true })).toBe('Sat 26 Dec')
    expect(formatDMY('2026-07-24', { year: false })).toBe('24 Jul')
  })
})

describe('relativeLabel', () => {
  it('reads like a due date', () => {
    const today = '2026-12-26'
    expect(relativeLabel('2026-07-24', today)).toEqual({ text: '155 days overdue', overdue: true, soon: false })
    expect(relativeLabel('2026-12-25', today).text).toBe('yesterday')
    expect(relativeLabel('2026-12-26', today).text).toBe('today')
    expect(relativeLabel('2026-12-27', today).text).toBe('tomorrow')
    expect(relativeLabel('2026-12-29', today)).toEqual({ text: 'in 3 days', overdue: false, soon: true })
    expect(relativeLabel('2027-01-09', today)).toEqual({ text: 'in 14 days', overdue: false, soon: false })
  })
})
