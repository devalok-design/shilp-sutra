'use client'

/**
 * NotificationCenter -- Popover-based notification panel.
 *
 * Props-driven: accepts notifications array and callbacks instead of
 * reading from Zustand stores or using Remix useNavigate.
 */
import { IconBell, IconChecks, IconInbox, IconX } from '@tabler/icons-react'
import { motion, useReducedMotion } from 'framer-motion'
import * as React from 'react'
import { useCallback,useRef } from 'react'

import { useIsMobile } from '../hooks/use-mobile'
import { Button } from '../ui/button'
import { Icon } from '../ui/icon'
import { formatRelativeTime } from '../ui/lib/date-utils'
import { durations } from '../ui/lib/motion'
import { cn } from '../ui/lib/utils'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../ui/popover'
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '../ui/sheet'
import { Spinner } from '../ui/spinner'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '../ui/tooltip'
import { TruncatedText } from '../ui/truncated-text'

// -----------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------

export interface NotificationAction {
  /** Button label */
  label: string
  /** Visual style — 'primary' is filled, 'default' is ghost, 'danger' is red ghost */
  variant?: 'primary' | 'default' | 'danger'
  /** Called when the action button is clicked. Receives the notification id. */
  onClick: (id: string) => void
}

export interface Notification {
  id: string
  title: string
  body?: string | null
  tier: 'INFO' | 'IMPORTANT' | 'CRITICAL'
  isRead: boolean
  createdAt: string
  entityType?: string | null
  entityId?: string | null
  projectId?: string | null
  project?: { title: string } | null
  /** Inline action buttons (e.g. Approve / Deny). Max 2–3 recommended. */
  actions?: NotificationAction[]
}

/** Visual weight of an unread row. See `NotificationCenterProps.unreadStyle`. */
export type NotificationUnreadStyle = 'recede' | 'tint' | 'strong' | 'none'

export interface NotificationCenterProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** List of notifications to display */
  notifications?: Notification[]
  /** Count of unread notifications (derived from notifications if not provided) */
  unreadCount?: number
  /** Whether the popover is open (controlled mode) */
  open?: boolean
  /** Called when the popover open state changes */
  onOpenChange?: (open: boolean) => void
  /** Whether more notifications are loading */
  isLoading?: boolean
  /** Whether there are more notifications to fetch */
  hasMore?: boolean
  /** Called when the user scrolls near the bottom to load more */
  onFetchMore?: () => void
  /** Called to mark a single notification as read */
  onMarkRead?: (id: string) => void
  /** Called to mark all notifications as read */
  onMarkAllRead?: () => void
  /** Called when the user clicks a notification (e.g., navigate to entity) */
  onNavigate?: (path: string) => void
  /** Resolve a notification to a navigation path. Return null if no navigation. */
  getNotificationRoute?: (notification: Notification) => string | null
  /** Additional actions rendered in the header (e.g., settings button) */
  headerActions?: React.ReactNode
  /** Custom empty state to display when there are no notifications */
  emptyState?: React.ReactNode
  /** Content rendered below the notification list as a footer */
  footerSlot?: React.ReactNode
  /** Called when the user dismisses a notification. Renders an X button per row when provided. */
  onDismiss?: (id: string) => void
  /**
   * How the list separates read from unread.
   *
   * - `recede` (default) — read rows step back instead of unread stepping
   *   forward. Unread keeps the plain ground and a bold title; read takes a
   *   grey wash. The calmest of the four in a busy inbox, and the design the
   *   studio settled on.
   * - `tint` — an accent wash on unread plus a bold title. The conventional
   *   look, and the quietest fill that still reads louder than a hovered
   *   already-read row in both themes. This was the default before `recede`.
   * - `strong` — a heavier wash, for inboxes where unread has to carry across
   *   a long list at a glance.
   * - `none` — no wash at all. The tier dot (which already fades to 20% once
   *   read) and the bold title carry the state on their own. The calmest
   *   option, and the one that scales best down a long list.
   *
   * @default 'recede'
   */
  unreadStyle?: NotificationUnreadStyle
  /** Additional className for the popover content container */
  popoverClassName?: string
  /** Additional className */
  className?: string
}

// -----------------------------------------------------------------------
// Helpers
// -----------------------------------------------------------------------


function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

function getDateGroup(dateStr: string): string {
  const date = new Date(dateStr)
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)

  if (isSameDay(date, today)) return 'Today'
  if (isSameDay(date, yesterday)) return 'Yesterday'
  return 'Earlier'
}

// The comparison that matters is against a HOVERED READ row, not against the
// panel. Rows hover to `surface-panel-hover`, so an unread wash has to beat that
// or a row you have already read looks more urgent than one you have not.
//
// Measured on a panel, unread vs hovered-read (1.091:1 light / 1.173:1 dark):
//
//   accent-3   1.246 light / 1.042 dark   <- LOSES in dark
//   accent-4   1.422 light / 1.231 dark
//   accent-5   1.690 light / 1.458 dark
//
// So step 4 is the floor, not step 3 — for the wash-based styles below, where
// unread is the thing carrying the weight.
//
// `recede` inverts that premise and so is not bound by it. Designed on the
// Figma `Updated Components` page (2026-08/09) and adopted as the default:
// instead of unread shouting, READ rows step back. Unread keeps the plain
// ground, read takes a grey, and every row gets a divider. Measured against
// the overlay the list sits in:
//
//   unread rest   surface-base           1.000 light / 1.111 dark
//   unread hover  accent-3               1.244 light / 1.040 dark
//   read rest     neutral-2              1.090 light / 1.000 dark
//   read hover    surface-panel-active   1.230 light / 1.445 dark
//
// Two of those are 1.000 — unread is the same white as the panel in light, and
// read is the same grey as the panel in dark. That is deliberate to the model:
// the row that matches the panel is the one meant to disappear into it, and in
// light that is unread-as-clean while in dark it is read-as-absorbed. The
// dividers carry the row structure in both cases, which is why they are
// unconditional rather than part of this style.
// EVERY entry carries its own hover, and the row paints no shared one. That is
// structural, not stylistic: an ungated `hover:bg-*` is (0,2,0) and a wash is
// (0,1,0), so a shared hover silently wins and greys out whichever row you
// point at. Keeping the hover inside the same string as the wash makes the pair
// impossible to separate later.
const UNREAD_STYLES: Record<NotificationUnreadStyle, string> = {
  recede: 'bg-surface-base hover:bg-accent-3',
  tint: 'bg-accent-4 hover:bg-accent-5',
  strong: 'bg-accent-5 hover:bg-accent-6',
  none: 'hover:bg-surface-panel-hover',
}

/**
 * Read-row treatment. Only `recede` gives a read row a wash of its own; the
 * wash-based styles leave it on the panel ground, which is how they have always
 * worked — but each still owns its hover, for the reason above.
 */
const READ_STYLES: Record<NotificationUnreadStyle, string> = {
  recede: 'bg-neutral-2 hover:bg-surface-panel-active',
  tint: 'hover:bg-surface-panel-hover',
  strong: 'hover:bg-surface-panel-hover',
  none: 'hover:bg-surface-panel-hover',
}

/**
 * Body, time and project text on an unread row. `fg-subtle` is tuned for the
 * plain ground and drops below 4.5:1 on an accent wash, more so on its hover.
 */
const UNREAD_META_TEXT: Record<NotificationUnreadStyle, string> = {
  recede: 'text-surface-fg-subtle',
  tint: 'text-surface-fg-muted',
  strong: 'text-surface-fg',
  none: 'text-surface-fg-subtle',
}

const TIER_COLORS: Record<string, string> = {
  INFO: 'bg-info-9',
  IMPORTANT: 'bg-warning-9',
  CRITICAL: 'bg-error-9',
}

// -----------------------------------------------------------------------
// NotificationItem (internal)
// -----------------------------------------------------------------------

function NotificationItem({
  notification,
  onRead,
  onNavigate,
  getRoute,
  onDismiss,
  unreadStyle,
}: {
  notification: Notification
  onRead: (id: string) => void
  onNavigate: (path: string) => void
  getRoute: (notification: Notification) => string | null
  onDismiss?: (id: string) => void
  unreadStyle: NotificationUnreadStyle
}) {
  const route = getRoute(notification)

  const handleClick = () => {
    if (!notification.isRead) {
      onRead(notification.id)
    }
    if (route) {
      onNavigate(route)
    }
  }

  const metaText = notification.isRead ? 'text-surface-fg-subtle' : UNREAD_META_TEXT[unreadStyle]

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      handleClick()
    }
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      className={cn(
        'group relative flex w-full cursor-pointer items-start gap-ds-04 border-b border-surface-border px-ds-05 py-ds-04 text-left transition-colors duration-fast-02 ease-productive-standard',
        notification.isRead
          ? READ_STYLES[unreadStyle]
          : UNREAD_STYLES[unreadStyle],
      )}
    >
      {/* Tier dot — doubles as read/unread marker */}
      <div className="mt-ds-02b flex shrink-0">
        <span
          className={cn(
            'h-[8px] w-[8px] rounded-pill transition-opacity duration-fast-02 ease-productive-standard',
            TIER_COLORS[notification.tier] || TIER_COLORS.INFO,
            notification.isRead ? 'opacity-20' : 'opacity-100',
          )}
        />
      </div>

      {/* Content */}
      <div className="min-w-0 flex-1">
        <TruncatedText
          as="p"
          className={cn(
            'text-body-md text-surface-fg',
            !notification.isRead && 'font-semibold',
          )}
        >
          {notification.title}
        </TruncatedText>
        {notification.body && (
          <p className={cn('mt-ds-01 line-clamp-2 text-body-sm', metaText)}>
            {notification.body}
          </p>
        )}
        <div className="mt-ds-02 flex items-center gap-ds-03">
          <span className={cn('text-body-sm', metaText)}>
            {formatRelativeTime(notification.createdAt)}
          </span>
          {notification.project && (
            <>
              <span className={metaText}>
                &middot;
              </span>
              <TruncatedText className={cn('text-body-sm', metaText)}>
                {notification.project.title}
              </TruncatedText>
            </>
          )}
        </div>

        {/* Inline actions */}
        {notification.actions && notification.actions.length > 0 && (
          <div className="mt-ds-03 flex items-center gap-ds-02">
            {notification.actions.map((action) => (
              <Button
                key={action.label}
                size="sm"
                variant={action.variant === 'primary' ? 'solid' : 'ghost'}
                color={action.variant === 'danger' ? 'error' : 'accent'}
                onClick={(e) => {
                  e.stopPropagation()
                  action.onClick(notification.id)
                }}
                onKeyDown={(e) => e.stopPropagation()}
              >
                {action.label}
              </Button>
            ))}
          </div>
        )}
      </div>

      {/* Dismiss button */}
      {onDismiss && (
        <button
          type="button"
          aria-label={`Dismiss notification: ${notification.title}`}
          onClick={(e) => {
            e.stopPropagation()
            onDismiss(notification.id)
          }}
          onKeyDown={(e) => e.stopPropagation()}
          className="absolute right-ds-03 top-ds-03 hidden rounded-control-inner p-ds-01 text-surface-fg-subtle transition-[color,background-color,opacity] duration-fast-01 ease-productive-standard hover:bg-surface-panel-hover hover:text-surface-fg-muted group-hover:flex group-focus-within:flex"
        >
          <Icon icon={IconX} size="sm" />
        </button>
      )}
    </div>
  )
}

// -----------------------------------------------------------------------
// NotificationCenter
// -----------------------------------------------------------------------

const NotificationCenter = React.forwardRef<HTMLButtonElement, NotificationCenterProps>(
  (
    {
      notifications = [],
      unreadCount: unreadCountProp,
      unreadStyle = 'recede',
      open,
      onOpenChange,
      isLoading = false,
      hasMore = false,
      onFetchMore,
      onMarkRead,
      onMarkAllRead,
      onNavigate,
      getNotificationRoute,
      onDismiss,
      headerActions,
      emptyState,
      footerSlot,
      popoverClassName,
      className,
      ...props
    },
    ref,
  ) => {
    const scrollRef = useRef<HTMLDivElement>(null)
    const prefersReducedMotion = useReducedMotion()
    const isMobile = useIsMobile()

  const unreadCount =
    unreadCountProp ?? notifications.filter((n) => !n.isRead).length

  const getRoute = getNotificationRoute ?? (() => null)

  const handleNavigate = useCallback(
    (path: string) => {
      onOpenChange?.(false)
      onNavigate?.(path)
    },
    [onNavigate, onOpenChange],
  )

  const handleMarkRead = useCallback(
    (id: string) => {
      onMarkRead?.(id)
    },
    [onMarkRead],
  )

  const handleScroll = useCallback(() => {
    const el = scrollRef.current
    if (!el || isLoading || !hasMore) return
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 50) {
      onFetchMore?.()
    }
  }, [isLoading, hasMore, onFetchMore])

  // Group notifications by date
  const grouped = notifications.reduce<Record<string, Notification[]>>(
    (acc, n) => {
      const group = getDateGroup(n.createdAt)
      if (!acc[group]) acc[group] = []
      acc[group].push(n)
      return acc
    },
    {},
  )

  const groupOrder = ['Today', 'Yesterday', 'Earlier']

  // -- Shared panel content (used in both Popover and Sheet) --
  const panelContent = (
    <>
      {/* Header */}
      <div className="flex items-center justify-between border-b border-surface-border-strong px-ds-05 py-ds-04">
        <div className="flex items-center gap-ds-03">
          {/* On mobile the SheetTitle provides the accessible heading; on desktop use h3 */}
          {!isMobile && (
            <h3 className="text-body-md font-semibold text-surface-fg">
              Notifications
            </h3>
          )}
          {unreadCount > 0 && (
            <span className="flex h-5 min-w-5 items-center justify-center rounded-pill bg-accent-2 px-ds-02b text-body-sm font-semibold text-accent-11">
              {unreadCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-ds-03">
          {unreadCount > 0 && onMarkAllRead && (
            <button
              type="button"
              onClick={onMarkAllRead}
              className="flex items-center gap-ds-02 text-body-sm text-surface-fg-subtle transition-colors hover:text-accent-11"
            >
              <Icon icon={IconChecks} size="sm" />
              Mark all read
            </button>
          )}
          {headerActions}
        </div>
      </div>

      {/* Notification list */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className={cn('overflow-y-auto', isMobile ? 'max-h-[60vh]' : 'max-h-[420px]')}
      >
        {notifications.length === 0 ? (
          emptyState || (
            <div className="flex flex-col items-center justify-center px-ds-05 py-ds-09">
              <div className="flex h-ds-lg w-ds-lg items-center justify-center rounded-pill bg-surface-panel-hover">
                <Icon icon={IconInbox} size="lg" className="text-surface-fg-subtle" />
              </div>
              <p className="mt-ds-04 text-body-md text-surface-fg-subtle">
                No notifications yet
              </p>
              <p className="mt-ds-02 text-body-sm text-surface-fg-subtle">
                You&apos;re all caught up!
              </p>
            </div>
          )
        ) : (
          groupOrder.map((group) => {
            const items = grouped[group]
            if (!items || items.length === 0) return null
            return (
              <div key={group}>
                <div className="sticky top-0 z-raised bg-surface-overlay px-ds-05 py-ds-02b">
                  <span className="text-body-sm font-medium text-surface-fg-subtle">
                    {group}
                  </span>
                </div>
                {items.map((notification, index) => (
                  <motion.div
                    key={notification.id}
                    className="[&:last-child>*]:border-b-0"
                    initial={prefersReducedMotion ? undefined : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={prefersReducedMotion ? { duration: 0 } : { delay: index * 0.03 }}
                  >
                    <NotificationItem
                      notification={notification}
                      onRead={handleMarkRead}
                      onNavigate={handleNavigate}
                      getRoute={getRoute}
                      onDismiss={onDismiss}
                      unreadStyle={unreadStyle}
                    />
                  </motion.div>
                ))}
              </div>
            )
          })
        )}

        {isLoading && (
          <div className="flex items-center justify-center py-ds-05">
            <Spinner />
          </div>
        )}
      </div>
      {footerSlot && (
        <div className="border-t border-surface-border-strong px-ds-05 py-ds-03">
          {footerSlot}
        </div>
      )}
    </>
  )

  // -- Trigger button (shared between both modes) --
  const triggerButton = (
    <button
      {...props}
      ref={ref}
      aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
      className={cn(
        'relative flex h-ds-sm-plus w-ds-sm-plus items-center justify-center rounded-pill border border-card-strong bg-surface-panel text-surface-fg-muted transition-colors ease-productive-standard hover:bg-surface-panel-hover',
        className,
      )}
    >
      <Icon icon={IconBell} size="sm" />
      {unreadCount > 0 && (
        <motion.span
          initial={{ rotate: 0 }}
          animate={prefersReducedMotion ? undefined : { rotate: [0, -3, 3, -1, 1, 0] }}
          transition={prefersReducedMotion ? { duration: 0 } : { duration: durations.slow01, ease: 'easeInOut' }}
          className="absolute -right-ds-01 -top-ds-01 flex h-4 min-w-4 items-center justify-center rounded-pill bg-accent-9 px-ds-02 text-body-xs font-semibold text-accent-fg"
        >
          {unreadCount > 99 ? '99+' : unreadCount}
        </motion.span>
      )}
    </button>
  )

  // -- Mobile: render in a bottom Sheet --
  if (isMobile) {
    return (
      <Sheet open={open} onOpenChange={onOpenChange}>
        <Tooltip>
          <TooltipTrigger asChild>
            <SheetTrigger asChild>
              {triggerButton}
            </SheetTrigger>
          </TooltipTrigger>
          <TooltipContent side="bottom" align="center">
            Notifications
          </TooltipContent>
        </Tooltip>

        <SheetContent side="bottom" className={cn('p-0', popoverClassName)} responsive={false}>
          <SheetTitle className="px-ds-05 pt-ds-04 text-body-md font-semibold text-surface-fg">
            Notifications
          </SheetTitle>
          {panelContent}
        </SheetContent>
      </Sheet>
    )
  }

  // -- Desktop: render in a Popover --
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            {triggerButton}
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent side="bottom" align="center">
          Notifications
        </TooltipContent>
      </Tooltip>

      <PopoverContent
        className={cn(
          // Cap to the room Radix measures beside the trigger; the list scrolls inside.
          'flex max-h-[var(--radix-popover-content-available-height)] w-[380px] flex-col rounded-overlay-lg bg-surface-overlay p-0 shadow-floating',
          popoverClassName,
        )}
        sideOffset={8}
        collisionPadding={8}
        align="end"
      >
        {panelContent}
      </PopoverContent>
    </Popover>
    )
  },
)
NotificationCenter.displayName = 'NotificationCenter'

export { NotificationCenter }
