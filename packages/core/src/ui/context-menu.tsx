'use client'

import * as ContextMenuPrimitive from "@primitives/react-context-menu"
import { IconCheck, IconChevronRight, IconCircle } from '@tabler/icons-react'
import { AnimatePresence,motion } from 'framer-motion'
import * as React from "react"

import { MotionPreference } from '../motion/motion-preference'
import { Icon } from './icon'
import { springs, tweens } from './lib/motion'
import { slotContent } from './lib/slot-content'
import { cn } from "./lib/utils"

// ── Internal contexts to thread open state ──

const ContextMenuOpenContext = React.createContext(false)
const ContextMenuSubOpenContext = React.createContext(false)

const ContextMenu: React.FC<React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Root>> = ({
  onOpenChange,
  ...props
}) => {
  const [open, setOpen] = React.useState(false)

  const handleOpenChange = React.useCallback(
    (value: boolean) => {
      setOpen(value)
      onOpenChange?.(value)
    },
    [onOpenChange],
  )

  return (
    <ContextMenuOpenContext.Provider value={open}>
      <ContextMenuPrimitive.Root onOpenChange={handleOpenChange} {...props} />
    </ContextMenuOpenContext.Provider>
  )
}
ContextMenu.displayName = 'ContextMenu'

const ContextMenuTrigger = ContextMenuPrimitive.Trigger

const ContextMenuGroup = ContextMenuPrimitive.Group

const ContextMenuPortal = ContextMenuPrimitive.Portal

const ContextMenuSub: React.FC<React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Sub>> = ({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  ...props
}) => {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen

  const handleOpenChange = React.useCallback(
    (value: boolean) => {
      if (!isControlled) setUncontrolledOpen(value)
      onOpenChange?.(value)
    },
    [isControlled, onOpenChange],
  )

  return (
    <ContextMenuSubOpenContext.Provider value={open}>
      <ContextMenuPrimitive.Sub open={open} onOpenChange={handleOpenChange} {...props} />
    </ContextMenuSubOpenContext.Provider>
  )
}
ContextMenuSub.displayName = 'ContextMenuSub'

const ContextMenuRadioGroup = ContextMenuPrimitive.RadioGroup

const ContextMenuSubTrigger = React.forwardRef<
  React.ElementRef<typeof ContextMenuPrimitive.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.SubTrigger> & {
    inset?: boolean
  }
>(({ className, inset, children, asChild, ...props }, ref) => (
  <ContextMenuPrimitive.SubTrigger
    ref={ref}
    className={cn(
      "flex cursor-default select-none items-center rounded-control px-ds-03 py-ds-02b text-body-md outline-hidden focus:bg-surface-panel-hover focus:text-surface-fg data-[state=open]:bg-surface-panel-hover data-[state=open]:text-surface-fg",
      inset && "pl-ds-07",
      className
    )}
    asChild={asChild}
    {...props}
  >
    {slotContent(asChild, children, (content) => (
      <>
        {content}
        <Icon icon={IconChevronRight} size="sm" className="ml-auto" />
      </>
    ))}
  </ContextMenuPrimitive.SubTrigger>
))
ContextMenuSubTrigger.displayName = ContextMenuPrimitive.SubTrigger.displayName

const ContextMenuSubContent = React.forwardRef<
  React.ElementRef<typeof ContextMenuPrimitive.SubContent>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.SubContent>
>(({ className, children, ...props }, ref) => {
  const open = React.useContext(ContextMenuSubOpenContext)

  return (
    <MotionPreference>
      <AnimatePresence>
        {open && (
          <ContextMenuPrimitive.SubContent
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
                "z-popover min-w-[8rem] overflow-hidden rounded-overlay bg-surface-overlay p-ds-02 text-surface-fg shadow-floating",
                className
              )}
            >
              {children}
            </motion.div>
          </ContextMenuPrimitive.SubContent>
        )}
      </AnimatePresence>
    </MotionPreference>
  )
})
ContextMenuSubContent.displayName = ContextMenuPrimitive.SubContent.displayName

const ContextMenuContent = React.forwardRef<
  React.ElementRef<typeof ContextMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Content>
>(({ className, children, ...props }, ref) => {
  const open = React.useContext(ContextMenuOpenContext)

  return (
    <MotionPreference>
      <AnimatePresence>
        {open && (
          <ContextMenuPrimitive.Portal forceMount>
            <ContextMenuPrimitive.Content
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
                  "z-popover rounded-overlay bg-surface-overlay p-ds-02 text-surface-fg shadow-floating",
                  className
                )}
              >
                {children}
              </motion.div>
            </ContextMenuPrimitive.Content>
          </ContextMenuPrimitive.Portal>
        )}
      </AnimatePresence>
    </MotionPreference>
  )
})
ContextMenuContent.displayName = ContextMenuPrimitive.Content.displayName

const ContextMenuItem = React.forwardRef<
  React.ElementRef<typeof ContextMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Item> & {
    inset?: boolean
  }
>(({ className, inset, ...props }, ref) => (
  <ContextMenuPrimitive.Item
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-control px-ds-03 py-ds-02b text-body-md outline-hidden focus:bg-surface-panel-hover focus:text-surface-fg data-[disabled]:pointer-events-none data-[disabled]:opacity-action-disabled",
      inset && "pl-ds-07",
      className
    )}
    {...props}
  />
))
ContextMenuItem.displayName = ContextMenuPrimitive.Item.displayName

const ContextMenuCheckboxItem = React.forwardRef<
  React.ElementRef<typeof ContextMenuPrimitive.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.CheckboxItem>
>(({ className, children, asChild, checked, ...props }, ref) => (
  <ContextMenuPrimitive.CheckboxItem
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-control py-ds-02b pl-ds-07 pr-ds-03 text-body-md outline-hidden focus:bg-surface-panel-hover focus:text-surface-fg data-[disabled]:pointer-events-none data-[disabled]:opacity-action-disabled",
      className
    )}
    checked={checked}
    asChild={asChild}
    {...props}
  >
    {slotContent(asChild, children, (content) => (
      <>
        <span className="absolute left-ds-03 flex h-ico-sm w-ico-sm items-center justify-center">
          <ContextMenuPrimitive.ItemIndicator>
            <Icon icon={IconCheck} size="sm" />
          </ContextMenuPrimitive.ItemIndicator>
        </span>
        {content}
      </>
    ))}
  </ContextMenuPrimitive.CheckboxItem>
))
ContextMenuCheckboxItem.displayName =
  ContextMenuPrimitive.CheckboxItem.displayName

const ContextMenuRadioItem = React.forwardRef<
  React.ElementRef<typeof ContextMenuPrimitive.RadioItem>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.RadioItem>
>(({ className, children, asChild, ...props }, ref) => (
  <ContextMenuPrimitive.RadioItem
    ref={ref}
    className={cn(
      "relative flex cursor-default select-none items-center rounded-control py-ds-02b pl-ds-07 pr-ds-03 text-body-md outline-hidden focus:bg-surface-panel-hover focus:text-surface-fg data-[disabled]:pointer-events-none data-[disabled]:opacity-action-disabled",
      className
    )}
    asChild={asChild}
    {...props}
  >
    {slotContent(asChild, children, (content) => (
      <>
        <span className="absolute left-ds-03 flex h-ico-sm w-ico-sm items-center justify-center">
          <ContextMenuPrimitive.ItemIndicator>
            <Icon icon={IconCircle} size="sm" className="fill-current" />
          </ContextMenuPrimitive.ItemIndicator>
        </span>
        {content}
      </>
    ))}
  </ContextMenuPrimitive.RadioItem>
))
ContextMenuRadioItem.displayName = ContextMenuPrimitive.RadioItem.displayName

const ContextMenuLabel = React.forwardRef<
  React.ElementRef<typeof ContextMenuPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Label> & {
    inset?: boolean
  }
>(({ className, inset, ...props }, ref) => (
  <ContextMenuPrimitive.Label
    ref={ref}
    className={cn(
      "px-ds-03 py-ds-02b text-body-md font-semibold text-surface-fg",
      inset && "pl-ds-07",
      className
    )}
    {...props}
  />
))
ContextMenuLabel.displayName = ContextMenuPrimitive.Label.displayName

const ContextMenuSeparator = React.forwardRef<
  React.ElementRef<typeof ContextMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <ContextMenuPrimitive.Separator
    ref={ref}
    className={cn("-mx-ds-01 my-ds-02 h-px bg-surface-border", className)}
    {...props}
  />
))
ContextMenuSeparator.displayName = ContextMenuPrimitive.Separator.displayName

const ContextMenuShortcut = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) => {
  return (
    <span
      className={cn(
        "ml-auto text-body-sm text-surface-fg-subtle",
        className
      )}
      {...props}
    />
  )
}
ContextMenuShortcut.displayName = "ContextMenuShortcut"

export type ContextMenuContentProps = React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Content>
export type ContextMenuItemProps = React.ComponentPropsWithoutRef<typeof ContextMenuPrimitive.Item>

export {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
}
