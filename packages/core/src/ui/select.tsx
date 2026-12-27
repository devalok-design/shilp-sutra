'use client'

import * as SelectPrimitive from '@primitives/react-select'
import { IconCheck, IconChevronDown, IconChevronUp } from '@tabler/icons-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { motion } from 'framer-motion'
import * as React from 'react'

import { MotionPreference } from '../motion/motion-preference'
import { useFormField } from './form'
import { Icon } from './icon'
import { type FieldState, resolveFieldState } from './lib/field-state'
import { springs, tweens } from './lib/motion'
import { slotContent } from './lib/slot-content'
import { cn } from './lib/utils'

/**
 * Select root — manages open/close state and selected value.
 *
 * **Important:** `size` is NOT a prop on `Select`. Set it on `SelectTrigger` instead.
 * Passing `size` directly to `Select` produces no TypeScript error but has no effect.
 *
 * @example
 * // CORRECT — size goes on SelectTrigger:
 * <Select onValueChange={setValue}>
 *   <SelectTrigger size="lg">
 *     <SelectValue placeholder="Choose..." />
 *   </SelectTrigger>
 *   <SelectContent>
 *     <SelectItem value="a">Option A</SelectItem>
 *     <SelectItem value="b">Option B</SelectItem>
 *   </SelectContent>
 * </Select>
 *
 * // WRONG — size on Select root is silently ignored (no TypeScript error):
 * // <Select size="lg">...</Select>
 */
const Select = SelectPrimitive.Root

const SelectGroup = SelectPrimitive.Group

const SelectValue = SelectPrimitive.Value

export const selectTriggerVariants = cva(
  'flex w-full items-center justify-between whitespace-nowrap rounded-control placeholder:text-surface-fg-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-action-disabled [&>span]:line-clamp-1 [&>span]:min-w-0',
  {
    variants: {
      variant: {
        default:
          'border border-surface-border-interactive bg-field hover:bg-field-hover focus-visible:border-accent-7',
        outline:
          'border border-surface-border-interactive bg-transparent focus-visible:border-accent-7',
        ghost:
          'border border-transparent bg-transparent hover:bg-surface-panel-hover focus-visible:border-accent-7',
        // Property chips (status, priority, ...): an inline trigger that sizes to
        // its value, pill-shaped. Hover is a tonal shift only; press scales to
        // 0.97 and that turns off under reduced motion.
        // `chip`: plain, the value (e.g. a dot and a word) on no fill; grey on hover.
        chip:
          'w-fit max-w-full justify-start gap-ds-02 rounded-pill border border-transparent bg-transparent text-surface-fg enabled:hover:bg-surface-panel-hover enabled:active:scale-[0.97] transition-[background-color,scale] duration-fast-02 ease-productive-standard motion-reduce:transition-none motion-reduce:enabled:active:scale-100',
        // `chip-soft`: filled with the soft step of the palette set by
        // `data-palette` on the trigger or any ancestor (default accent).
        'chip-soft':
          'w-fit max-w-full justify-start gap-ds-02 rounded-pill border border-transparent bg-palette-soft text-palette-text enabled:hover:bg-palette-soft-hover enabled:active:bg-palette-soft-active enabled:active:scale-[0.97] transition-[background-color,scale] duration-fast-02 ease-productive-standard motion-reduce:transition-none motion-reduce:enabled:active:scale-100',
      },
      state: {
        default: '',
        // Step 8 clears the 3:1 non-text bar that step 7 missed. Warning stays
        // at 7 per the design note ("border color no changed").
        error: 'border-error-8 text-error-11 focus-visible:ring-error-9',
        success: 'border-success-8',
        warning: 'border-warning-7',
      },
      // 12px inline padding on every size (design 2026-08-24).
      size: {
        xs: 'h-ds-xs-plus text-body-sm px-ds-04',
        sm: 'h-ds-sm text-body-sm px-ds-04',
        md: 'h-ds-md text-body-md px-ds-04',
        lg: 'h-ds-lg text-body-md px-ds-04',
      },
    },
    compoundVariants: [
      // Chips are tighter than fields: 8px inline padding instead of 12px, a
      // closer focus ring, medium weight. The value is one line, so it is laid
      // out as a centred flex row: an icon or dot first in an option would
      // otherwise sit on the text baseline and lift the word by ~2px.
      {
        variant: ['chip', 'chip-soft'],
        className:
          'px-ds-03 font-medium focus-visible:ring-offset-1 [&>span]:flex [&>span]:items-center',
      },
    ],
    defaultVariants: { variant: 'default', state: 'default', size: 'md' },
  },
)

/**
 * Props for SelectTrigger. Use `size` here (not on the `Select` root).
 *
 * @example
 * <SelectTrigger size="lg" className="w-[200px]">
 *   <SelectValue placeholder="Select an option" />
 * </SelectTrigger>
 */
export interface SelectTriggerProps
  extends Omit<React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>, 'color'>,
    VariantProps<typeof selectTriggerVariants> {}

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  SelectTriggerProps
>(({ className, children, asChild, variant, state: stateProp, size, ...props }, ref) => {
  const fieldCtx = useFormField()
  // Explicit `state` prop wins over FormField context (shared precedence).
  const state = resolveFieldState((stateProp ?? undefined) as FieldState | undefined, fieldCtx.state)
  const ariaDescribedBy = props['aria-describedby'] ?? fieldCtx.helperTextId
  const ariaRequired = props['aria-required'] ?? fieldCtx.required

  return (
  <SelectPrimitive.Trigger
    ref={ref}
    className={cn(selectTriggerVariants({ variant, state: state ?? 'default', size }), className)}
    aria-invalid={state === 'error' || undefined}
    aria-describedby={ariaDescribedBy}
    aria-required={ariaRequired || undefined}
    {...props}
    // Explicit id wins; otherwise adopt FormField's inputId so <Label htmlFor> resolves.
    id={props.id ?? fieldCtx.inputId}
    asChild={asChild}
  >
    {slotContent(asChild, children, (content) => (
      <>
        {content}
        <SelectPrimitive.Icon asChild>
          <Icon
            icon={IconChevronDown}
            size={variant === 'chip' || variant === 'chip-soft' ? 'xs' : 'sm'}
            className={cn('shrink-0', variant === 'chip-soft' ? 'opacity-70' : 'opacity-50')}
          />
        </SelectPrimitive.Icon>
      </>
    ))}
  </SelectPrimitive.Trigger>
  )
})
SelectTrigger.displayName = SelectPrimitive.Trigger.displayName

const SelectScrollUpButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollUpButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollUpButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollUpButton
    ref={ref}
    className={cn(
      'flex cursor-default items-center justify-center py-ds-02',
      className,
    )}
    {...props}
  >
    <Icon icon={IconChevronUp} size="sm" />
  </SelectPrimitive.ScrollUpButton>
))
SelectScrollUpButton.displayName = SelectPrimitive.ScrollUpButton.displayName

const SelectScrollDownButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollDownButton>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollDownButton>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.ScrollDownButton
    ref={ref}
    className={cn(
      'flex cursor-default items-center justify-center py-ds-02',
      className,
    )}
    {...props}
  >
    <Icon icon={IconChevronDown} size="sm" />
  </SelectPrimitive.ScrollDownButton>
))
SelectScrollDownButton.displayName =
  SelectPrimitive.ScrollDownButton.displayName

const SelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>
>(({ className, children, position = 'popper', ...props }, ref) => (
  <MotionPreference>
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        ref={ref}
        position={position}
        asChild
        {...props}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ ...springs.snappy, opacity: tweens.fade }}
          className={cn(
            'relative z-popover max-h-96 min-w-[8rem] overflow-hidden rounded-overlay bg-surface-overlay text-surface-fg shadow-floating',
            position === 'popper' &&
              'max-w-[var(--radix-select-content-available-width)] data-[side=bottom]:translate-y-1 data-[side=left]:-translate-x-1 data-[side=right]:translate-x-1 data-[side=top]:-translate-y-1',
            className,
          )}
        >
          <SelectScrollUpButton />
          <SelectPrimitive.Viewport
            className={cn(
              'p-ds-02',
              position === 'popper' &&
                'h-[var(--radix-select-trigger-height)] w-full min-w-[var(--radix-select-trigger-width)]',
            )}
          >
            {children}
          </SelectPrimitive.Viewport>
          <SelectScrollDownButton />
        </motion.div>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  </MotionPreference>
))
SelectContent.displayName = SelectPrimitive.Content.displayName

const SelectLabel = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Label
    ref={ref}
    className={cn('px-ds-03 py-ds-02b text-body-md font-semibold', className)}
    {...props}
  />
))
SelectLabel.displayName = SelectPrimitive.Label.displayName

const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>
>(({ className, children, asChild, ...props }, ref) => (
  <SelectPrimitive.Item
    ref={ref}
    className={cn(
      // The break rule sits here: ItemText does not pass a className on.
      'relative flex w-full cursor-default select-none items-center rounded-control py-ds-02b pl-ds-03 pr-ds-07 text-body-md wrap-anywhere outline-hidden transition-colors duration-fast-01 ease-productive-standard hover:bg-surface-panel-hover focus:bg-surface-panel-hover focus:text-surface-fg data-[disabled]:pointer-events-none data-[disabled]:opacity-action-disabled',
      className,
    )}
    asChild={asChild}
    {...props}
  >
    {slotContent(asChild, children, (content) => (
      <>
        <span className="absolute right-ds-03 flex h-ico-sm w-ico-sm items-center justify-center">
          <SelectPrimitive.ItemIndicator>
            <Icon icon={IconCheck} size="sm" />
          </SelectPrimitive.ItemIndicator>
        </span>
        <SelectPrimitive.ItemText>{content}</SelectPrimitive.ItemText>
      </>
    ))}
  </SelectPrimitive.Item>
))
SelectItem.displayName = SelectPrimitive.Item.displayName

const SelectSeparator = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <SelectPrimitive.Separator
    ref={ref}
    className={cn('-mx-ds-01 my-ds-02 h-px bg-surface-border', className)}
    {...props}
  />
))
SelectSeparator.displayName = SelectPrimitive.Separator.displayName

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
