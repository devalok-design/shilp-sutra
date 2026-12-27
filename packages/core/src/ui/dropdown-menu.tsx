'use client'

import * as DropdownMenuPrimitive from '@primitives/react-dropdown-menu'
import { IconCheck, IconChevronRight, IconCircle } from '@tabler/icons-react'
import { AnimatePresence,motion } from 'framer-motion'
import * as React from 'react'

import { MotionPreference } from '../motion/motion-preference'
import { Icon } from './icon'
import { springs, tweens } from './lib/motion'
import { useControllableOpen } from './lib/use-controllable-open'
import { slotContent } from './lib/slot-content'
import { cn } from './lib/utils'

// ── Internal contexts to thread open state ──

const DropdownMenuOpenContext = React.createContext(false)
const DropdownMenuSubOpenContext = React.createContext(false)

/**
 * DropdownMenu compound component — accessible floating menu triggered by a button, with full
 * keyboard navigation and focus management.
 *
 * **Parts (in composition order):**
 * - `DropdownMenu` — manages open/closed state (this root)
 * - `DropdownMenuTrigger` — element that opens the menu (use `asChild` to render your own button)
 * - `DropdownMenuContent` — the floating menu panel (renders in a portal automatically)
 * - `DropdownMenuItem` — clickable menu item (use `onSelect` for actions)
 * - `DropdownMenuCheckboxItem` — item with a checkbox indicator
 * - `DropdownMenuRadioGroup` — wraps radio items for exclusive selection
 * - `DropdownMenuRadioItem` — item with a radio indicator (must be inside `DropdownMenuRadioGroup`)
 * - `DropdownMenuSub` — root for a nested submenu
 * - `DropdownMenuSubTrigger` — item that reveals a submenu on hover/focus
 * - `DropdownMenuSubContent` — the nested submenu panel
 * - `DropdownMenuLabel` — non-interactive group label (not selectable)
 * - `DropdownMenuSeparator` — horizontal divider between sections
 * - `DropdownMenuShortcut` — right-aligned keyboard shortcut hint text (display only)
 * - `DropdownMenuGroup` — semantic grouping wrapper (no visual output)
 * - `DropdownMenuPortal` — low-level portal wrapper (exported for custom positioning; used internally by DropdownMenuContent)
 *
 * @compound
 * @example
 * // Standard action menu:
 * <DropdownMenu>
 *   <DropdownMenuTrigger asChild>
 *     <Button variant="ghost" size="icon"><IconDotsVertical /></Button>
 *   </DropdownMenuTrigger>
 *   <DropdownMenuContent align="end">
 *     <DropdownMenuLabel>My account</DropdownMenuLabel>
 *     <DropdownMenuSeparator />
 *     <DropdownMenuItem>
 *       <IconUser className="mr-ds-03" />Profile
 *       <DropdownMenuShortcut>⌘P</DropdownMenuShortcut>
 *     </DropdownMenuItem>
 *     <DropdownMenuItem>Settings</DropdownMenuItem>
 *     <DropdownMenuSeparator />
 *     <DropdownMenuItem className="text-error-11">Sign out</DropdownMenuItem>
 *   </DropdownMenuContent>
 * </DropdownMenu>
 *
 * @example
 * // Menu with checkbox items and a nested submenu:
 * <DropdownMenu>
 *   <DropdownMenuTrigger asChild><Button>View options</Button></DropdownMenuTrigger>
 *   <DropdownMenuContent>
 *     <DropdownMenuCheckboxItem checked={showPanel} onCheckedChange={setShowPanel}>
 *       Show side panel
 *     </DropdownMenuCheckboxItem>
 *     <DropdownMenuSeparator />
 *     <DropdownMenuSub>
 *       <DropdownMenuSubTrigger>More tools</DropdownMenuSubTrigger>
 *       <DropdownMenuSubContent>
 *         <DropdownMenuItem>Export CSV</DropdownMenuItem>
 *         <DropdownMenuItem>Export PDF</DropdownMenuItem>
 *       </DropdownMenuSubContent>
 *     </DropdownMenuSub>
 *   </DropdownMenuContent>
 * </DropdownMenu>
 */
const DropdownMenu: React.FC<React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Root>> = ({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  ...props
}) => {
  const { open, setOpen } = useControllableOpen({ open: controlledOpen, defaultOpen, onOpenChange })

  return (
    <DropdownMenuOpenContext.Provider value={open}>
      <DropdownMenuPrimitive.Root open={open} onOpenChange={setOpen} {...props} />
    </DropdownMenuOpenContext.Provider>
  )
}
DropdownMenu.displayName = 'DropdownMenu'

const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger

const DropdownMenuGroup = DropdownMenuPrimitive.Group

const DropdownMenuPortal = DropdownMenuPrimitive.Portal

const DropdownMenuSub: React.FC<React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Sub>> = ({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  ...props
}) => {
  const { open, setOpen } = useControllableOpen({ open: controlledOpen, defaultOpen, onOpenChange })

  return (
    <DropdownMenuSubOpenContext.Provider value={open}>
      <DropdownMenuPrimitive.Sub open={open} onOpenChange={setOpen} {...props} />
    </DropdownMenuSubOpenContext.Provider>
  )
}
DropdownMenuSub.displayName = 'DropdownMenuSub'

const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup

const DropdownMenuSubTrigger = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger> & {
    inset?: boolean
  }
>(({ className, inset, children, asChild, ...props }, ref) => (
  <DropdownMenuPrimitive.SubTrigger
    ref={ref}
    className={cn(
      'flex cursor-default select-none items-center gap-ds-03 rounded-control px-ds-03 py-ds-02b text-body-md outline-hidden focus:bg-surface-panel-hover data-[state=open]:bg-surface-panel-hover [&_svg]:pointer-events-none [&_svg]:h-ico-sm [&_svg]:w-ico-sm [&_svg]:shrink-0',
      inset && 'pl-ds-07',
      className,
    )}
    asChild={asChild}
    {...props}
  >
    {slotContent(asChild, children, (content) => (
      <>
        <span className="min-w-0 truncate">{content}</span>
        <Icon icon={IconChevronRight} size="sm" className="ml-auto shrink-0" />
      </>
    ))}
  </DropdownMenuPrimitive.SubTrigger>
))
DropdownMenuSubTrigger.displayName =
  DropdownMenuPrimitive.SubTrigger.displayName

const DropdownMenuSubContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubContent>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent>
>(({ className, children, ...props }, ref) => {
  const open = React.useContext(DropdownMenuSubOpenContext)

  return (
    <MotionPreference>
      <AnimatePresence>
        {open && (
          <DropdownMenuPrimitive.SubContent
            ref={ref}
            forceMount
            asChild
            {...props}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ ...springs.snappy, opacity: tweens.fade }}
              className={cn(
                'z-popover min-w-[8rem] overflow-hidden rounded-overlay bg-surface-overlay p-ds-02 text-surface-fg shadow-floating',
                className,
              )}
            >
              {children}
            </motion.div>
          </DropdownMenuPrimitive.SubContent>
        )}
      </AnimatePresence>
    </MotionPreference>
  )
})
DropdownMenuSubContent.displayName =
  DropdownMenuPrimitive.SubContent.displayName

const DropdownMenuContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ className, sideOffset = 4, children, ...props }, ref) => {
  const open = React.useContext(DropdownMenuOpenContext)

  return (
    <MotionPreference>
      <AnimatePresence>
        {open && (
          <DropdownMenuPrimitive.Portal forceMount>
            <DropdownMenuPrimitive.Content
              ref={ref}
              sideOffset={sideOffset}
              forceMount
              asChild
              {...props}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ ...springs.snappy, opacity: tweens.fade }}
                className={cn(
                  'z-popover min-w-[8rem] rounded-overlay bg-surface-overlay p-ds-02 text-surface-fg shadow-floating',
                  className,
                )}
              >
                {children}
              </motion.div>
            </DropdownMenuPrimitive.Content>
          </DropdownMenuPrimitive.Portal>
        )}
      </AnimatePresence>
    </MotionPreference>
  )
})
DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName

const DropdownMenuItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> & {
    inset?: boolean
  }
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Item
    ref={ref}
    className={cn(
      'relative flex cursor-default select-none items-center gap-ds-03 rounded-control px-ds-03 py-ds-02b text-body-md outline-hidden transition-colors duration-fast-01 ease-productive-standard hover:bg-surface-panel-hover focus:bg-surface-panel-hover focus:text-surface-fg active:bg-surface-panel-active data-[disabled]:pointer-events-none data-[disabled]:opacity-action-disabled [&>svg]:h-ico-sm [&>svg]:w-ico-sm [&>svg]:shrink-0',
      inset && 'pl-ds-07',
      className,
    )}
    {...props}
  />
))
DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName

const DropdownMenuCheckboxItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem>
>(({ className, children, asChild, checked, ...props }, ref) => (
  <DropdownMenuPrimitive.CheckboxItem
    ref={ref}
    className={cn(
      'relative flex cursor-default select-none items-center rounded-control py-ds-02b pl-ds-07 pr-ds-03 text-body-md outline-hidden transition-colors duration-fast-01 ease-productive-standard hover:bg-surface-panel-hover focus:bg-surface-panel-hover focus:text-surface-fg active:bg-surface-panel-active data-[disabled]:pointer-events-none data-[disabled]:opacity-action-disabled',
      className,
    )}
    checked={checked}
    asChild={asChild}
    {...props}
  >
    {slotContent(asChild, children, (content) => (
      <>
        <span className="absolute left-ds-03 flex h-ico-sm w-ico-sm items-center justify-center">
          <DropdownMenuPrimitive.ItemIndicator>
            <Icon icon={IconCheck} size="sm" />
          </DropdownMenuPrimitive.ItemIndicator>
        </span>
        {content}
      </>
    ))}
  </DropdownMenuPrimitive.CheckboxItem>
))
DropdownMenuCheckboxItem.displayName =
  DropdownMenuPrimitive.CheckboxItem.displayName

const DropdownMenuRadioItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.RadioItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem>
>(({ className, children, asChild, ...props }, ref) => (
  <DropdownMenuPrimitive.RadioItem
    ref={ref}
    className={cn(
      'relative flex cursor-default select-none items-center rounded-control py-ds-02b pl-ds-07 pr-ds-03 text-body-md outline-hidden transition-colors duration-fast-01 ease-productive-standard hover:bg-surface-panel-hover focus:bg-surface-panel-hover focus:text-surface-fg active:bg-surface-panel-active data-[disabled]:pointer-events-none data-[disabled]:opacity-action-disabled',
      className,
    )}
    asChild={asChild}
    {...props}
  >
    {slotContent(asChild, children, (content) => (
      <>
        <span className="absolute left-ds-03 flex h-ico-sm w-ico-sm items-center justify-center">
          <DropdownMenuPrimitive.ItemIndicator>
            <IconCircle className="h-2 w-2 fill-current" />
          </DropdownMenuPrimitive.ItemIndicator>
        </span>
        <span className="min-w-0 truncate">{content}</span>
      </>
    ))}
  </DropdownMenuPrimitive.RadioItem>
))
DropdownMenuRadioItem.displayName = DropdownMenuPrimitive.RadioItem.displayName

const DropdownMenuLabel = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label> & {
    inset?: boolean
  }
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Label
    ref={ref}
    className={cn(
      'px-ds-03 py-ds-02b text-body-md font-semibold',
      inset && 'pl-ds-07',
      className,
    )}
    {...props}
  />
))
DropdownMenuLabel.displayName = DropdownMenuPrimitive.Label.displayName

const DropdownMenuSeparator = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Separator
    ref={ref}
    className={cn('-mx-ds-01 my-ds-02 h-px bg-surface-border', className)}
    {...props}
  />
))
DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName

const DropdownMenuShortcut = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) => {
  return (
    <span
      className={cn('ml-auto text-body-sm text-surface-fg-subtle', className)}
      {...props}
    />
  )
}
DropdownMenuShortcut.displayName = 'DropdownMenuShortcut'

export type DropdownMenuContentProps = React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
export type DropdownMenuItemProps = React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item>

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
}
