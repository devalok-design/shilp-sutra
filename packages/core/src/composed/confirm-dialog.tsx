'use client'

import { useComposedRefs } from '@primitives/_internal/react-compose-refs'
import * as React from 'react'

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../ui/alert-dialog'
import { Button } from '../ui/button'
import { cn } from '../ui/lib/utils'

export interface ConfirmDialogProps extends Omit<React.ComponentPropsWithoutRef<'div'>, 'color'> {
  /** Whether the dialog is open */
  open: boolean
  /** Called when the dialog open state changes */
  onOpenChange: (open: boolean) => void
  /** Dialog title */
  title: string
  /** Dialog description */
  description: string
  /** Confirm button text */
  confirmText?: string
  /** Cancel button text */
  cancelText?: string
  /** Color of the confirm button */
  color?: 'accent' | 'error'
  /** Whether the dialog is in a loading state */
  loading?: boolean
  /** Called when the user confirms. Dialog stays open — consumer controls closing via onOpenChange. */
  onConfirm: () => void | Promise<void>
}

const ConfirmDialog = React.forwardRef<HTMLDivElement, ConfirmDialogProps>(
  (
    {
      open,
      onOpenChange,
      title,
      description,
      confirmText = 'Confirm',
      cancelText = 'Cancel',
      color = 'accent',
      loading = false,
      onConfirm,
      className,
      ...props
    },
    ref,
  ) => {
    const contentRef = React.useRef<HTMLDivElement>(null)
    const composedRef = useComposedRefs(ref, contentRef)

    // Loading disables both buttons, so the pressed one loses focus and Tab would
    // walk through the page behind. The dialog itself holds focus instead.
    React.useEffect(() => {
      if (open && loading) contentRef.current?.focus({ preventScroll: true })
    }, [open, loading])

    return (
      <AlertDialog open={open} onOpenChange={onOpenChange}>
        <AlertDialogContent ref={composedRef} className={className} {...props}>
          <AlertDialogHeader>
            <AlertDialogTitle>{title}</AlertDialogTitle>
            <AlertDialogDescription>{description}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            {/* AlertDialogCancel closes through onOpenChange and takes the first focus. */}
            <AlertDialogCancel asChild>
              <Button variant="soft" disabled={loading}>
                {cancelText}
              </Button>
            </AlertDialogCancel>
            <Button
              variant="solid"
              color={color}
              loading={loading}
              onClick={() => onConfirm()}
            >
              {confirmText}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    )
  },
)
ConfirmDialog.displayName = 'ConfirmDialog'

export { ConfirmDialog }
