'use client'

import * as AlertDialogPrimitive from '@primitives/react-alert-dialog'
import { AnimatePresence,motion } from 'framer-motion'
import * as React from 'react'

import { useIsMobile } from '../hooks/use-mobile'
import { MotionPreference } from '../motion/motion-preference'
import { footerButtonsWrap } from './lib/footer-buttons'
import { springs, tweens } from './lib/motion'
import { cn } from './lib/utils'

// ── Internal context to thread `open` state to animated children ──

type AlertDialogContextValue = { open: boolean }
const AlertDialogContext = React.createContext<AlertDialogContextValue>({ open: false })
const useAlertDialogOpen = () => React.useContext(AlertDialogContext)

const AlertDialog: React.FC<React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Root>> = ({
  open: openProp,
  defaultOpen,
  onOpenChange,
  ...props
}) => {
  const [internalOpen, setInternalOpen] = React.useState(defaultOpen ?? false)
  const isControlled = openProp !== undefined
  const open = isControlled ? openProp : internalOpen

  const handleOpenChange = React.useCallback(
    (nextOpen: boolean) => {
      if (!isControlled) setInternalOpen(nextOpen)
      onOpenChange?.(nextOpen)
    },
    [isControlled, onOpenChange],
  )

  const contextValue = React.useMemo(() => ({ open }), [open])

  return (
    <AlertDialogContext.Provider value={contextValue}>
      <AlertDialogPrimitive.Root open={open} onOpenChange={handleOpenChange} {...props} />
    </AlertDialogContext.Provider>
  )
}
AlertDialog.displayName = 'AlertDialog'

const AlertDialogTrigger = AlertDialogPrimitive.Trigger

const AlertDialogPortal = AlertDialogPrimitive.Portal

const AlertDialogOverlay = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Overlay
    ref={ref}
    forceMount
    className={cn(
      'fixed inset-0 z-modal bg-overlay',
      className,
    )}
    {...props}
  />
))
AlertDialogOverlay.displayName = AlertDialogPrimitive.Overlay.displayName

interface AlertDialogContentProps extends React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Content> {
  /**
   * Below 768px the dialog is a panel at the bottom edge, as tall as its content
   * (up to 85% of the screen, then it scrolls). Set false to centre it there too.
   * @default true
   */
  responsive?: boolean
}

const AlertDialogContent = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Content>,
  AlertDialogContentProps
>(({ className, children, responsive, ...props }, ref) => {
  const { open } = useAlertDialogOpen()
  const isMobileRaw = useIsMobile()
  const isMobile = responsive !== false && isMobileRaw

  return (
    <MotionPreference>
      <AnimatePresence>
        {open && (
          <AlertDialogPortal forceMount>
            <AlertDialogOverlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={tweens.fade}
              />
            </AlertDialogOverlay>
            <AlertDialogPrimitive.Content
              ref={ref}
              forceMount
              asChild
              {...props}
            >
              <motion.div
                initial={isMobile ? { y: '100%' } : { opacity: 0, scale: 0.95, x: '-50%', y: '-50%' }}
                // All four values both ways: a phone can be turned while the question is open.
                animate={isMobile ? { opacity: 1, scale: 1, x: 0, y: 0 } : { opacity: 1, scale: 1, x: '-50%', y: '-50%' }}
                exit={isMobile ? { y: '100%' } : { opacity: 0, scale: 0.95, x: '-50%', y: '-50%' }}
                transition={isMobile
                  ? springs.smooth
                  : { ...springs.smooth, opacity: tweens.fade }
                }
                className={cn(
                  // The dialog itself takes focus when there is no usable Cancel. A ring
                  // around the whole box would mark nothing a person can press.
                  'fixed z-modal grid max-h-svh w-full gap-ds-05 overflow-y-auto bg-surface-overlay p-ds-06 outline-hidden',
                  // Clears the home bar of a phone. Zero anywhere else.
                  'pb-[max(var(--spacing-ds-06),env(safe-area-inset-bottom))]',
                  responsive !== false
                    ? [
                        'shadow-overlay md:left-[50%] md:top-[50%] md:max-w-lg md:rounded-overlay-lg',
                        'max-md:inset-x-0 max-md:bottom-0 max-md:mx-auto max-md:max-h-[85svh] max-md:rounded-t-overlay-lg max-md:border-t max-md:border-surface-border-strong',
                      ]
                    : 'left-[50%] top-[50%] max-w-lg rounded-overlay-lg shadow-overlay',
                  className,
                )}
              >
                {children}
              </motion.div>
            </AlertDialogPrimitive.Content>
          </AlertDialogPortal>
        )}
      </AnimatePresence>
    </MotionPreference>
  )
})
AlertDialogContent.displayName = AlertDialogPrimitive.Content.displayName

const AlertDialogHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex flex-col space-y-ds-02b text-center sm:text-left',
        className,
      )}
      {...props}
    />
  ),
)
AlertDialogHeader.displayName = 'AlertDialogHeader'

const AlertDialogFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex flex-col-reverse gap-ds-03 sm:flex-row sm:justify-end',
        footerButtonsWrap,
        // Button sits in a wrapper of its own; stacked, both fill the row like a plain button.
        'max-sm:[&>span>button]:w-full',
        className,
      )}
      {...props}
    />
  ),
)
AlertDialogFooter.displayName = 'AlertDialogFooter'

const AlertDialogTitle = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Title
    ref={ref}
    className={cn(
      'text-heading-xs font-semibold',
      className,
    )}
    {...props}
  />
))
AlertDialogTitle.displayName = AlertDialogPrimitive.Title.displayName

const AlertDialogDescription = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Description
    ref={ref}
    className={cn('text-body-md text-surface-fg-muted', className)}
    {...props}
  />
))
AlertDialogDescription.displayName =
  AlertDialogPrimitive.Description.displayName

const AlertDialogAction = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Action>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Action>
>(({ className, asChild, ...props }, ref) => (
  <AlertDialogPrimitive.Action
    ref={ref}
    asChild={asChild}
    // With asChild the child (usually a <Button>) owns its styling; the
    // recipe would win the tailwind-merge and override its variant/color.
    className={asChild ? className : cn(
      'inline-flex h-ds-md items-center justify-center rounded-control px-ds-05 text-body-md font-semibold transition-colors bg-accent-9 text-accent-fg hover:bg-accent-10 active:bg-accent-10 shadow-raised focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-action-disabled',
      className,
    )}
    {...props}
  />
))
AlertDialogAction.displayName = AlertDialogPrimitive.Action.displayName

const AlertDialogCancel = React.forwardRef<
  React.ElementRef<typeof AlertDialogPrimitive.Cancel>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Cancel>
>(({ className, asChild, ...props }, ref) => (
  <AlertDialogPrimitive.Cancel
    ref={ref}
    asChild={asChild}
    className={asChild ? className : cn(
      'inline-flex h-ds-md items-center justify-center rounded-control px-ds-05 text-body-md font-semibold transition-colors bg-transparent text-surface-fg-muted border border-surface-border-interactive hover:bg-surface-panel-hover hover:text-surface-fg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-action-disabled',
      className,
    )}
    {...props}
  />
))
AlertDialogCancel.displayName = AlertDialogPrimitive.Cancel.displayName

export type { AlertDialogContentProps }
export type AlertDialogActionProps = React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Action>
export type AlertDialogCancelProps = React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Cancel>

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
}
