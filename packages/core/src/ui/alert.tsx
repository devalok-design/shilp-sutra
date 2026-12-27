'use client'

import {
  IconAlertCircleFilled,
  IconAlertTriangleFilled,
  IconCircleCheckFilled,
  IconInfoCircleFilled,
  IconX,
} from '@tabler/icons-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { AnimatePresence,motion } from 'framer-motion'
import * as React from 'react'

import { MotionPreference } from '../motion/motion-preference'
import { Icon } from './icon'
import { motionProps,springs } from './lib/motion'
import { cn } from './lib/utils'

const alertVariants = cva(
  'relative flex min-w-0 items-start',
  {
    variants: {
      // Colour is a role; the hue arrives via `data-palette` on the element.
      // `subtle` is words beside a filled icon, on the page's own ground: the
      // icon is the only coloured part. `solid` and `outline` are boxes.
      variant: {
        subtle: 'text-surface-fg',
        solid: 'rounded-surface border border-transparent bg-palette-solid text-palette-fg',
        outline: 'rounded-surface border border-palette-border bg-transparent text-palette-text',
      },
      color: {
        info: '',
        success: '',
        warning: '',
        error: '',
        neutral: '',
      },
      size: {
        sm: 'gap-ds-02b text-body-sm',
        md: 'gap-ds-03 text-body-md',
        lg: 'gap-ds-04 text-body-lg',
      },
    },
    compoundVariants: [
      // Only a box needs room inside its edge.
      { variant: ['solid', 'outline'], size: 'sm', className: 'p-ds-03' },
      { variant: ['solid', 'outline'], size: 'md', className: 'p-ds-05' },
      { variant: ['solid', 'outline'], size: 'lg', className: 'p-ds-07' },
      // A neutral alert is not a grey version of a coloured one. Its ground and
      // its text come from the surface family.
      { variant: 'solid', color: 'neutral', className: 'bg-surface-panel-hover text-surface-fg' },
      { variant: 'outline', color: 'neutral', className: 'text-surface-fg' },
    ],
    defaultVariants: { variant: 'subtle', color: 'info', size: 'md' },
  },
)

const ALERT_ICONS: Record<string, React.ForwardRefExoticComponent<any>> = {
  info:    IconInfoCircleFilled,
  success: IconCircleCheckFilled,
  warning: IconAlertTriangleFilled,
  error:   IconAlertCircleFilled,
  neutral: IconInfoCircleFilled,
}

/** Ends as a sentence does, in any script, so the text can run on after it. `।` ends one in Hindi. */
const ENDS_A_SENTENCE = /[.!?…।॥؟۔。！？]["'”’»)\]」』]*\s*$/

/**
 * Props for Alert — a message beside the thing it is about: a filled, coloured icon, an optional
 * title, the text, and an optional dismiss button. Renders with `role="alert"` for screen reader
 * announcements.
 *
 * **Variants:** `subtle` (default: no box and no fill, only the icon has colour) | `solid` (filled
 * box) | `outline` (box with a coloured border)
 *
 * **Colors:** `info` (default, blue tones) | `success` | `warning` | `error` | `neutral`
 * The matching icon (info circle, checkmark, triangle, alert circle) is auto-selected by color.
 *
 * **Alert vs Banner:** Alert is inline (inside page content). Banner is a full-width notification
 * strip rendered at the top of a page/section (see `<Banner>`).
 *
 * **Dismissible:** Provide `onDismiss` to show an × button. Absence of the prop = non-dismissible.
 *
 * @example
 * // Informational tip inside a settings form:
 * <Alert title="Tip" color="info">
 *   Changes take effect after you save and reload the page.
 * </Alert>
 *
 * @example
 * // Under the dates it is about, above the button that sends them:
 * <Alert color="warning" title="4 days, and you have 2 left.">
 *   The other 2 will be unpaid.
 * </Alert>
 *
 * @example
 * // Error feedback after a failed API call (dismissible):
 * <Alert color="error" title="Your changes were not saved." onDismiss={() => setError(null)}>
 *   Check your connection, then save again.
 * </Alert>
 *
 * @example
 * // Success confirmation after publishing:
 * <Alert color="success" title="Published!">
 *   Your post is now live and visible to all subscribers.
 * </Alert>
 *
 * @example
 * // Neutral inline note (no colored intent):
 * <Alert color="neutral">This field is auto-populated from your profile.</Alert>
 * // These are just a few ways — feel free to combine props creatively!
 */
export interface AlertProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color'>,
    VariantProps<typeof alertVariants> {
  /**
   * The first words, in bold. A title that ends as a sentence does (`.`, `!`, `?`, `…`, `।`) is
   * followed by the text on the same line. Any other title gets a line of its own.
   */
  title?: string
  /**
   * Called after the exit animation completes, not immediately on click.
   * The dismiss button sets internal visibility to false, triggering the exit
   * animation; `onDismiss` fires via `AnimatePresence.onExitComplete`.
   */
  onDismiss?: () => void
}

const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant = 'subtle', color = 'info', size = 'md', title, onDismiss, children, ...props }, ref) => {
    const AlertIcon = ALERT_ICONS[color ?? 'info']
    const [isVisible, setIsVisible] = React.useState(true)

    const handleDismiss = React.useCallback(() => {
      setIsVisible(false)
    }, [])

    const iconSize = size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'md'
    const dismissIconSize = size === 'sm' ? 'xs' : 'sm'
    // Solid carries its own foreground, picked for contrast on a saturated step 9.
    const iconColor =
      variant === 'solid' && color !== 'neutral'
        ? undefined
        : color === 'neutral'
          ? 'text-surface-fg-muted'
          : // High contrast turns step 9 into a fill colour: yellow on white for an error.
            'text-palette-solid forced-colors:text-[CanvasText]'

    return (
      <MotionPreference>
        <AnimatePresence onExitComplete={onDismiss}>
          {isVisible && (
            <motion.div
              ref={ref}
              initial={{ opacity: 1, y: 0 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={springs.snappy}
              data-palette={color}
              className={cn(alertVariants({ variant, color, size }), className)}
              role="alert"
              {...motionProps(props)}
            >
              {/* One line high, so the icon centres on the first line at any text size. */}
              <span className={cn('flex h-lh shrink-0 items-center', iconColor)}>
                <Icon icon={AlertIcon} size={iconSize} />
              </span>
              <div className="min-w-0 flex-1 wrap-break-word">
                {title && (
                  <>
                    <span className={cn('font-semibold', !ENDS_A_SENTENCE.test(title) && 'block')}>
                      {title}
                    </span>{' '}
                  </>
                )}
                {/* With a title, the text steps back. Alone, it is the message. Never
                    muted on solid, where a grey drops below WCAG AA. */}
                {title && variant !== 'solid' ? (
                  <div className="inline text-surface-fg-muted">{children}</div>
                ) : variant === 'outline' ? (
                  // A title may take the colour of the box. The text itself does not.
                  <div className="text-surface-fg">{children}</div>
                ) : (
                  children
                )}
              </div>
              {onDismiss && (
                <button
                  type="button"
                  onClick={handleDismiss}
                  className={cn(
                    '-my-ds-01 shrink-0 min-h-ds-xs min-w-ds-xs flex items-center justify-center rounded-control-inner transition-colors duration-fast-01 ease-productive-standard active:scale-95 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9',
                    // On solid the fill is a saturated step 9, where a mid grey
                    // measures as low as 1.01:1. Inherit the alert's own foreground,
                    // exactly as the title and body already do.
                    variant === 'solid'
                      ? 'text-current opacity-80 hover:opacity-100'
                      : 'text-surface-fg-subtle hover:text-surface-fg-muted hover:bg-surface-panel-hover',
                  )}
                  aria-label="Dismiss"
                >
                  <Icon icon={IconX} size={dismissIconSize} />
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </MotionPreference>
    )
  },
)
Alert.displayName = 'Alert'

export { Alert, alertVariants }
