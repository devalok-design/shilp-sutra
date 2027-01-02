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

const bannerVariants = cva(
  'flex flex-wrap items-center gap-ds-04 px-ds-06 py-ds-04 text-body-md font-medium border-b border-surface-border-strong bg-surface-panel text-surface-fg',
  {
    variants: {
      // The strip looks the same for every kind of news. Only the icon has the
      // colour; the hue arrives via `data-palette` on the element.
      color: {
        info: '',
        success: '',
        warning: '',
        error: '',
        neutral: '',
      },
    },
    defaultVariants: { color: 'info' },
  },
)

const BANNER_ICONS: Record<string, React.ForwardRefExoticComponent<any>> = {
  info:    IconInfoCircleFilled,
  success: IconCircleCheckFilled,
  warning: IconAlertTriangleFilled,
  error:   IconAlertCircleFilled,
  neutral: IconInfoCircleFilled,
}

/**
 * Props for Banner — a full-width, plain notification strip with a filled, colored icon, message, optional
 * action slot, and an optional dismiss button. Renders with `role="alert"`.
 *
 * **Colors:** `info` (default) | `success` | `warning` | `error` | `neutral`
 *
 * **Banner vs Alert:** Banner spans the full width of its container (e.g., top of a page or section).
 * Alert is an inline block inside page content. Use Banner for system-level announcements.
 *
 * **`actions` slot:** Accepts any React node(s) — typically one or more `<Button variant="ghost" size="sm">`.
 * Multiple actions wrap gracefully on narrow viewports.
 * **Dismissible:** Provide `onDismiss` to show an × button.
 *
 * @example
 * // Maintenance warning at top of the dashboard:
 * <Banner color="warning">
 *   Scheduled maintenance on Sunday 2am–4am UTC. Expect brief downtime.
 * </Banner>
 *
 * @example
 * // Success banner with a CTA action button:
 * <Banner color="success" actions={<Button variant="ghost" size="sm">View report</Button>}>
 *   Your export is ready.
 * </Banner>
 *
 * @example
 * // Dismissible info banner for a new feature announcement:
 * <Banner color="info" onDismiss={() => markAsSeen('feature-x')}>
 *   New: You can now assign tasks directly from the calendar view.
 * </Banner>
 * // These are just a few ways — feel free to combine props creatively!
 */
export interface BannerProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'color'>,
    VariantProps<typeof bannerVariants> {
  /** Action slot — accepts any React node(s), typically ghost Buttons. */
  actions?: React.ReactNode
  onDismiss?: () => void
}

const Banner = React.forwardRef<HTMLDivElement, BannerProps>(
  ({ className, color = 'info', actions, onDismiss, children, ...props }, ref) => {
    const BannerIcon = BANNER_ICONS[color ?? 'info']
    const [isVisible, setIsVisible] = React.useState(true)

    const handleDismiss = React.useCallback(() => {
      setIsVisible(false)
    }, [])

    return (
      <MotionPreference>
        <AnimatePresence onExitComplete={onDismiss}>
          {isVisible && (
            <motion.div
              ref={ref}
              initial={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={springs.snappy}
              data-palette={color}
              className={cn(bannerVariants({ color }), 'overflow-hidden', className)}
              role="alert"
              {...motionProps(props)}
            >
              <Icon
                icon={BannerIcon}
                size="md"
                className={cn(
                  'shrink-0',
                  color === 'neutral'
                    ? 'text-surface-fg-muted'
                    : // High contrast turns step 9 into a fill colour: yellow on white for an error.
                      'text-palette-solid forced-colors:text-[CanvasText]',
                )}
              />
              <div className="min-w-0 flex-1">{children}</div>
              {actions && (
                <div className="flex shrink-0 items-center gap-ds-02 [&_button]:transition-colors [&_button]:duration-moderate-01 [&_button]:ease-productive-standard [&_button:hover]:bg-current/10">{actions}</div>
              )}
              {onDismiss && (
                <button
                  type="button"
                  onClick={handleDismiss}
                  className="shrink-0 min-h-ds-xs min-w-ds-xs flex items-center justify-center rounded-control-inner transition-colors duration-moderate-01 ease-productive-standard hover:bg-current/10 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9"
                  aria-label="Dismiss"
                  title="Dismiss"
                >
                  <Icon icon={IconX} size="sm" />
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </MotionPreference>
    )
  },
)
Banner.displayName = 'Banner'

export { Banner, bannerVariants }
