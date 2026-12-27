'use client'

import { Slot } from '@primitives/react-slot'
import { IconCheck, IconX } from '@tabler/icons-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { AnimatePresence, motion } from 'framer-motion'
import * as React from 'react'

import { MotionPreference } from '../motion/motion-preference'
import { BadgeIndicator } from './badge-indicator'
import { Dot } from './dot'
import { Icon } from './icon'
import type { IconInput } from './lib/icon-input'
import { durations,springs } from './lib/motion'
import { normalizeIcon } from './lib/normalize-icon'
import { slotContent } from './lib/slot-content'
import { cn, setsHeight } from './lib/utils'

// ── Color map — single source of truth for all badge color × variant combos ──
const colorMap = {
  default: { bg: 'bg-surface-panel-hover', softBg: 'bg-surface-panel-hover', fg: 'text-surface-fg-muted', border: 'border-surface-border-strong', solid: 'bg-neutral-5', solidFg: 'text-surface-fg' },
  accent:  { bg: 'bg-accent-2', softBg: 'bg-accent-3',  fg: 'text-accent-11',  border: 'border-accent-4',  solid: 'bg-accent-9',  solidFg: 'text-accent-fg' },
  error:   { bg: 'bg-error-2', softBg: 'bg-error-3',   fg: 'text-error-11',   border: 'border-error-4',   solid: 'bg-error-9',   solidFg: 'text-error-fg' },
  success: { bg: 'bg-success-2', softBg: 'bg-success-3', fg: 'text-success-11', border: 'border-success-4', solid: 'bg-success-9', solidFg: 'text-success-fg' },
  warning: { bg: 'bg-warning-2', softBg: 'bg-warning-3', fg: 'text-warning-11', border: 'border-warning-4', solid: 'bg-warning-9', solidFg: 'text-warning-fg' },
  info:    { bg: 'bg-info-2', softBg: 'bg-info-3',    fg: 'text-info-11',    border: 'border-info-4',    solid: 'bg-info-9',    solidFg: 'text-info-fg' },
  neutral: { bg: 'bg-surface-panel-hover', softBg: 'bg-surface-panel-hover', fg: 'text-surface-fg-muted', border: 'border-surface-border-strong', solid: 'bg-neutral-5', solidFg: 'text-surface-fg' },
  teal:    { bg: 'bg-category-teal-2', softBg: 'bg-category-teal-3',    fg: 'text-category-teal-11',    border: 'border-category-teal-4',    solid: 'bg-category-teal-9',    solidFg: 'text-category-fg' },
  amber:   { bg: 'bg-category-amber-2', softBg: 'bg-category-amber-3',   fg: 'text-category-amber-11',   border: 'border-category-amber-4',   solid: 'bg-category-amber-9',   solidFg: 'text-category-fg' },
  slate:   { bg: 'bg-category-slate-2', softBg: 'bg-category-slate-3',   fg: 'text-category-slate-11',   border: 'border-category-slate-4',   solid: 'bg-category-slate-9',   solidFg: 'text-category-fg' },
  indigo:  { bg: 'bg-category-indigo-2', softBg: 'bg-category-indigo-3',  fg: 'text-category-indigo-11',  border: 'border-category-indigo-4',  solid: 'bg-category-indigo-9',  solidFg: 'text-category-fg' },
  cyan:    { bg: 'bg-category-cyan-2', softBg: 'bg-category-cyan-3',    fg: 'text-category-cyan-11',    border: 'border-category-cyan-4',    solid: 'bg-category-cyan-9',    solidFg: 'text-category-fg' },
  orange:  { bg: 'bg-category-orange-2', softBg: 'bg-category-orange-3',  fg: 'text-category-orange-11',  border: 'border-category-orange-4',  solid: 'bg-category-orange-9',  solidFg: 'text-category-fg' },
  emerald: { bg: 'bg-category-emerald-2', softBg: 'bg-category-emerald-3', fg: 'text-category-emerald-11', border: 'border-category-emerald-4', solid: 'bg-category-emerald-9', solidFg: 'text-category-fg' },
} as const

/**
 * A palette name. These fourteen ship with the design system; any palette
 * registered in CSS (`[data-palette='…']`) works too, which is why the type
 * stays open. `custom` is the older escape hatch — it drives colour through
 * inline styles from a `--badge-color` variable and is superseded by
 * registering a palette, but still works.
 */
type BadgeColor = keyof typeof colorMap | 'custom' | (string & {})

/**
 * Colour classes per variant. Four lines instead of a 14 × 6 map — the hue
 * arrives via `data-palette` on the element.
 *
 * `subtle` and `soft` map to two different roles on purpose. subtle moved to
 * step 2 and soft stayed at step 3 (design call, Yogin/Goutham 2026-08-24), and
 * the palette contract keeps them as separate roles precisely so that decision
 * survives rather than being averaged away.
 */
function getColorClasses(variant: 'subtle' | 'solid' | 'outline' | 'soft', color: BadgeColor): string {
  if (color === 'custom') return ''
  switch (variant) {
    case 'subtle':  return 'bg-palette-subtle text-palette-text border-palette-border'
    case 'solid':   return 'bg-palette-solid text-palette-fg border-transparent'
    case 'outline': return 'bg-transparent text-palette-text border-palette-border'
    case 'soft':    return 'bg-palette-soft text-palette-text border-transparent'
  }
}

const badgeVariants = cva(
  'keep-text-weight relative inline-flex h-fit items-center font-sans font-medium overflow-hidden isolate transition-[color,background-color,border-color,padding] duration-fast-02 ease-productive-standard select-none [&>span:not([data-grain])]:relative [&>span:not([data-grain])]:z-[2] [&>svg]:-my-ds-03',
  {
    variants: {
      variant: {
        subtle: 'border',
        solid: 'border border-transparent',
        outline: 'border',
        soft: 'border border-transparent',
      },
      size: {
        // `min-h-*` is for a badge without text.
        // One line is exactly 16, 20, 24 or 28px high: the padding fills what the
        // line and the border leave. A label that wraps makes the badge taller
        // instead of being cut, and the corners keep the radius of one line.
        // xs has no room for the normal line, so its line is 14px.
        xs: 'min-h-4 rounded-[0.5rem] px-ds-02b text-body-xs leading-[0.875rem] gap-ds-02',
        sm: 'min-h-5 py-[calc((1.25rem-1lh)/2-1px)] rounded-[0.625rem] px-ds-03 text-body-xs gap-ds-02',
        md: 'min-h-6 py-[calc((1.5rem-1lh)/2-1px)] rounded-[0.75rem] px-2.5 text-body-xs gap-ds-02b', /* px-2.5=10px — no exact DS token */
        lg: 'min-h-7 py-[calc((1.75rem-1lh)/2-1px)] rounded-[0.875rem] px-ds-04 text-body-sm gap-ds-02b',
      },
    },
    defaultVariants: {
      variant: 'subtle',
      size: 'md',
    },
  },
)

/** A circle does not grow. */
const oneLineHeight: Record<string, string> = { xs: 'h-4', sm: 'h-5', md: 'h-6', lg: 'h-7' }

/** Icon sizing per badge size */
const iconSizeMap: Record<string, string> = {
  xs: '[&>svg]:h-2.5 [&>svg]:w-2.5',
  sm: '[&>svg]:h-3 [&>svg]:w-3',
  md: '[&>svg]:h-3 [&>svg]:w-3',
  lg: '[&>svg]:h-3.5 [&>svg]:w-3.5',
}

/** Reduced left padding when leading content (icon/dot/selected) is present */
const paddingLeftWithIcon: Record<string, string> = {
  xs: 'pl-ds-02',
  sm: 'pl-ds-02b',
  md: 'pl-ds-03',
  lg: 'pl-2.5', /* 10px — no exact DS token */
}

/** Reduced right padding when trailing content (dismiss/endIcon) is present */
const paddingRightWithTrailing: Record<string, string> = {
  xs: 'pr-ds-01',
  sm: 'pr-ds-02',
  md: 'pr-ds-02',
  lg: 'pr-ds-02b',
}

/**
 * Badge — a compact inline label with a two-axis variant system.
 *
 * **Two axes:**
 * - `variant` controls **visual style**: `"subtle"` | `"solid"` | `"outline"` | `"soft"`
 * - `color` controls **semantic intent/category**: 16 built-in colors + `"custom"` (CSS variable)
 *
 * **Interactive:** Pass `onClick` to make it a button. Pass `selected` for toggle state.
 * **Dismissible:** Pass `onDismiss` to show a dismiss button.
 * **Custom colors:** Set `color="custom"` and CSS variable `--badge-color` on a parent or via `style`.
 * For light custom colors on solid variant, set `--badge-fg-color` to a dark value.
 *
 * @example
 * <Badge color="success">Active</Badge>
 *
 * @example
 * <Badge variant="solid" size="sm" dot>3 new</Badge>
 *
 * @example
 * <Badge color="custom" style={{ '--badge-color': '#8b5cf6' } as React.CSSProperties}>
 *   Custom
 * </Badge>
 */
interface BadgeProps
  extends Omit<React.HTMLAttributes<HTMLElement>, 'color'>,
    VariantProps<typeof badgeVariants> {
  /** Semantic intent or category color. Use `"custom"` with `--badge-color` CSS variable. */
  color?: BadgeColor
  asChild?: boolean
  startIcon?: IconInput
  endIcon?: IconInput
  dot?: boolean
  /** Pulse the status dot (opt-in; static by default). @default false */
  dotPulse?: boolean
  onDismiss?: () => void
  selected?: boolean
  disabled?: boolean
  maxWidth?: number
  /**
   * Truncate children with ellipsis when they overflow the badge width.
   * Use with a fixed width (e.g. `className="w-20"`) or `maxWidth` for
   * constrained pill badges. Always adds a title tooltip on the full text.
   */
  truncate?: boolean
  circle?: boolean
}

const Badge = React.forwardRef<HTMLElement, BadgeProps>(
  (
    {
      className,
      variant,
      color,
      size,
      asChild,
      startIcon,
      endIcon,
      dot,
      dotPulse,
      onDismiss,
      onClick,
      selected,
      disabled,
      maxWidth,
      truncate,
      circle,
      children,
      style,
      ...props
    },
    ref,
  ) => {
    const resolvedVariant = variant ?? 'subtle'
    const resolvedColor = color ?? 'default'
    const resolvedSize = size ?? 'md'

    // When both onClick + onDismiss, the pill is a plain <span> holding two
    // sibling buttons (label + dismiss). It used to be a div[role=button] that
    // contained the dismiss <button>: nested interactive controls, which
    // screen readers flatten and axe flags as `nested-interactive`.
    const split = !asChild && !!onClick && !!onDismiss
    const Comp = asChild
      ? Slot
      : split
        ? 'span'
        : onClick
          ? 'button'
          : 'span'

    // Custom color inline styles via CSS variable
    const customStyles =
      resolvedColor === 'custom'
        ? {
            ...(resolvedVariant === 'subtle' && {
              backgroundColor: 'color-mix(in oklch, var(--badge-color) 15%, transparent)',
              color: 'var(--badge-color)',
              borderColor: 'color-mix(in oklch, var(--badge-color) 40%, transparent)',
            }),
            ...(resolvedVariant === 'solid' && {
              backgroundColor: 'var(--badge-color)',
              color: 'var(--badge-fg-color, white)',
              borderColor: 'transparent',
            }),
            ...(resolvedVariant === 'outline' && {
              backgroundColor: 'transparent',
              color: 'var(--badge-color)',
              borderColor: 'color-mix(in oklch, var(--badge-color) 50%, transparent)',
            }),
            ...(resolvedVariant === 'soft' && {
              backgroundColor: 'color-mix(in oklch, var(--badge-color) 12%, transparent)',
              color: 'var(--badge-color)',
              borderColor: 'transparent',
            }),
          }
        : undefined

    // A selectable badge (onClick + selected) is a toggle: say whether it is on.
    const pressed = onClick && selected !== undefined ? !!selected : undefined

    const hasLeading = !!(dot || startIcon || (onClick && selected && !startIcon && !dot))
    const hasTrailing = !!(onDismiss || endIcon)

    const renderContent = (label: React.ReactNode) => (
      <>
          {/* Dot indicator — animated entrance, uses the shared <Dot> (current colour + pulse) */}
          <AnimatePresence>
            {dot && (
              <motion.span
                key="dot"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={springs.snappy}
                className="inline-flex shrink-0"
              >
                <Dot color="current" size="sm" pulse={dotPulse} />
              </motion.span>
            )}
          </AnimatePresence>

          {/* Selected check icon — always mounted for interactive badges */}
          {onClick && !startIcon && !dot && (
            <motion.span
              initial={false}
              animate={selected
                ? { opacity: 1, scale: 1, width: 'auto', marginRight: 0 }
                : { opacity: 0, scale: 0.5, width: 0, marginRight: -4 }
              }
              transition={{ type: 'tween', duration: durations.moderate01, ease: [0.2, 0, 0.38, 0.9] }}  /* ease-productive-standard */
              className="inline-flex shrink-0 overflow-hidden"
              aria-hidden={!selected}
            >
              <Icon icon={IconCheck} size="xs" />
            </motion.span>
          )}

          {/* Start icon */}
          {startIcon && (
            <span className={cn('shrink-0', iconSizeMap[resolvedSize])}>{normalizeIcon(startIcon)}</span>
          )}

          {/* Children — with optional truncation */}
          {truncate || maxWidth ? (
            <span
              className="truncate"
              title={typeof label === 'string' ? label : undefined}
            >
              {label}
            </span>
          ) : (
            label
          )}

          {/* End icon */}
          {endIcon && (
            <span className={cn('shrink-0', iconSizeMap[resolvedSize])}>{normalizeIcon(endIcon)}</span>
          )}
      </>
    )

    const renderDismiss = (label: React.ReactNode) => (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          // With `asChild` the badge can be a link, and removing it must not follow it.
          e.preventDefault()
          onDismiss?.()
        }}
        className={cn(
          // -my-px: the button is 1px taller than the line and must not grow the badge.
          '-my-px shrink-0 rounded-pill text-current/60 hover:text-current hover:bg-current/10 transition-colors focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-accent-9',
          resolvedSize === 'xs'
            ? 'p-0 -mr-0.5 min-w-ds-05 min-h-ds-05'
            : 'p-px',
        )}
        aria-label={
          `Remove ${typeof label === 'string' ? label : ''}`.trim() || 'Remove'
        }
      >
        <Icon icon={IconX} size="xs" />
      </button>
    )

    return (
      <MotionPreference>
        <Comp
          ref={ref as React.Ref<never>}
          // `custom` keeps driving colour through inline styles from
          // `--badge-color`; every other value is a palette name.
          data-palette={resolvedColor === 'custom' ? undefined : resolvedColor}
          className={cn(
            badgeVariants({ variant: resolvedVariant, size: resolvedSize }),
            getColorClasses(resolvedVariant, resolvedColor),
            hasLeading && paddingLeftWithIcon[resolvedSize],
            hasTrailing && paddingRightWithTrailing[resolvedSize],
            onClick &&
              'cursor-pointer hover:brightness-[0.97] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9 focus-visible:ring-offset-1 transition-[color,background-color,border-color,transform,filter] duration-moderate-01 ease-productive-exit hover:duration-fast-02 hover:ease-productive-entrance active:scale-[0.95] active:brightness-[0.92] active:duration-[0ms]',
            split && 'has-[>button:first-of-type:focus-visible]:ring-2 has-[>button:first-of-type:focus-visible]:ring-accent-9 has-[>button:first-of-type:focus-visible]:ring-offset-1',
            selected && 'ring-1 ring-current/20 transition-shadow duration-fast-02',
            disabled && 'opacity-action-disabled pointer-events-none saturate-[0.3]',
            circle && oneLineHeight[resolvedSize],
            setsHeight(className) && 'h-auto min-h-0',
            circle && 'justify-center rounded-pill p-0 aspect-square',
            className,
          )}
          style={{ ...style, ...customStyles, ...(maxWidth ? { maxWidth } : undefined) }}
          onClick={disabled || split ? undefined : (onClick as React.MouseEventHandler<HTMLElement>)}
          {...(Comp === 'button' && { type: 'button' as const, 'aria-pressed': pressed })}
          {...(Comp === 'button' && disabled ? { disabled: true } : {})}
          {...props}
        >
          {slotContent(asChild, children, (label) => (
            <>
              {split ? (
                <button
                  type="button"
                  aria-pressed={pressed}
                  disabled={disabled}
                  onClick={onClick as React.MouseEventHandler<HTMLButtonElement>}
                  className="inline-flex items-center gap-[inherit] bg-transparent p-0 text-inherit outline-hidden"
                >
                  {renderContent(label)}
                </button>
              ) : (
                renderContent(label)
              )}
              {onDismiss && renderDismiss(label)}
            </>
          ))}
        </Comp>
      </MotionPreference>
    )
  },
)
Badge.displayName = 'Badge'

// BadgeGroup lives in this file on purpose (`./badge-group` re-exports it). It
// renders Badge, and Badge attaches it as `Badge.Group`: as two modules they
// import each other, and the built chunk left `Badge.Group` undefined.
const GAP_CLASSES = {
  tight: 'gap-1',
  default: 'gap-1.5',
  loose: 'gap-2',
} as const

interface BadgeGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  max?: number
  gap?: keyof typeof GAP_CLASSES
  size?: BadgeProps['size']
  onOverflowClick?: () => void
  children: React.ReactNode
}

const BadgeGroup = React.forwardRef<HTMLDivElement, BadgeGroupProps>(function BadgeGroup(
  { max, gap = 'default', size, onOverflowClick, className, children, ...rest },
  ref,
) {
  const childArray = React.Children.toArray(children)
  const total = childArray.length
  const hasOverflow = max !== undefined && total > max
  const visible = hasOverflow ? childArray.slice(0, max) : childArray
  const overflowCount = hasOverflow ? total - max! : 0

  return (
    <div
      ref={ref}
      className={cn('flex flex-wrap items-center', GAP_CLASSES[gap], className)}
      {...rest}
    >
      {visible}
      {hasOverflow && (
        // With onClick, Badge renders a real, keyboard-reachable <button>; add a
        // label since "+N" alone isn't descriptive to a screen reader.
        <Badge
          variant="outline"
          color="neutral"
          size={size ?? 'sm'}
          onClick={onOverflowClick}
          aria-label={onOverflowClick ? `Show ${overflowCount} more` : undefined}
        >
          +{overflowCount}
        </Badge>
      )}
    </div>
  )
})

BadgeGroup.displayName = 'BadgeGroup'


const BadgeCompound = Object.assign(Badge, {
  Indicator: BadgeIndicator,
  Group: BadgeGroup,
})

export { BadgeCompound as Badge, type BadgeColor, BadgeGroup, type BadgeGroupProps, type BadgeProps, badgeVariants }
