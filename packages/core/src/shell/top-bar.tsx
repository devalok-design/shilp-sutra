'use client'

/**
 * TopBar v2 — Composition-based application top bar.
 *
 * Subcomponents: TopBar.Left, TopBar.Center, TopBar.Right,
 * TopBar.Section, TopBar.IconButton, TopBar.Title, TopBar.Status,
 * TopBar.UserMenu.
 */
import { IconLogout, IconMoon, IconSun,IconUser } from '@tabler/icons-react'
import * as React from 'react'

import { useColorMode } from '../hooks/use-color-mode'
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import { Icon } from '../ui/icon'
import { IconProvider } from '../ui/icon-context'
import type { IconInput } from '../ui/lib/icon-input'
import { normalizeIcon } from '../ui/lib/normalize-icon'
import { cn } from '../ui/lib/utils'
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '../ui/tooltip'
import { TruncatedText } from '../ui/truncated-text'

// -----------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------

export interface TopBarUser {
  name: string
  email?: string
  image?: string | null
}

export interface UserMenuItem {
  /** Display label */
  label: string
  /** Optional icon. Accepts any `IconInput`. */
  icon?: IconInput
  /** Navigate via onNavigate when clicked */
  href?: string
  /** Custom click handler */
  onClick?: () => void
  /** Render a separator before this item */
  separator?: boolean
  /** Text color semantic token (e.g. "error") — maps to text-{color} */
  color?: string
  /** Badge content — string for count, true for dot indicator */
  badge?: string | boolean
  /** Whether the item is disabled */
  disabled?: boolean
}

// -----------------------------------------------------------------------
// TopBar (root)
// -----------------------------------------------------------------------

interface TopBarRootProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactNode
  className?: string
}

/** Whether something stands in the middle of the bar, which leaves little room beside it. */
const HasCenterContext = React.createContext(false)

const TopBarRoot = React.forwardRef<HTMLElement, TopBarRootProps>(
  ({ className, children, ...props }, ref) => {
    // Detect if a Center zone is present to switch to grid layout
    const hasCenter = React.Children.toArray(children).some(
      (child) => React.isValidElement(child) && child.type === TopBarCenter,
    )

    return (
      <header
        {...props}
        ref={ref}
        className={cn(
          'z-sticky w-full border-b border-surface-border-strong bg-surface-base px-ds-05 py-ds-04 md:px-ds-06',
          hasCenter
            ? 'grid grid-cols-[1fr_minmax(0,auto)_1fr] items-center'
            : 'flex items-center',
          className,
        )}
      >
        <HasCenterContext.Provider value={hasCenter}>{children}</HasCenterContext.Provider>
      </header>
    )
  },
)
TopBarRoot.displayName = 'TopBar'

// -----------------------------------------------------------------------
// TopBar.Left
// -----------------------------------------------------------------------

interface TopBarLeftProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

const TopBarLeft = React.forwardRef<HTMLDivElement, TopBarLeftProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex items-center gap-ds-04', className)}
      {...props}
    >
      {children}
    </div>
  ),
)
TopBarLeft.displayName = 'TopBar.Left'

// -----------------------------------------------------------------------
// TopBar.Center
// -----------------------------------------------------------------------

interface TopBarCenterProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

const TopBarCenter = React.forwardRef<HTMLDivElement, TopBarCenterProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex min-w-0 items-center justify-center px-ds-04 [&>*]:max-w-full', className)}
      {...props}
    >
      {children}
    </div>
  ),
)
TopBarCenter.displayName = 'TopBar.Center'

// -----------------------------------------------------------------------
// TopBar.Right
// -----------------------------------------------------------------------

interface TopBarRightProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode
}

const TopBarRight = React.forwardRef<HTMLDivElement, TopBarRightProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('ml-auto flex items-center gap-ds-04', className)}
      {...props}
    >
      {children}
    </div>
  ),
)
TopBarRight.displayName = 'TopBar.Right'

// -----------------------------------------------------------------------
// TopBar.Section
// -----------------------------------------------------------------------

const gapMap = {
  tight: 'gap-ds-02',
  default: 'gap-ds-04',
  loose: 'gap-ds-06',
} as const

interface TopBarSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  gap?: keyof typeof gapMap
  children: React.ReactNode
}

const TopBarSection = React.forwardRef<HTMLDivElement, TopBarSectionProps>(
  ({ gap = 'default', className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('flex items-center', gapMap[gap], className)}
      {...props}
    >
      {children}
    </div>
  ),
)
TopBarSection.displayName = 'TopBar.Section'

// -----------------------------------------------------------------------
// TopBar.IconButton
// -----------------------------------------------------------------------

interface TopBarIconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  icon: IconInput
  tooltip: string
}

const TopBarIconButton = React.forwardRef<
  HTMLButtonElement,
  TopBarIconButtonProps
>(({ icon, tooltip, className, ...props }, ref) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <button
        ref={ref}
        type="button"
        aria-label={tooltip}
        className={cn(
          'flex h-ds-sm-plus w-ds-sm-plus items-center justify-center rounded-pill border border-surface-border-interactive bg-surface-panel-hover text-surface-fg-muted transition-[color,background-color,border-color,transform] hover:bg-surface-panel-active active:scale-90 duration-fast-01 ease-productive-standard',
          className,
        )}
        {...props}
      >
        <span className="[&>svg]:h-ico-sm [&>svg]:w-ico-sm" aria-hidden="true">
          <IconProvider size="sm">{normalizeIcon(icon)}</IconProvider>
        </span>
      </button>
    </TooltipTrigger>
    <TooltipContent side="bottom" align="center">
      {tooltip}
    </TooltipContent>
  </Tooltip>
))
TopBarIconButton.displayName = 'TopBar.IconButton'

// -----------------------------------------------------------------------
// TopBar.Title
// -----------------------------------------------------------------------

interface TopBarTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children: React.ReactNode
}

const TopBarTitle = React.forwardRef<HTMLHeadingElement, TopBarTitleProps>(
  ({ className, children, ...props }, ref) => (
    <h2
      ref={ref}
      className={cn(
        'hidden text-heading-xs text-surface-fg md:block',
        className,
      )}
      {...props}
    >
      {children}
    </h2>
  ),
)
TopBarTitle.displayName = 'TopBar.Title'

// -----------------------------------------------------------------------
// TopBar.Status
// -----------------------------------------------------------------------

/**
 * A few words about the whole app that stay in the bar until it is over, such as being
 * offline. Put it last in `TopBar.Left`, and keep it mounted: turn it on and off with
 * `show`, so that a screen reader reads the words out when they appear.
 *
 * In a bar with a `TopBar.Center`, screens under 1280px show only the icon and the title.
 * A screen reader still gets all the words.
 */
export interface TopBarStatusProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Whether it is happening now. @default true */
  show?: boolean
  /** Icon before the words. Accepts any `IconInput`. */
  icon?: IconInput
  /** The state, in a word or two, with its full stop: "Offline." */
  title: string
  /** What it means for the person: "You can read, but not save yet". */
  children?: React.ReactNode
  /** Shorter words for screens under 768px. Without it, phones show `children`. */
  short?: React.ReactNode
}

const TopBarStatus = React.forwardRef<HTMLDivElement, TopBarStatusProps>(
  ({ show = true, icon, title, children, short, className, ...props }, ref) => {
    const hasCenter = React.useContext(HasCenterContext)
    return (
      <div
        ref={ref}
        role="status"
        {...props}
        className={
          show
            ? // Two lines of body-sm are as tall as the buttons. The words give way before the
              // page title does, down to their longest word.
              cn('flex shrink-[99] items-center gap-ds-03 text-body-sm text-surface-fg lg:text-body-md', className)
            : 'sr-only'
        }
      >
        {show && (
          <>
            {icon && (
              <span className="flex shrink-0" aria-hidden="true">
                <IconProvider size="sm">{normalizeIcon(icon)}</IconProvider>
              </span>
            )}
            <span>
              <strong className="font-semibold">{title}</strong>
              {hasCenter ? (
                <span className="max-xl:sr-only"> {children ?? short}</span>
              ) : (
                <>
                  {short != null && <span className="md:hidden"> {short}</span>}
                  {children != null && (
                    <span className={cn(short != null && 'max-md:hidden')}> {children}</span>
                  )}
                </>
              )}
            </span>
          </>
        )}
      </div>
    )
  },
)
TopBarStatus.displayName = 'TopBar.Status'

// -----------------------------------------------------------------------
// TopBar.UserMenu
// -----------------------------------------------------------------------

interface TopBarUserMenuProps {
  user: TopBarUser
  onNavigate?: (path: string) => void
  onLogout?: () => void
  userMenuItems?: UserMenuItem[]
  className?: string
}

const TopBarUserMenu = React.forwardRef<HTMLButtonElement, TopBarUserMenuProps>(
  ({ user, onNavigate, onLogout, userMenuItems, className }, ref) => {
    const { colorMode, toggleColorMode } = useColorMode()

    return (
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <button
                ref={ref}
                type="button"
                className={cn('flex items-center gap-ds-03 rounded-pill outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9 focus-visible:ring-offset-2', className)}
              >
                <Avatar className="h-ds-sm-plus w-ds-sm-plus cursor-pointer">
                  {user.image ? (
                    <AvatarImage src={user.image} alt={user.name} />
                  ) : null}
                  <AvatarFallback className="bg-surface-panel-hover text-surface-fg">
                    {user.name?.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
              </button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent side="bottom" align="center">
            User Menu
          </TooltipContent>
        </Tooltip>

        <DropdownMenuContent
          className="w-[200px] rounded-overlay-lg bg-surface-overlay p-0 shadow-floating"
          sideOffset={8}
          align="end"
        >
          {/* User Info */}
          <div className="border-b border-surface-border-strong px-ds-05 py-ds-04">
            <p className="text-body-md text-surface-fg">{user.name}</p>
            {user.email && (
              <TruncatedText as="p" mode="middle" className="text-body-sm text-surface-fg-subtle">
                {user.email}
              </TruncatedText>
            )}
          </div>

          <DropdownMenuItem
            className="flex w-full cursor-pointer items-center gap-ds-03 px-ds-05 py-ds-04 hover:bg-surface-panel-hover"
            onClick={() => onNavigate?.('/profile')}
          >
            <Icon icon={IconUser} size="sm" className="text-surface-fg-muted" />
            <span className="text-body-md text-surface-fg-muted">Profile</span>
          </DropdownMenuItem>

          {/* Custom user menu items */}
          {userMenuItems?.map((item, index) => {
            const colorMap: Record<string, string> = {
              error: 'text-error-11',
              success: 'text-success-11',
              warning: 'text-warning-11',
              info: 'text-info-11',
            }
            const textColor = item.color
              ? (colorMap[item.color] ?? 'text-surface-fg-muted')
              : 'text-surface-fg-muted'
            return (
              <React.Fragment key={item.label + index}>
                {item.separator && (
                  <DropdownMenuSeparator className="bg-surface-border" />
                )}
                <DropdownMenuItem
                  className={cn(
                    'flex w-full cursor-pointer items-center gap-ds-03 px-ds-05 py-ds-04 hover:bg-surface-panel-hover',
                    item.disabled && 'pointer-events-none opacity-action-disabled',
                  )}
                  disabled={item.disabled}
                  onClick={() => {
                    if (item.disabled) return
                    if (item.onClick) item.onClick()
                    else if (item.href) onNavigate?.(item.href)
                  }}
                >
                  {item.icon && (
                    <span
                      className={cn(
                        '[&>svg]:h-ico-sm [&>svg]:w-ico-sm',
                        textColor,
                      )}
                    >
                      <IconProvider size="sm">{normalizeIcon(item.icon)}</IconProvider>
                    </span>
                  )}
                  <span className={cn('text-body-md', textColor)}>
                    {item.label}
                  </span>
                  {item.badge != null &&
                    item.badge !== false &&
                    (typeof item.badge === 'string' ? (
                      <span className="ml-auto inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-pill bg-error-9 px-ds-02 text-[10px] font-semibold leading-none text-error-fg">
                        {item.badge}
                      </span>
                    ) : (
                      <span className="ml-auto h-[8px] w-[8px] rounded-pill bg-error-9" />
                    ))}
                </DropdownMenuItem>
              </React.Fragment>
            )
          })}

          <DropdownMenuItem
            className="flex w-full cursor-pointer items-center gap-ds-03 px-ds-05 py-ds-04 hover:bg-surface-panel-hover"
            onClick={toggleColorMode}
          >
            {colorMode === 'dark' ? (
              <Icon icon={IconSun} size="sm" className="text-surface-fg-muted" />
            ) : (
              <Icon icon={IconMoon} size="sm" className="text-surface-fg-muted" />
            )}
            <span className="text-body-md text-surface-fg-muted">
              {colorMode === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </span>
          </DropdownMenuItem>

          {onLogout && (
            <>
              <DropdownMenuSeparator className="bg-surface-border" />
              <DropdownMenuItem
                className="flex w-full cursor-pointer items-center gap-ds-03 px-ds-05 py-ds-04 hover:bg-surface-panel-hover"
                onClick={onLogout}
              >
                <Icon icon={IconLogout} size="sm" className="text-error-11" />
                <span className="text-body-md text-error-11">Logout</span>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    )
  },
)
TopBarUserMenu.displayName = 'TopBar.UserMenu'

// -----------------------------------------------------------------------
// Compound export
// -----------------------------------------------------------------------

export type TopBarProps = TopBarRootProps

const TopBar = Object.assign(TopBarRoot, {
  Left: TopBarLeft,
  Center: TopBarCenter,
  Right: TopBarRight,
  Section: TopBarSection,
  IconButton: TopBarIconButton,
  Title: TopBarTitle,
  Status: TopBarStatus,
  UserMenu: TopBarUserMenu,
})

export { TopBar }
