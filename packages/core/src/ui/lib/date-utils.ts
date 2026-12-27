// @server-safe
/**
 * How long ago a moment was: "Just now", "5m ago", "3h ago", "6d ago". From
 * seven days on it prints the day, such as "5 Apr".
 *
 * That day depends on the time zone. Without `timeZone` it is the device's, so
 * a server on UTC and a reader in India can print different days for the same
 * moment. Pass `timeZone` (an IANA name such as `'Asia/Kolkata'`) and both
 * print the same one.
 */
export function formatRelativeTime(
  dateInput: Date | string,
  { timeZone }: { timeZone?: string } = {},
): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMin = Math.floor(diffMs / 60000)

  if (diffMin < 1) return 'Just now'
  if (diffMin < 60) return `${diffMin}m ago`

  const diffHour = Math.floor(diffMin / 60)
  if (diffHour < 24) return `${diffHour}h ago`

  const diffDay = Math.floor(diffHour / 24)
  if (diffDay < 7) return `${diffDay}d ago`

  return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', timeZone })
}

// ── Date-only values ('YYYY-MM-DD') ──────────────────────────────────────────
//
// A due date is a calendar day, not a moment in time. These helpers parse the
// string into UTC fields, move it with UTC arithmetic and print it from UTC
// fields, so the day never shifts with the device's time zone. They never call
// `new Date('2026-07-24')`, which reads the string as UTC midnight and shows
// 23 Jul in any zone west of UTC.

/** A calendar day as `'YYYY-MM-DD'`, e.g. `'2026-07-24'`. */
export type DateOnly = string

const DATE_ONLY_RE = /^(\d{4})-(\d{2})-(\d{2})$/

/** True for a well-formed `'YYYY-MM-DD'` string that names a real day (no 31 Feb). */
export function isDateOnly(value: unknown): value is DateOnly {
  if (typeof value !== 'string') return false
  const m = DATE_ONLY_RE.exec(value)
  if (!m) return false
  const dt = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
  return dt.getUTCFullYear() === +m[1] && dt.getUTCMonth() === +m[2] - 1 && dt.getUTCDate() === +m[3]
}

function toUTC(d: DateOnly): Date {
  if (!isDateOnly(d)) throw new Error(`Not a YYYY-MM-DD date: ${String(d)}`)
  const m = DATE_ONLY_RE.exec(d) as RegExpExecArray
  return new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))
}

function fromUTC(dt: Date): DateOnly {
  const y = String(dt.getUTCFullYear()).padStart(4, '0')
  const mo = String(dt.getUTCMonth() + 1).padStart(2, '0')
  const da = String(dt.getUTCDate()).padStart(2, '0')
  return `${y}-${mo}-${da}`
}

/** The local-midnight `Date` for a day (what date-fns and the calendar work with). */
export function parseDateOnly(d: DateOnly): Date {
  const dt = toUTC(d)
  return new Date(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate())
}

/** The day a `Date` falls on in the device's own time zone, as `'YYYY-MM-DD'`. */
export function toDateOnly(date: Date): DateOnly {
  return fromUTC(new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())))
}

// Building a formatter costs far more than using one, and lists ask for a day per
// row on every render. An app uses one zone or a few, so this stays small.
const dayFormatters = new Map<string, Intl.DateTimeFormat>()

/**
 * Today's calendar day in `timeZone` (an IANA name such as `'Asia/Kolkata'`).
 * Without a time zone it uses the device's. `now` is for tests.
 */
export function todayIn(timeZone?: string, now: Date = new Date()): DateOnly {
  if (timeZone === undefined) return toDateOnly(now)
  let formatter = dayFormatters.get(timeZone)
  if (!formatter) {
    // en-CA prints YYYY-MM-DD.
    formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    })
    dayFormatters.set(timeZone, formatter)
  }
  return formatter.format(now)
}

/** `d` moved by `n` days (negative goes back). */
export function addDays(d: DateOnly, n: number): DateOnly {
  const dt = toUTC(d)
  dt.setUTCDate(dt.getUTCDate() + n)
  return fromUTC(dt)
}

/** The same day `n` months on, clamped to the month's end (31 Jan + 1 = 28 or 29 Feb). */
export function addMonths(d: DateOnly, n: number): DateOnly {
  const dt = toUTC(d)
  const day = dt.getUTCDate()
  dt.setUTCDate(1)
  dt.setUTCMonth(dt.getUTCMonth() + n)
  const last = new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth() + 1, 0)).getUTCDate()
  dt.setUTCDate(Math.min(day, last))
  return fromUTC(dt)
}

/** Day of the week: 0 = Sunday … 6 = Saturday. */
export function weekdayOf(d: DateOnly): number {
  return toUTC(d).getUTCDay()
}

/** The next `weekday` strictly after `d` (0 = Sunday … 6 = Saturday); next Monday from a Monday is 7 days on. */
export function nextWeekday(d: DateOnly, weekday: number): DateOnly {
  const diff = (weekday - weekdayOf(d) + 7) % 7 || 7
  return addDays(d, diff)
}

/** Whole days from `b` to `a` (`a - b`): positive when `a` is later. */
export function diffDays(a: DateOnly, b: DateOnly): number {
  return Math.round((toUTC(a).getTime() - toUTC(b).getTime()) / 86_400_000)
}

/**
 * How far `d` is from `today`, for a due date: "today", "tomorrow",
 * "in 3 days", "yesterday", "155 days overdue". `overdue` is true for past
 * days; `soon` for today and the next 3 days.
 */
export function relativeLabel(
  d: DateOnly,
  today: DateOnly,
): { text: string; overdue: boolean; soon: boolean } {
  const n = diffDays(d, today)
  if (n === 0) return { text: 'today', overdue: false, soon: true }
  if (n === 1) return { text: 'tomorrow', overdue: false, soon: true }
  if (n === -1) return { text: 'yesterday', overdue: true, soon: false }
  if (n < 0) return { text: `${-n} days overdue`, overdue: true, soon: false }
  return { text: `in ${n} days`, overdue: false, soon: n <= 3 }
}

const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const MONTHS_LONG = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]
const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WEEKDAYS_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const FORMAT_TOKEN_RE = /yyyy|yy|MMMM|MMM|MM|M|dd|d|EEEE|EEE|'[^']*'/g

/**
 * Print a day with a pattern, using fixed English names: "Sep", never the
 * "Sept" that Intl's en-IN and en-GB now print. Tokens: `d` `dd` `M` `MM`
 * `MMM` `MMMM` `yy` `yyyy` `EEE` `EEEE`; text in single quotes is printed as
 * is. `formatDateOnly('2026-09-02', 'd MMM yyyy')` gives "2 Sep 2026".
 */
export function formatDateOnly(d: DateOnly, pattern = 'd MMM yyyy'): string {
  const dt = toUTC(d)
  const y = dt.getUTCFullYear()
  const mo = dt.getUTCMonth()
  const da = dt.getUTCDate()
  const wd = dt.getUTCDay()
  return pattern.replace(FORMAT_TOKEN_RE, (t) => {
    switch (t) {
      case 'yyyy': return String(y).padStart(4, '0')
      case 'yy': return String(y % 100).padStart(2, '0')
      case 'MMMM': return MONTHS_LONG[mo]
      case 'MMM': return MONTHS_SHORT[mo]
      case 'MM': return String(mo + 1).padStart(2, '0')
      case 'M': return String(mo + 1)
      case 'dd': return String(da).padStart(2, '0')
      case 'd': return String(da)
      case 'EEEE': return WEEKDAYS_LONG[wd]
      case 'EEE': return WEEKDAYS_SHORT[wd]
      default: return t.slice(1, -1)
    }
  })
}

/**
 * "24 Jul 2026", day first. `year: false` drops the year ("24 Jul");
 * `weekday: true` adds it in front ("Fri 24 Jul 2026").
 */
export function formatDMY(
  d: DateOnly,
  { year = true, weekday = false }: { year?: boolean; weekday?: boolean } = {},
): string {
  return formatDateOnly(d, `${weekday ? 'EEE ' : ''}d MMM${year ? ' yyyy' : ''}`)
}
