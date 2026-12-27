'use client'

import { motion } from 'framer-motion'
import * as React from 'react'

import { IconProvider, type IconSize } from '../ui/icon-context'
import type { IconInput } from '../ui/lib/icon-input'
import { tweens } from '../ui/lib/motion'
import { normalizeIcon } from '../ui/lib/normalize-icon'
import { cn } from '../ui/lib/utils'

export interface EmptyStateProps extends React.HTMLAttributes<HTMLDivElement> {
  /**
   * Icon. Accepts any `IconInput`. Falls back to the Devalok chakra glyph when centred.
   * With `align="start"` there is no icon unless you pass one.
   */
  icon?: IconInput
  title: string
  /** The text. It sits in a paragraph, so pass words, `<strong>` or a `Link`, not blocks. A plain `<a>` looks like the words around it. */
  description?: React.ReactNode
  action?: React.ReactNode
  compact?: boolean
  /** Icon size. Defaults to 'sm' when compact, 'md' otherwise. */
  iconSize?: 'sm' | 'md' | 'lg'
  /**
   * `start` puts the message where the content would begin, in line with the heading and
   * fields above it. Use it when something did not load, and when the page itself is the
   * message. @default 'center'
   */
  align?: 'center' | 'start'
  /** Level of the title in the page's headings. `1` when it is the page's own title. @default 3 */
  headingLevel?: 1 | 2 | 3 | 4 | 5 | 6
}

/** `0` is text. Nothing, `''` and `false` are not, and would leave an empty paragraph. */
const hasText = (node: React.ReactNode) => node != null && node !== '' && typeof node !== 'boolean'

const ICON_SIZE_TO_TOKEN: Record<'sm' | 'md' | 'lg', IconSize> = {
  sm: 'md',
  md: 'xl',
  lg: '2xl',
}

const DevalokChakraIcon = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 32 32"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M25.97,21.39c-0.9-1.85,0.08-3.95-1.72-5.39c1.76-1.44,0.8-3.55,1.69-5.39c0.05-0.12,0.04-0.25-0.02-0.35c-0.06-0.1-0.16-0.18-0.29-0.19c-2.05-0.15-3.35-2.04-5.5-1.21c-0.39-2.21-2.7-2.44-3.84-4.13c-0.08-0.1-0.19-0.16-0.31-0.16c-0.12,0-0.23,0.05-0.31,0.16c-1.14,1.69-3.43,1.92-3.82,4.13c-2.14-0.83-3.47,1.07-5.52,1.21c-0.13,0.01-0.23,0.09-0.29,0.19c-0.06,0.1-0.07,0.23-0.02,0.35c0.9,1.85-0.08,3.95,1.72,5.39c-1.76,1.44-0.8,3.55-1.69,5.39C6,21.51,6.02,21.64,6.07,21.74c0.06,0.1,0.16,0.18,0.29,0.19c2.05,0.15,3.38,2.06,5.52,1.23c0.39,2.21,2.67,2.43,3.82,4.12c0.08,0.1,0.19,0.16,0.31,0.16c0.12,0,0.23-0.05,0.31-0.16c1.14-1.69,3.42-1.92,3.81-4.13c2.14,0.83,3.48-1.07,5.53-1.22c0.13-0.01,0.23-0.09,0.29-0.19C26.01,21.64,26.02,21.51,25.97,21.39z" />
  </svg>
)

const EmptyState = React.forwardRef<HTMLDivElement, EmptyStateProps>(
  (
    {
      icon,
      title,
      description,
      action,
      compact = false,
      iconSize,
      align = 'center',
      headingLevel = 3,
      className,
      ...props
    },
    ref,
  ) => {
    const resolvedIconSize = iconSize ?? (compact ? 'sm' : 'md')
    const iconSizeClass = {
      sm: 'h-ico-sm w-ico-sm',
      md: 'h-ico-lg w-ico-lg',
      lg: 'h-ico-xl w-ico-xl',
    }[resolvedIconSize]
    const iconToken = ICON_SIZE_TO_TOKEN[resolvedIconSize]
    const normalized = normalizeIcon(icon, iconToken)
    const start = align === 'start'
    const resolvedIcon =
      normalized ??
      (start ? null : <DevalokChakraIcon className={cn('text-surface-fg-subtle', iconSizeClass)} />)
    const Heading = `h${headingLevel}` as const
    const startTitle = headingLevel === 1 ? 'text-heading-md' : 'text-heading-sm'

    return (
      <div
        ref={ref}
        className={cn(
          'flex flex-col justify-center',
          start ? 'items-start text-start' : 'items-center text-center',
          start
            ? compact ? 'gap-ds-03 py-ds-05' : 'gap-ds-04 py-ds-07'
            : compact ? 'gap-ds-04 py-ds-07' : 'gap-ds-05 py-ds-10',
          className,
        )}
        {...props}
      >
        {resolvedIcon && (
          <div
            className={cn(
              'flex items-center justify-center text-surface-fg-subtle',
              // Centred, the icon sits in a square. At the start it is only as wide as itself.
              !start && (compact ? 'h-ds-md w-ds-md' : 'h-ds-lg w-ds-lg'),
            )}
          >
            <IconProvider size={iconToken} stroke={start ? 'light' : undefined}>{resolvedIcon}</IconProvider>
          </div>
        )}

        <motion.div
          className={cn(
            'flex flex-col gap-ds-02',
            // Not `wrap-anywhere`: in a table column that sizes itself it breaks short words.
            'w-full wrap-break-word',
            start ? 'max-w-prose' : 'max-w-[280px]',
          )}
          initial={false}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, ...tweens.fade }}
        >
          <Heading
            className={cn(
              'text-surface-fg',
              start && !compact
                ? startTitle
                : compact ? 'text-body-md font-semibold' : 'text-body-lg font-semibold',
            )}
          >
            {title}
          </Heading>
          {hasText(description) && (
            <p
              className={cn(
                start
                  ? 'text-surface-fg-muted [&_strong]:font-semibold [&_strong]:text-surface-fg'
                  : 'text-surface-fg-subtle',
                compact ? 'text-body-sm' : 'text-body-md',
              )}
            >
              {description}
            </p>
          )}
        </motion.div>

        {action && <div className={cn('mt-ds-02', start && 'w-full max-w-prose')}>{action}</div>}
      </div>
    )
  },
)
EmptyState.displayName = 'EmptyState'

export { EmptyState }
