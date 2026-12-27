'use client'

import * as PopoverPrimitive from '@primitives/react-popover'
import { AnimatePresence,motion } from 'framer-motion'
import * as React from 'react'

import { useIsMobile } from '../hooks/use-mobile'
import { MotionPreference } from '../motion/motion-preference'
import { BottomSheet } from './lib/bottom-sheet'
import { springs, tweens } from './lib/motion'
import { useControllableOpen } from './lib/use-controllable-open'
import { cn } from './lib/utils'

// ── Internal context to thread `open` state to animated children ──

const PopoverOpenContext = React.createContext<{ open: boolean; onClose: () => void }>({ open: false, onClose: () => {} })

const Popover: React.FC<React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Root>> = ({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  ...props
}) => {
  const { open, setOpen, close } = useControllableOpen({ open: controlledOpen, defaultOpen, onOpenChange })

  const contextValue = React.useMemo(
    () => ({ open, onClose: close }),
    [open, close],
  )

  return (
    <PopoverOpenContext.Provider value={contextValue}>
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen} {...props} />
    </PopoverOpenContext.Provider>
  )
}
Popover.displayName = 'Popover'

const PopoverTrigger = PopoverPrimitive.Trigger

const PopoverAnchor = PopoverPrimitive.Anchor

interface PopoverContentProps extends React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content> {
  /** When true (default), PopoverContent renders as a bottom sheet titled "Options" on mobile (<768px). Set false to always render the anchored popover. */
  responsive?: boolean
}

const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  PopoverContentProps
>(({ className, align = 'center', sideOffset = 4, responsive, children, ...props }, ref) => {
  const isMobileRaw = useIsMobile()
  const isMobile = responsive !== false && isMobileRaw
  const { open, onClose } = React.useContext(PopoverOpenContext)

  if (isMobile) {
    return (
      <BottomSheet
        open={open}
        onOpenChange={(v) => { if (!v) onClose() }}
        title="Options"
        className={className}
      >
        {children}
      </BottomSheet>
    )
  }

  return (
    <MotionPreference>
      <AnimatePresence>
        {open && (
          <PopoverPrimitive.Portal forceMount>
            <PopoverPrimitive.Content
              ref={ref}
              align={align}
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
                  'z-popover w-72 rounded-overlay bg-surface-overlay p-ds-05 text-surface-fg shadow-floating outline-hidden',
                  className,
                )}
              >
                {children}
              </motion.div>
            </PopoverPrimitive.Content>
          </PopoverPrimitive.Portal>
        )}
      </AnimatePresence>
    </MotionPreference>
  )
})
PopoverContent.displayName = PopoverPrimitive.Content.displayName

export type { PopoverContentProps }

export { Popover, PopoverAnchor,PopoverContent, PopoverTrigger }
