// @server-safe
import { type ClassValue,clsx } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'

const twMerge = extendTailwindMerge<'leading-ds'>({
  extend: {
    theme: {
      // Every `--spacing-*` token. One that is missing here is unknown to the
      // merge, so `w-ds-md` and a later `w-auto` both stay and stylesheet order
      // decides which one wins. `utils.test.ts` checks the list against the CSS.
      spacing: [
        'ds-01', 'ds-02', 'ds-02b', 'ds-03', 'ds-04', 'ds-05', 'ds-05b', 'ds-06', 'ds-06b', 'ds-07', 'ds-08', 'ds-09', 'ds-10', 'ds-11', 'ds-12', 'ds-13',
        'ds-xs', 'ds-xs-plus', 'ds-sm', 'ds-sm-plus', 'ds-md', 'ds-lg', 'ds-xl',
        'ico-sm', 'ico-md', 'ico-lg', 'ico-xl',
        'page-x', 'page-y', 'ds-page-x', 'section-gap', 'stack-gap', 'card-gap',
      ],
      // The same goes for every other token scale and custom utility below. An
      // unknown `shadow-*`, `text-*` or `border-*` is worse still: it is taken
      // for a colour and removes, or is removed by, a real one.
      radius: [
        'control', 'control-inner', 'surface', 'bubble', 'pill', 'overlay', 'overlay-sm', 'overlay-lg',
        'ds-none', 'ds-sm', 'ds-md', 'ds-lg', 'ds-xl', 'ds-2xl', 'ds-full',
      ],
      shadow: [
        'raised', 'raised-hover', 'raised-inner', 'floating', 'overlay', 'pressed', 'segment', 'inset', 'kbd',
        'edge-ring', 'edge-ring-subtle', 'ring', 'ring-sm', 'glow', 'brand', 'success', 'warning', 'error',
      ],
      tracking: ['ds-tighter', 'ds-tight', 'ds-normal', 'ds-wide', 'ds-wider', 'ds-widest'],
      ease: [
        'linear', 'bounce', 'productive-standard', 'productive-entrance', 'productive-exit',
        'expressive-standard', 'expressive-entrance', 'expressive-exit',
      ],
      animate: [
        'accordion-down', 'accordion-up', 'collapsible-down', 'collapsible-up', 'popover-in', 'popover-out',
        'caret-blink', 'progress-indeterminate', 'shake', 'skeleton-shimmer', 'timer-bar',
        'processing-ants-ambient', 'processing-ants-march', 'processing-ants-svg', 'processing-ants-urgent', 'processing-ants-working',
      ],
    },
    classGroups: {
      // All size ramps live in the font-size group so they're mutually exclusive
      // with EACH OTHER but NOT confused with text-COLOR utilities (text-error-11,
      // text-surface-fg, …). Without registering these, tw-merge classifies
      // `text-body-md` as a colour and silently strips a real colour on the same element.
      'font-size': [
        { 'text-ds': ['2xs', 'xs', 'sm', 'md', 'base', 'lg', 'xl', '2xl', '3xl', '4xl', '5xl', '6xl'] },
        { 'text-heading': ['2xl', 'xl', 'lg', 'md', 'sm', 'xs'] },
        { 'text-body': ['lg', 'md', 'sm', 'xs'] },
        { 'text-label': ['lg', 'md', 'sm', 'xs'] },
        { 'text-label-plain': ['lg', 'md', 'sm'] },
        'text-caption',
        'text-code',
        'text-overline',
      ],
      // Its own group, so that a text size does not remove it the way it removes a
      // plain `leading-*`: titles set `leading-ds-none` and take their size after.
      'leading-ds': [{ leading: ['ds-none', 'ds-tight', 'ds-snug', 'ds-normal', 'ds-relaxed', 'ds-loose'] }],
      z: [{ z: ['base', 'raised', 'dropdown', 'sticky', 'overlay', 'modal', 'popover', 'toast', 'tooltip'] }],
      duration: [{ duration: ['instant', 'fast-01', 'fast-02', 'moderate-01', 'moderate-01b', 'moderate-02', 'slow-01', 'slow-02'] }],
      opacity: [{ 'opacity-action': ['active', 'disabled', 'focus', 'hover', 'selected'] }],
      'border-w': [{ border: ['ds-sm', 'ds-md', 'ds-lg', 'focus'] }],
      'bg-image': ['bg-gradient-brand', 'bg-gradient-brand-dark'],
      'max-w': [{ 'max-w': ['layout', 'layout-body'] }],
    },
    conflictingClassGroups: {
      'leading-ds': ['leading'],
      leading: ['leading-ds'],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** True when a caller's `className` sets a height, so a component must not add its own minimum. */
export function setsHeight(className: string | undefined): boolean {
  return /(^|\s)(h|min-h|size)-/.test(className ?? '')
}
