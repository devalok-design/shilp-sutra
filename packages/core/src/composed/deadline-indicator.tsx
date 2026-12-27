'use client'

import { useIsHydrated } from '@primitives/_internal/react-use-is-hydrated'
import { IconClock } from '@tabler/icons-react'
import { motion, useReducedMotion } from 'framer-motion'
import * as React from 'react'

import { Icon } from '../ui/icon'
import { motionProps } from '../ui/lib/motion'
import { cn } from '../ui/lib/utils'
import { SimpleTooltip } from './simple-tooltip'

// ============================================================
// Types
// ============================================================

export interface DeadlineIndicatorProps extends React.HTMLAttributes<HTMLSpanElement> {
  deadline: Date | string
  /** Minutes before deadline to show warning color @default 1440 (24h) */
  warningThreshold?: number
  /** Minutes before deadline to show critical color @default 240 (4h) */
  criticalThreshold?: number
  /** @default 'relative' */
  format?: 'relative' | 'absolute'
  /** Show clock icon prefix */
  showIcon?: boolean
  /** Auto-refresh interval in ms to keep relative time up to date @default 60000 */
  refreshInterval?: number
}

// ============================================================
// Helpers
// ============================================================

function formatRelative(minutesRemaining: number): string {
  const abs = Math.abs(minutesRemaining)
  const prefix = minutesRemaining < 0 ? 'Overdue by ' : ''
  const suffix = minutesRemaining >= 0 ? ' left' : ''

  if (abs < 1) return minutesRemaining < 0 ? 'Overdue' : 'Due now'
  if (abs < 60) return `${prefix}${Math.round(abs)}m${suffix}`
  if (abs < 1440) return `${prefix}${Math.round(abs / 60)}h${suffix}`
  return `${prefix}${Math.round(abs / 1440)}d${suffix}`
}

function formatAbsolute(date: Date): string {
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

// ============================================================
// DeadlineIndicator
// ============================================================

const DeadlineIndicator = React.forwardRef<HTMLSpanElement, DeadlineIndicatorProps>(({
  deadline,
  warningThreshold = 1440,
  criticalThreshold = 240,
  format = 'relative',
  showIcon = false,
  refreshInterval = 60000,
  className,
  ...props
}, ref) => {
  const [, forceUpdate] = React.useReducer((x: number) => x + 1, 0)
  React.useEffect(() => {
    if (!refreshInterval) return
    const id = setInterval(forceUpdate, refreshInterval)
    return () => clearInterval(id)
  }, [refreshInterval])

  const deadlineDate = React.useMemo(
    () => (deadline instanceof Date ? deadline : new Date(deadline)),
    [deadline],
  )
  // The server (or a page built days ago) read a different clock and maybe a
  // different time zone, so its text and colour cannot match the browser's. The
  // hydrating render therefore keeps the server's plain <span> as it is
  // (suppressHydrationWarning), and the `key` below swaps in a fresh one with the
  // current time right after. React does not patch a suppressed mismatch itself.
  // An app without server rendering is hydrated from its first render.
  const hydrated = useIsHydrated()
  const key = hydrated ? 'live' : 'server'

  const minutesRemaining = (deadlineDate.getTime() - Date.now()) / 60000

  let colorClass: string
  if (minutesRemaining <= 0) {
    colorClass = 'text-error-11 font-semibold'
  } else if (minutesRemaining <= criticalThreshold) {
    colorClass = 'text-error-11'
  } else if (minutesRemaining <= warningThreshold) {
    colorClass = 'text-warning-11'
  } else {
    colorClass = 'text-success-11'
  }

  const text = format === 'relative'
    ? formatRelative(minutesRemaining)
    : formatAbsolute(deadlineDate)

  const isOverdue = minutesRemaining <= 0
  const isCritical = minutesRemaining <= criticalThreshold && minutesRemaining > 0
  // Non-transform opacity loop — MotionConfig won't stop it, so drop the pulse
  // under reduced motion. Colour still signals urgency.
  const prefersReduced = useReducedMotion()
  const shouldPulse = hydrated && (isOverdue || isCritical) && !prefersReduced

  const showTooltip = format === 'relative'
  const tooltipContent = deadlineDate.toLocaleString()

  if (shouldPulse) {
    const inner = (
      <motion.span
        ref={ref}
        className={cn('inline-flex items-center gap-ds-01 font-sans text-body-sm', colorClass, className)}
        animate={{ opacity: [1, 0.7, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
        {...motionProps(props)}
      >
        {showIcon && <Icon icon={IconClock} size="xs" />}
        {text}
      </motion.span>
    )

    return showTooltip ? <SimpleTooltip content={tooltipContent}>{inner}</SimpleTooltip> : inner
  }

  const inner = (
    <span
      key={key}
      ref={ref}
      suppressHydrationWarning
      className={cn('inline-flex items-center gap-ds-01 font-sans text-body-sm', colorClass, className)}
      {...props}
    >
      {showIcon && <Icon icon={IconClock} size="xs" />}
      {text}
    </span>
  )

  return showTooltip ? <SimpleTooltip content={tooltipContent}>{inner}</SimpleTooltip> : inner
})
DeadlineIndicator.displayName = 'DeadlineIndicator'

export { DeadlineIndicator }
