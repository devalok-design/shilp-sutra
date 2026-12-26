'use client'

import * as CollapsiblePrimitive from '@primitives/react-collapsible'
import { motion } from 'framer-motion'
import * as React from 'react'

import { tweens } from './lib/motion'
import { cn } from './lib/utils'

const Collapsible = CollapsiblePrimitive.Root

const CollapsibleTrigger = CollapsiblePrimitive.Trigger

const CollapsibleContent = React.forwardRef<
  React.ElementRef<typeof CollapsiblePrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof CollapsiblePrimitive.Content>
>(({ className, children, onAnimationStart, onAnimationEnd, ...props }, ref) => {
  // `overflow-hidden` is needed only while the height animates. Once the
  // content has settled open it was also cutting the focus ring of any control
  // sitting flush against the content's edge, so `data-settled` (set below,
  // straight on the node) lifts the clip until the next animation starts.
  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
      // Mounted already open (defaultOpen) plays no animation, so no
      // animationend arrives: settle once the first frame shows none running.
      if (node) {
        requestAnimationFrame(() => {
          // getAnimations is missing in jsdom and in Safari before 13.1: no
          // way to see a running animation there, so treat it as settled.
          const running = typeof node.getAnimations === 'function' ? node.getAnimations().length : 0
          if (node.isConnected && node.dataset.state === 'open' && running === 0) {
            node.dataset.settled = ''
          }
        })
      }
    },
    [ref],
  )
  return (
    <CollapsiblePrimitive.Content
      ref={setRef}
      className={cn(
        'overflow-hidden data-[state=open]:data-settled:overflow-visible data-[state=open]:animate-collapsible-down data-[state=closed]:animate-collapsible-up',
        className,
      )}
      onAnimationStart={(e) => {
        if (e.target === e.currentTarget) delete e.currentTarget.dataset.settled
        onAnimationStart?.(e)
      }}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget && e.currentTarget.dataset.state === 'open') e.currentTarget.dataset.settled = ''
        onAnimationEnd?.(e)
      }}
      {...props}
    >
      <motion.div
        initial={false}
        animate={{ opacity: 1 }}
        transition={tweens.fade}
      >
        {children}
      </motion.div>
    </CollapsiblePrimitive.Content>
  )
})
CollapsibleContent.displayName = CollapsiblePrimitive.Content.displayName

export type CollapsibleProps = React.ComponentPropsWithoutRef<typeof CollapsiblePrimitive.Root>

export { Collapsible, CollapsibleContent,CollapsibleTrigger }
