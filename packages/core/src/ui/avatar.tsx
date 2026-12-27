'use client'

import * as AvatarPrimitive from "@primitives/react-avatar"
import { cva, type VariantProps } from "class-variance-authority"
import { motion } from "framer-motion"
import * as React from "react"

import { MotionPreference } from '../motion/motion-preference'
import { Dot, type DotColor, type DotSize } from "./dot"
import { springs } from "./lib/motion"
import { cn } from "./lib/utils"
import { Skeleton } from "./skeleton"

// ── Contexts so AvatarFallback can inherit shape & size from Avatar ──
type AvatarShape = 'circle' | 'square' | 'rounded'
type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
const AvatarShapeContext = React.createContext<AvatarShape>('circle')
const AvatarSizeContext = React.createContext<AvatarSize>('md')

export const avatarVariants = cva(
  'relative flex shrink-0 overflow-hidden',
  {
    variants: {
      size: {
        xs: 'h-ds-xs w-ds-xs',
        sm: 'h-ds-sm w-ds-sm',
        md: 'h-ds-md w-ds-md',
        lg: 'h-ds-lg w-ds-lg',
        xl: 'h-ds-xl w-ds-xl',
      },
      shape: {
        circle: 'rounded-pill',
        square: 'rounded-none',
        rounded: 'rounded-control',
      },
    },
    defaultVariants: { size: 'md', shape: 'circle' },
  }
)

export type AvatarStatus = 'online' | 'offline' | 'busy' | 'away'

export type AvatarRing = 'none' | 'lead' | 'admin' | 'client'

// Presence status → shared Dot intent colour.
const statusDotColor: Record<AvatarStatus, DotColor> = {
  online: 'success',
  offline: 'neutral',
  busy: 'error',
  away: 'warning',
}

const statusLabelMap: Record<AvatarStatus, string> = {
  online: 'Online',
  offline: 'Offline',
  busy: 'Busy',
  away: 'Away',
}

/** Avatar size → Dot size (the status dot scales with the avatar). */
const statusDotSize: Record<AvatarSize, DotSize> = {
  xs: 'xs',
  sm: 'sm',
  md: 'md',
  lg: 'lg',
  xl: 'lg',
}

// ── Role ring ───────────────────────────────────────────────────────────────

// Step 6, per the 2026-08-24 Figma refresh. Measurably fainter than step 7 —
// lead drops 2.865 -> 2.095:1 on white — and the ring is the SOLE carrier of
// role, with no label, icon or tooltip behind it. Shipped knowingly: all three
// role colours were already under 3:1, so this deepens an existing shortfall
// rather than creating one. deviation: AVATAR-ROLE-RING-STEP-6
const ringColorMap: Record<Exclude<AvatarRing, 'none'>, string> = {
  lead: 'ring-accent-6',
  admin: 'ring-warning-6',
  client: 'ring-info-6',
}

const ringShapeMap: Record<string, string> = {
  circle: 'rounded-pill',
  square: 'rounded-none',
  rounded: 'rounded-control',
}

// ── Fallback font sizes that scale with avatar size ─────────────────────────
const fallbackTextSizeMap: Record<AvatarSize, string> = {
  xs: 'text-body-xs',
  sm: 'text-body-xs',
  md: 'text-body-sm',
  lg: 'text-body-md',
  xl: 'text-heading-xs',
}

// ── Deterministic fallback colors ───────────────────────────────────────────

const FALLBACK_COLORS = [
  { bg: 'bg-accent-3', text: 'text-accent-11' },
  { bg: 'bg-success-3', text: 'text-success-11' },
  { bg: 'bg-warning-3', text: 'text-warning-11' },
  { bg: 'bg-error-3', text: 'text-error-11' },
  { bg: 'bg-info-3', text: 'text-info-11' },
  { bg: 'bg-category-teal-3', text: 'text-category-teal-11' },
  { bg: 'bg-category-indigo-3', text: 'text-category-indigo-11' },
  { bg: 'bg-category-cyan-3', text: 'text-category-cyan-11' },
] as const

/**
 * Simple string hash that produces a deterministic index into FALLBACK_COLORS.
 * Uses djb2 for a reasonable distribution with short strings.
 */
function getFallbackColor(seed: string): (typeof FALLBACK_COLORS)[number] {
  let hash = 5381
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) + hash + seed.charCodeAt(i)) | 0
  }
  const index = Math.abs(hash) % FALLBACK_COLORS.length
  return FALLBACK_COLORS[index]
}

/**
 * Props for Avatar — a user/entity image container with size, shape, and presence-status variants.
 *
 * **Sizes:** `xs` | `sm` | `md` (default) | `lg` | `xl` — the status dot scales with the avatar size.
 *
 * **Shapes:** `circle` (default, round) | `square` (sharp corners) | `rounded` (rounded corners, for bots/apps)
 *
 * **Status dot:** `status="online"` (green) | `"offline"` (muted) | `"busy"` (red) | `"away"` (amber).
 * The dot renders with `role="img"` and an accessible `aria-label` — it is not purely decorative.
 *
 * **Role ring:** `ring="lead"` (accent) | `"admin"` (warning) | `"client"` (info) — a colored ring
 * around the avatar indicating the user's role.
 *
 * **Badge:** `badge={5}` (number) | `badge="dot"` (notification dot) | `badge={<Icon />}` (custom).
 * Numbers > 99 display as "99+". Badge is hidden when `0` or `undefined`.
 *
 * **Loading:** `loading={true}` shows a pulse skeleton placeholder.
 *
 * **Children:** Use `<AvatarImage>` for the photo and `<AvatarFallback>` for initials when the image fails.
 *
 * @example
 * // User avatar with photo and fallback initials:
 * <Avatar size="md">
 *   <AvatarImage src={user.avatarUrl} alt={user.name} />
 *   <AvatarFallback>JD</AvatarFallback>
 * </Avatar>
 *
 * @example
 * // Online presence indicator in a team roster:
 * <Avatar size="lg" status="online">
 *   <AvatarImage src={user.photoUrl} alt={user.name} />
 *   <AvatarFallback>{user.initials}</AvatarFallback>
 * </Avatar>
 *
 * @example
 * // Square shape for a bot/integration logo:
 * <Avatar shape="square" size="xl">
 *   <AvatarImage src="/logos/github.png" alt="GitHub" />
 * </Avatar>
 * // These are just a few ways — feel free to combine props creatively!
 */
export interface AvatarProps
  extends Omit<React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>, 'children'>,
    VariantProps<typeof avatarVariants> {
  /** Optional status indicator displayed as a dot at the bottom-right corner */
  status?: AvatarStatus
  /** Role ring color indicator */
  ring?: AvatarRing
  /** Badge overlay: number, 'dot', or custom ReactNode */
  badge?: number | 'dot' | React.ReactNode
  /** Show loading skeleton instead of content */
  loading?: boolean
  children?: React.ReactNode
}

const Avatar = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Root>,
  AvatarProps
>(({ className, size, shape, status, ring, badge, loading, children, ...props }, ref) => {
  const resolvedShape = shape ?? 'circle'

  // Build ring classes for the outer wrapper
  const ringClasses = ring && ring !== 'none'
    ? cn('ring-2 ring-offset-2 ring-offset-surface-panel', ringColorMap[ring], ringShapeMap[resolvedShape])
    : undefined

  // Loading skeleton — early return
  if (loading) {
    return (
      <span ref={ref} className={cn('relative inline-flex shrink-0', ringClasses)}>
        <Skeleton
          className={cn(avatarVariants({ size, shape }))}
          data-slot="avatar-skeleton"
        />
      </span>
    )
  }

  // Determine whether to render badge
  const showBadge = badge !== undefined && badge !== 0

  return (
    <MotionPreference>
      <AvatarShapeContext.Provider value={resolvedShape}>
      <AvatarSizeContext.Provider value={size ?? 'md'}>
      <span className={cn('relative inline-flex shrink-0', ringClasses)}>
        <AvatarPrimitive.Root
          ref={ref}
          className={cn(avatarVariants({ size, shape }), className)}
          {...props}
        >
          {children}
        </AvatarPrimitive.Root>
        {status && (
          <span
            className="absolute bottom-0 right-0"
            role="img"
            aria-label={statusLabelMap[status]}
          >
            {/* Shared Dot primitive: colour + contrast ring; wrapper owns position + a11y. */}
            <Dot color={statusDotColor[status]} size={statusDotSize[size ?? 'md']} withBorder aria-hidden />
          </span>
        )}
        {showBadge && (
          badge === 'dot' ? (
            <span
              className="absolute -right-0.5 -top-0.5 h-ds-03 w-ds-03 rounded-pill bg-error-9 ring-2 ring-surface-panel"
              data-slot="avatar-badge-dot"
              aria-hidden="true"
            />
          ) : typeof badge === 'number' ? (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={springs.smooth}
              className="absolute -right-1 -top-1 flex min-w-ds-05 items-center justify-center rounded-pill bg-error-9 px-1 text-[10px] font-bold leading-[16px] text-error-fg ring-2 ring-surface-panel"
              data-slot="avatar-badge"
              role="status"
              aria-label={`${badge > 99 ? '99+' : badge} notifications`}
            >
              {badge > 99 ? '99+' : badge}
            </motion.span>
          ) : (
            <span className="absolute -right-1 -top-1" data-slot="avatar-badge-custom">
              {badge}
            </span>
          )
        )}
      </span>
      </AvatarSizeContext.Provider>
      </AvatarShapeContext.Provider>
    </MotionPreference>
  )
})
Avatar.displayName = AvatarPrimitive.Root.displayName

const AvatarImage = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Image>,
  React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>
>(({ className, ...props }, ref) => (
  <MotionPreference>
    <motion.span
      initial={{ scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={springs.smooth}
      className="absolute inset-0 h-full w-full"
    >
      <AvatarPrimitive.Image
        ref={ref}
        className={cn("aspect-square h-full w-full", className)}
        {...props}
      />
    </motion.span>
  </MotionPreference>
))
AvatarImage.displayName = AvatarPrimitive.Image.displayName

export interface AvatarFallbackProps
  extends React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback> {
  /**
   * Seed string for deterministic color selection.
   * Falls back to the text content of `children` if not provided.
   */
  colorSeed?: string
}

const AvatarFallback = React.forwardRef<
  React.ElementRef<typeof AvatarPrimitive.Fallback>,
  AvatarFallbackProps
>(({ className, colorSeed, children, ...props }, ref) => {
  // Derive seed: explicit colorSeed > children text content > empty string
  const childrenText = typeof children === 'string' ? children : ''
  const seed = colorSeed ?? childrenText
  const color = getFallbackColor(seed)

  // Inherit shape and size from parent Avatar via context
  const shape = React.useContext(AvatarShapeContext)
  const size = React.useContext(AvatarSizeContext)
  const shapeClass = shape === 'square' ? 'rounded-none' : shape === 'rounded' ? 'rounded-control' : 'rounded-pill'

  // Letter-spacing based on character count
  const tracking = childrenText.length === 1 ? 'tracking-wide' : 'tracking-normal'

  return (
    <AvatarPrimitive.Fallback
      ref={ref}
      data-slot="avatar-fallback"
      className={cn(
        'keep-text-weight flex h-full w-full items-center justify-center font-semibold',
        shapeClass,
        fallbackTextSizeMap[size],
        color.bg,
        color.text,
        tracking,
        className,
      )}
      {...props}
    >
      {children}
    </AvatarPrimitive.Fallback>
  )
})
AvatarFallback.displayName = AvatarPrimitive.Fallback.displayName

export { Avatar, AvatarFallback,AvatarImage }
