'use client'

import { EmojiPicker as Frimousse } from 'frimousse'
import * as React from 'react'

import { isComposing } from '../ui/lib/is-composing'
import { cn } from '../ui/lib/utils'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../ui/popover'

// ============================================================
// Types
// ============================================================

export interface EmojiData {
  id: string
  native: string
  shortcodes?: string
}

/**
 * @deprecated Emoji art styles (apple/google/twitter/facebook) were removed in
 * the frimousse migration — the picker is native-only. Retained for source
 * compatibility; the `set` prop is now a no-op.
 */
export type EmojiSet = 'native' | 'apple' | 'google' | 'twitter' | 'facebook'

export interface EmojiPickerProps {
  onSelect: (emoji: EmojiData) => void
  /** @deprecated no-op — the picker renders native emoji only. */
  set?: EmojiSet
  /** @deprecated no-op — theme follows the surrounding `.dark` class via tokens. */
  theme?: 'auto' | 'light' | 'dark'
  /** @deprecated no-op — removed with the emoji-mart → frimousse migration. */
  previewPosition?: 'top' | 'bottom' | 'none'
  /** @deprecated no-op — removed with the emoji-mart → frimousse migration. */
  skinTonePosition?: 'search' | 'preview' | 'none'
  /**
   * Base URL the emoji dataset is fetched from (`${emojibaseUrl}/${locale}/data.json`).
   * Defaults to frimousse's jsdelivr CDN. Point it at a self-hosted copy of the
   * `emojibase-data` package to remove the runtime CDN dependency (CSP / offline /
   * air-gapped) — e.g. copy `node_modules/emojibase-data` into `public/emojibase`
   * and pass `emojibaseUrl="/emojibase"`.
   */
  emojibaseUrl?: string
  className?: string
}

export interface EmojiPickerPopoverProps extends EmojiPickerProps {
  children: React.ReactNode
  /** @default 'start' */
  align?: 'start' | 'center' | 'end'
}

// frimousse emits `{ emoji: nativeChar, label }`. Map to the DS EmojiData shape;
// `id` is a kebab of the label (emojibase has no emoji-mart-style short id).
function toEmojiData(e: { emoji: string; label: string }): EmojiData {
  const id = e.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
  return { id, native: e.emoji }
}

// frimousse's hidden sizer row passes no index; keep it absent there.
function toOneBased(index: number | string | undefined): number | undefined {
  return index === undefined ? undefined : Number(index) + 1
}

// ============================================================
// EmojiPicker (frimousse, native-only)
// ============================================================

function EmojiPicker({ onSelect, emojibaseUrl, className }: EmojiPickerProps) {
  return (
    <Frimousse.Root
      onEmojiSelect={(e) => onSelect(toEmojiData(e))}
      emojibaseUrl={emojibaseUrl}
      // tabIndex on the scroller also makes it take focus from the mouse, and
      // frimousse answers any scroller focus by jumping to the first emoji. Let
      // only keyboard focus do that, so clicking a category header stays put.
      onFocusCapture={(e) => {
        if (e.target.hasAttribute('frimousse-viewport') && !e.target.matches(':focus-visible')) {
          e.preventDefault()
        }
      }}
      className={cn(
        'isolate flex h-[435px] w-[352px] flex-col rounded-surface bg-surface-overlay text-surface-fg shadow-raised-hover',
        className,
      )}
    >
      <div className="p-ds-03">
        <Frimousse.Search
          placeholder="Search emoji…"
          // frimousse picks on Enter, and the panel around the picker closes on
          // Escape, both from outside this field. A typing helper's keys stop here.
          onKeyDown={(e) => {
            if (isComposing(e)) e.stopPropagation()
          }}
          className="w-full rounded-control bg-surface-panel-hover px-ds-03 py-ds-02b text-body-sm text-surface-fg placeholder:text-surface-fg-subtle focus-ring"
        />
      </div>
      {/* tabIndex + label: the scroller is a Tab stop, so a keyboard user can
          reach the emoji grid without the search field. Focus anywhere inside
          Root turns on frimousse's arrow-key / Enter navigation. role="group"
          (not "region") so several pickers on a page add no landmarks.
          The focus ring is an overlay on this wrapper: an outline or inset
          shadow on the scroller itself is painted under the sticky category
          header and emoji backgrounds. */}
      <div className="relative flex min-h-0 flex-1 flex-col after:pointer-events-none after:absolute after:inset-0 after:z-10 after:hidden after:shadow-[inset_0_0_0_var(--border-focus-width)_var(--color-accent-9)] has-[>[frimousse-viewport]:focus-visible]:after:block">
      <Frimousse.Viewport
        tabIndex={0}
        role="group"
        aria-label="Emoji"
        className="relative flex-1 overflow-y-auto focus-visible:outline-hidden"
      >
        <Frimousse.Loading className="absolute inset-0 flex items-center justify-center text-body-sm text-surface-fg-muted">
          Loading…
        </Frimousse.Loading>
        <Frimousse.Empty className="absolute inset-0 flex items-center justify-center text-body-sm text-surface-fg-muted">
          No emoji found.
        </Frimousse.Empty>
        <Frimousse.List
          className="select-none pb-ds-02"
          components={{
            CategoryHeader: ({ category, ...props }) => (
              <div
                className="bg-surface-overlay px-ds-03 pb-ds-01 pt-ds-03 text-caption font-medium text-surface-fg-muted"
                {...props}
              >
                {category.label}
              </div>
            ),
            // frimousse 0.3/0.4 emits 0-based aria-rowindex / aria-colindex; ARIA
            // requires 1-based, so shift both by one. frimousse's own keyboard
            // scroll looks a row up with `[aria-rowindex="<0-based>"]`, which now
            // finds the row ABOVE the active one; the scroll-margin-bottom of one
            // row + one category header makes it scroll far enough that the
            // active row (even the first row after a header) stays in view.
            Row: ({ children, ...props }) => (
              <div
                className="flex [scroll-margin-bottom:calc(var(--frimousse-row-height)+var(--frimousse-category-header-height))]"
                {...props}
                aria-rowindex={toOneBased(props['aria-rowindex'])}
              >
                {children}
              </div>
            ),
            // Width is the frimousse column width (viewport ÷ --frimousse-list-columns)
            // so a full row spans edge-to-edge — no fixed size, no right-hand gutter.
            Emoji: ({ emoji, ...props }) => (
              <button
                type="button"
                role="gridcell"
                className={cn(
                  'flex aspect-square w-[calc(100%/var(--frimousse-list-columns))] items-center justify-center rounded-control text-[1.375rem] leading-none',
                  'hover:bg-surface-panel-hover',
                  emoji.isActive && 'bg-surface-panel-hover',
                )}
                {...props}
                aria-colindex={toOneBased(props['aria-colindex'])}
              >
                {emoji.emoji}
              </button>
            ),
          }}
        />
      </Frimousse.Viewport>
      </div>
      <div className="flex items-center justify-between gap-ds-02 border-t border-surface-border-subtle p-ds-02">
        <Frimousse.ActiveEmoji>
          {({ emoji }) =>
            emoji ? (
              <span className="flex min-w-0 items-center gap-ds-02 text-body-sm text-surface-fg-muted">
                <span className="text-[1.375rem] leading-none">{emoji.emoji}</span>
                <span className="truncate">{emoji.label}</span>
              </span>
            ) : (
              <span className="text-body-sm text-surface-fg-subtle">Pick an emoji…</span>
            )
          }
        </Frimousse.ActiveEmoji>
        <Frimousse.SkinToneSelector
          aria-label="Change skin tone"
          className="flex size-8 shrink-0 items-center justify-center rounded-control text-[1.25rem] leading-none hover:bg-surface-panel-hover focus-ring"
        />
      </div>
    </Frimousse.Root>
  )
}

// ============================================================
// EmojiPickerPopover
// ============================================================

function EmojiPickerPopover({
  children,
  align = 'start',
  onSelect,
  emojibaseUrl,
  className,
}: EmojiPickerPopoverProps) {
  const [open, setOpen] = React.useState(false)

  const handleSelect = (emoji: EmojiData) => {
    onSelect(emoji)
    setOpen(false)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        align={align}
        className="w-auto border-none bg-transparent p-0 shadow-none"
        sideOffset={8}
      >
        <EmojiPicker onSelect={handleSelect} emojibaseUrl={emojibaseUrl} className={className} />
      </PopoverContent>
    </Popover>
  )
}

EmojiPicker.displayName = 'EmojiPicker'
EmojiPickerPopover.displayName = 'EmojiPickerPopover'

export { EmojiPicker, EmojiPickerPopover }
