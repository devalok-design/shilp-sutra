'use client'

import * as DialogPrimitive from '@primitives/react-dialog'
import { IconX } from '@tabler/icons-react'
import { animate, AnimatePresence, motion, type PanInfo, useDragControls, useReducedMotion } from 'framer-motion'
import * as React from 'react'

import { useIsMobile } from '../hooks/use-mobile'
import { Icon } from '../ui/icon'
import { springs, tweens } from '../ui/lib/motion'
import { cn } from '../ui/lib/utils'

/**
 * ResponsiveModal — one overlay that is a centered **Dialog** on desktop (md+)
 * and a partial, content-height **bottom sheet** on mobile (drag-to-dismiss,
 * optional snap points). Built on the same accessible dialog primitive as
 * `Dialog` and `Sheet` (focus trap, Escape, scroll lock), so it is an
 * alternative-to both — not a re-roll.
 *
 * Why it exists: `DialogContent responsive` collapses to a full-screen takeover
 * on mobile (`inset-0`), which leaves dead space under short content and drops
 * the drawer affordances users expect. This composes the two correct halves and
 * owns the fiddly bits (pinned header, internal scroll body with sane height
 * caps, close-button stacking above an optional full-bleed background) so
 * consumers stop hand-rolling a `useIsMobile()` switch.
 *
 * **Parts (in composition order):**
 * - `ResponsiveModal` — open/close state (this root)
 * - `ResponsiveModalTrigger` — opens it (use `asChild`)
 * - `ResponsiveModalContent` — the switching panel (Dialog md+ / bottom sheet below)
 * - `ResponsiveModalBackground` — optional full-bleed layer painted behind content (`-z-10`)
 * - `ResponsiveModalHeader` — pinned; stays put while the body scrolls
 * - `ResponsiveModalTitle` — required for accessibility (labels the dialog)
 * - `ResponsiveModalDescription` — optional subtitle
 * - `ResponsiveModalBody` — internal scroll region (capped 85dvh desktop / 90dvh mobile)
 * - `ResponsiveModalFooter` — pinned action row
 * - `ResponsiveModalClose` — manual close (a close button is built into Content)
 *
 * @compound
 * @example
 * <ResponsiveModal>
 *   <ResponsiveModalTrigger asChild><Button>Open</Button></ResponsiveModalTrigger>
 *   <ResponsiveModalContent>
 *     <ResponsiveModalHeader>
 *       <ResponsiveModalTitle>Filters</ResponsiveModalTitle>
 *       <ResponsiveModalDescription>Narrow the result set.</ResponsiveModalDescription>
 *     </ResponsiveModalHeader>
 *     <ResponsiveModalBody>…form fields…</ResponsiveModalBody>
 *     <ResponsiveModalFooter>
 *       <ResponsiveModalClose asChild><Button variant="soft">Cancel</Button></ResponsiveModalClose>
 *       <Button>Apply</Button>
 *     </ResponsiveModalFooter>
 *   </ResponsiveModalContent>
 * </ResponsiveModal>
 */

// ── Context ──────────────────────────────────────────────────────────────────

type ResponsiveModalContextValue = {
  open: boolean
  isMobile: boolean
  dismissable: boolean
  onClose: () => void
}
const ResponsiveModalContext = React.createContext<ResponsiveModalContextValue>({
  open: false,
  isMobile: false,
  dismissable: true,
  onClose: () => {},
})
const useResponsiveModal = () => React.useContext(ResponsiveModalContext)

// ── Root ──────────────────────────────────────────────────────────────────────

export interface ResponsiveModalProps
  extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Root> {
  /** When false, Escape/overlay/drag cannot dismiss — only an explicit Close/onOpenChange can. @default true */
  dismissable?: boolean
}

const ResponsiveModal: React.FC<ResponsiveModalProps> = ({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  dismissable = true,
  children,
  ...props
}) => {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen)
  const isControlled = controlledOpen !== undefined
  const open = isControlled ? controlledOpen : uncontrolledOpen
  const isMobile = useIsMobile()

  const handleOpenChange = React.useCallback(
    (value: boolean) => {
      // A non-dismissable modal ignores the primitive's implicit close attempts
      // (Escape, outside-click); only value=true or an explicit close gets through.
      if (!value && !dismissable) return
      if (!isControlled) setUncontrolledOpen(value)
      onOpenChange?.(value)
    },
    [isControlled, onOpenChange, dismissable],
  )

  const contextValue = React.useMemo<ResponsiveModalContextValue>(
    () => ({ open, isMobile, dismissable, onClose: () => handleOpenChange(false) }),
    [open, isMobile, dismissable, handleOpenChange],
  )

  return (
    <ResponsiveModalContext.Provider value={contextValue}>
      <DialogPrimitive.Root open={open} onOpenChange={handleOpenChange} {...props}>
        {children}
      </DialogPrimitive.Root>
    </ResponsiveModalContext.Provider>
  )
}
ResponsiveModal.displayName = 'ResponsiveModal'

const ResponsiveModalTrigger = DialogPrimitive.Trigger
const ResponsiveModalClose = DialogPrimitive.Close
const ResponsiveModalPortal = DialogPrimitive.Portal

const ResponsiveModalOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    forceMount
    className={cn('fixed inset-0 z-overlay bg-overlay', className)}
    {...props}
  />
))
ResponsiveModalOverlay.displayName = 'ResponsiveModalOverlay'

// ── Snap points ────────────────────────────────────────────────────────────────
// A snap point is a fraction (0,1] of the viewport height the sheet rests at.
// Omitted → the sheet is content-height (capped at 90dvh) with a single rest at
// its natural height. Provided → the sheet is tall enough for the largest snap
// and rests at each fraction; dragging below the smallest past a threshold
// dismisses (when dismissable).

function nearestSnapIndex(currentVisibleFraction: number, snapPoints: number[]) {
  let best = 0
  let bestDist = Infinity
  for (let i = 0; i < snapPoints.length; i++) {
    const d = Math.abs(snapPoints[i] - currentVisibleFraction)
    if (d < bestDist) {
      bestDist = d
      best = i
    }
  }
  return best
}

// ── Content ──────────────────────────────────────────────────────────────────

export interface ResponsiveModalContentProps
  extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> {
  /**
   * Mobile-only. Rest heights as ascending fractions of viewport height, e.g.
   * `[0.5, 0.9]`. Omit for a content-height sheet. The largest fraction caps the
   * sheet height. Ignored on desktop.
   */
  snapPoints?: number[]
  /**
   * Mobile-only. Index into `snapPoints` the sheet opens at. A sheet that cannot be dragged
   * (`dismissable={false}`, or reduced motion) opens at the tallest. @default last (tallest)
   */
  defaultSnapPoint?: number
}

const DRAG_DISMISS_THRESHOLD_PX = 120
const DRAG_DISMISS_VELOCITY = 500

const ResponsiveModalContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  ResponsiveModalContentProps
>(({ className, children, snapPoints, defaultSnapPoint, ...props }, ref) => {
  const { open, isMobile, dismissable, onClose } = useResponsiveModal()
  const reduced = useReducedMotion()
  const dragControls = useDragControls()

  const hasSnaps = isMobile && Array.isArray(snapPoints) && snapPoints.length > 0
  const sortedSnaps = React.useMemo(
    () => (hasSnaps ? [...snapPoints!].sort((a, b) => a - b) : []),
    [hasSnaps, snapPoints],
  )
  const maxSnap = sortedSnaps.length ? sortedSnaps[sortedSnaps.length - 1] : 1
  const initialSnap = React.useMemo(() => {
    if (!sortedSnaps.length) return 0
    const d = defaultSnapPoint ?? sortedSnaps.length - 1
    return Math.min(Math.max(d, 0), sortedSnaps.length - 1)
  }, [sortedSnaps, defaultSnapPoint])

  const [activeSnap, setActiveSnap] = React.useState(initialSnap)
  const panelRef = React.useRef<HTMLDivElement | null>(null)
  // The panel keeps its last handlers while it slides out, so they read this and not `open`.
  const isOpen = React.useRef(open)

  // Before the next paint, or a finger that lets go in that moment still counts.
  React.useLayoutEffect(() => {
    isOpen.current = open
    // A finger that still holds the sheet would stop it half-way.
    if (!open) dragControls.cancel()
  }, [open, dragControls])

  // Reset to the opening snap each time it re-opens.
  React.useEffect(() => {
    if (open) setActiveSnap(initialSnap)
  }, [open, initialSnap])

  const composedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      panelRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node
    },
    [ref],
  )

  const canDrag = isMobile && dismissable && !reduced
  // A sheet that cannot be dragged stands at its tallest stop, or its end would be out of reach.
  const tallest = sortedSnaps.length - 1
  const currentSnap = canDrag ? Math.min(activeSnap, tallest) : tallest
  // The stop to go back to. A drag that ends sets it before the next render does.
  const snapRef = React.useRef(currentSnap)
  React.useEffect(() => {
    snapRef.current = currentSnap
  }, [currentSnap])

  // Where the sheet rests: 0 at the tallest stop, further down at a lower one. In percent of
  // its own height, so it is known before the panel is in the page.
  const restY = (index: number) =>
    hasSnaps ? `${((maxSnap - sortedSnaps[index]!) / maxSnap) * 100}%` : 0

  // `animate` runs only when the stop changes. This also brings back a sheet that stays at its stop.
  const settle = (index: number) => {
    if (isOpen.current && panelRef.current) animate(panelRef.current, { y: restY(index) }, springs.smooth)
  }

  const handleDragEnd = (_e: unknown, info: PanInfo) => {
    const height = panelRef.current?.getBoundingClientRect().height
    if (!height || !isOpen.current) return
    if (!hasSnaps) {
      // Content-height sheet: single rest; drag down past threshold dismisses.
      settle(0)
      if (info.offset.y > DRAG_DISMISS_THRESHOLD_PX || info.velocity.y > DRAG_DISMISS_VELOCITY) onClose()
      return
    }
    // Snapped sheet: what shows below the finger, which is on the handle at its top edge. The panel
    // itself may already have moved on, and it can be caught on its way to a stop.
    const draggedVisible = ((window.innerHeight - (info.point.y - window.scrollY)) / height) * maxSnap
    const belowLowest = sortedSnaps[0]! - draggedVisible
    if (currentSnap === 0 && (belowLowest > 0.15 || (belowLowest > 0 && info.velocity.y > DRAG_DISMISS_VELOCITY))) {
      // First back to its stop, for an app that does not let it close.
      settle(0)
      onClose()
      return
    }
    const next = nearestSnapIndex(draggedVisible, sortedSnaps)
    snapRef.current = next
    setActiveSnap(next)
    settle(next)
  }

  // A tap on the handle stops a moving sheet and starts no drag, so `handleDragEnd` does not run.
  // Heard on the window: a sheet that lags behind the pointer no longer has its handle under it.
  const startDrag = (e: React.PointerEvent) => {
    if (!isOpen.current) return
    dragControls.start(e)
    const listening = new AbortController()
    const release = (up: PointerEvent) => {
      // A second finger that lifts does not end the drag.
      if (up.pointerId !== e.pointerId) return
      listening.abort()
      requestAnimationFrame(() => settle(snapRef.current))
    }
    window.addEventListener('pointerup', release, { signal: listening.signal })
    window.addEventListener('pointercancel', release, { signal: listening.signal })
  }

  // Tab can reach something below the screen. The sheet then opens up to show it.
  const handleFocus = (e: React.FocusEvent<HTMLDivElement>) => {
    if (!hasSnaps || e.target === e.currentTarget || !e.target.matches(':focus-visible')) return
    const sheet = e.currentTarget.getBoundingClientRect()
    const shown = (sortedSnaps[currentSnap]! / maxSnap) * sheet.height
    if (e.target.getBoundingClientRect().bottom - sheet.top > shown) setActiveSnap(tallest)
  }

  // ── Desktop: centered Dialog ──
  const desktopClasses =
    'fixed left-[50%] top-[50%] z-modal flex max-h-[85dvh] w-full max-w-lg flex-col overflow-hidden rounded-overlay-lg bg-surface-overlay shadow-overlay'

  // ── Mobile: bottom sheet ──
  const mobileClasses = cn(
    'fixed inset-x-0 bottom-0 z-modal flex flex-col overflow-hidden rounded-t-overlay-lg border-t border-surface-border-strong bg-surface-overlay shadow-overlay',
    // Snap sheets are as tall as the largest snap; content sheets hug content up to 90dvh.
    hasSnaps ? undefined : 'max-h-[90dvh]',
  )

  const closeButton = dismissable ? (
    <DialogPrimitive.Close
      title="Close"
      className="absolute right-ds-05 top-ds-05 z-10 flex min-h-ds-xs min-w-ds-xs items-center justify-center rounded-control-inner text-surface-fg-subtle transition-colors duration-fast-01 ease-productive-standard hover:bg-surface-panel-hover hover:text-surface-fg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9 active:scale-90 disabled:pointer-events-none"
    >
      <Icon icon={IconX} size="lg" />
      <span className="sr-only">Close</span>
    </DialogPrimitive.Close>
  ) : null

  return (
    <AnimatePresence>
      {open && (
        <ResponsiveModalPortal forceMount>
          <ResponsiveModalOverlay asChild>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={tweens.fade}
            />
          </ResponsiveModalOverlay>
          <DialogPrimitive.Content
            ref={composedRef}
            forceMount
            asChild
            onPointerDownOutside={dismissable ? undefined : (e) => e.preventDefault()}
            {...props}
          >
            <motion.div
              className={cn(isMobile ? mobileClasses : desktopClasses, className)}
              style={
                hasSnaps
                  ? { height: `${maxSnap * 100}dvh` }
                  : undefined
              }
              initial={isMobile ? { y: '100%' } : { opacity: 0, scale: 0.96, x: '-50%', y: '-50%' }}
              // Every value in both, so that a phone turned with the modal open leaves none behind.
              animate={
                isMobile
                  ? { opacity: 1, scale: 1, x: 0, y: restY(currentSnap) }
                  : { opacity: 1, scale: 1, x: '-50%', y: '-50%' }
              }
              exit={isMobile ? { y: '100%' } : { opacity: 0, scale: 0.96, x: '-50%', y: '-50%' }}
              transition={isMobile ? springs.smooth : { ...springs.smooth, opacity: tweens.fade }}
              drag={canDrag ? 'y' : false}
              dragListener={false}
              dragControls={dragControls}
              dragConstraints={{ top: 0 }}
              dragElastic={0.15}
              onDragEnd={canDrag ? handleDragEnd : undefined}
              onFocus={handleFocus}
            >
              {/* Drag handle — the only surface that initiates a drag, so the
                  scroll body below never fights the gesture (useDragControls). */}
              {isMobile && (
                <div
                  className={cn('flex shrink-0 justify-center pb-ds-01 pt-ds-03', canDrag && 'cursor-grab touch-none select-none')}
                  onPointerDown={canDrag ? startDrag : undefined}
                  // Or the browser selects the title, and the next drag moves that text and not the sheet.
                  onMouseDown={canDrag ? (e) => e.preventDefault() : undefined}
                >
                  <div className="h-1 w-8 rounded-pill bg-surface-border" />
                </div>
              )}
              {closeButton}
              {children}
            </motion.div>
          </DialogPrimitive.Content>
        </ResponsiveModalPortal>
      )}
    </AnimatePresence>
  )
})
ResponsiveModalContent.displayName = 'ResponsiveModalContent'

// ── Background slot ────────────────────────────────────────────────────────────

/**
 * Full-bleed layer painted behind the modal content (`-z-10`), clipped to the
 * panel's rounded corners. Render whatever you want behind the content (a
 * gradient, an aurora, an image). It is non-interactive by default.
 */
const ResponsiveModalBackground = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      aria-hidden
      className={cn('pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]', className)}
      {...props}
    />
  ),
)
ResponsiveModalBackground.displayName = 'ResponsiveModalBackground'

// ── Layout parts ───────────────────────────────────────────────────────────────

/** Pinned header — sits above the scroll body and does not scroll with it. */
const ResponsiveModalHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex shrink-0 flex-col gap-ds-02b px-ds-06 pb-ds-04 pt-ds-05 text-center sm:text-left',
        className,
      )}
      {...props}
    />
  ),
)
ResponsiveModalHeader.displayName = 'ResponsiveModalHeader'

/** Internal scroll region — grows to fill, scrolls when content exceeds the height cap. */
const ResponsiveModalBody = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn('min-h-0 flex-1 overflow-y-auto px-ds-06 py-ds-02', className)}
      {...props}
    />
  ),
)
ResponsiveModalBody.displayName = 'ResponsiveModalBody'

/** Pinned footer action row. Stacks on mobile, right-aligned inline on desktop. */
const ResponsiveModalFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'flex shrink-0 flex-col-reverse gap-ds-03 px-ds-06 pb-ds-06 pt-ds-04 sm:flex-row sm:justify-end',
        className,
      )}
      {...props}
    />
  ),
)
ResponsiveModalFooter.displayName = 'ResponsiveModalFooter'

const ResponsiveModalTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn('text-heading-xs font-semibold text-surface-fg', className)}
    {...props}
  />
))
ResponsiveModalTitle.displayName = 'ResponsiveModalTitle'

const ResponsiveModalDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn('text-body-md text-surface-fg-muted', className)}
    {...props}
  />
))
ResponsiveModalDescription.displayName = 'ResponsiveModalDescription'

export {
  ResponsiveModal,
  ResponsiveModalBackground,
  ResponsiveModalBody,
  ResponsiveModalClose,
  ResponsiveModalContent,
  ResponsiveModalDescription,
  ResponsiveModalFooter,
  ResponsiveModalHeader,
  ResponsiveModalOverlay,
  ResponsiveModalPortal,
  ResponsiveModalTitle,
  ResponsiveModalTrigger,
}
