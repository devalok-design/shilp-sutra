'use client'

import * as PopoverPrimitive from '@primitives/react-popover'
import { IconCheck, IconChevronDown, IconSearch, IconX } from '@tabler/icons-react'
import { cva, type VariantProps } from 'class-variance-authority'
import { motion } from 'framer-motion'
import * as React from 'react'

import { MotionPreference } from '../motion/motion-preference'
import { useFormField } from './form'
import { Icon } from './icon'
import { IconProvider, type IconSize } from './icon-context'
import { type FieldState, resolveFieldState } from './lib/field-state'
import type { IconInput } from './lib/icon-input'
import { isComposing } from './lib/is-composing'
import { springs, tweens } from './lib/motion'
import { normalizeIcon } from './lib/normalize-icon'
import { cn } from './lib/utils'

/** Border tint per validation state, applied to the trigger. */
const stateBorderClasses: Record<Exclude<FieldState, 'default'>, string> = {
  // Step 8 clears the 3:1 non-text bar; warning stays at 7 per the design note.
  error: 'border-error-8',
  warning: 'border-warning-7',
  success: 'border-success-8',
}

export const comboboxTriggerVariants = cva(
  [
    'flex w-full items-center justify-between whitespace-nowrap rounded-control',
    'border border-surface-border-interactive bg-field hover:bg-field-hover',
    'transition-colors duration-fast-01 ease-productive-standard',
    'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent-9 focus-visible:ring-offset-2 focus-visible:border-accent-7',
    // Trigger is a div[role=combobox] (so chip remove-buttons in multi-select
    // aren't nested in a <button>), so disabled styling keys off data-disabled,
    // not the :disabled pseudo-class.
    'data-[disabled]:cursor-not-allowed data-[disabled]:opacity-action-disabled',
  ],
  {
    variants: {
      // 12px inline padding on every size (design 2026-08-24).
      size: {
        xs: 'h-ds-xs-plus text-body-sm px-ds-04',
        sm: 'h-ds-sm text-body-sm px-ds-04',
        md: 'h-ds-md text-body-md px-ds-04',
        lg: 'h-ds-lg text-body-md px-ds-04',
      },
    },
    defaultVariants: { size: 'md' },
  },
)

export type ComboboxSize = NonNullable<VariantProps<typeof comboboxTriggerVariants>['size']>

/** Colour treatment for a selected pill. See `ComboboxProps.pillTone`. */
export type ComboboxPillTone = 'neutral' | 'accent'

// accent-2 was the previous fixed value and is not offered: in LIGHT it is the
// same lightness as the trigger behind it (1.006:1), so the pill vanished
// entirely, and in dark it sits below the panel. Both options below clear their
// ground in both themes.
const PILL_TONES: Record<ComboboxPillTone, string> = {
  neutral: 'bg-surface-panel-active text-surface-fg',
  accent: 'bg-accent-4 text-accent-11',
}

/** Maps combobox size to Icon component size for chevron / check icons */
const iconSizeMap: Record<NonNullable<ComboboxSize>, IconSize> = {
  xs: 'xs',
  sm: 'sm',
  md: 'sm',
  lg: 'md',
}

/** Maps combobox size to pill text + padding classes */
const pillSizeMap: Record<NonNullable<ComboboxSize>, string> = {
  // Every pill carries at least 1px block padding (design 2026-08-24) — xs/sm
  // were flush at py-0, which let the chip text sit on the chip's own edge.
  //
  // `lg` keeps 2px, and that is a decision rather than an oversight. The one
  // chip specimen in the Figma file is lg, and it was hand-overridden to 1px —
  // so the spec says 1px and we are knowingly at 2px. Reviewed 2026-08-31
  // against a frozen four-size comparison and left as-is; a 1px difference on
  // the largest chip did not justify the churn.
  xs: 'px-ds-02 py-px text-body-xs',
  sm: 'px-ds-02 py-px text-body-xs',
  md: 'px-ds-03 py-px text-body-sm',
  lg: 'px-ds-03 py-[2px] text-body-sm',
}

/** Maps combobox size to overflow text classes */
const overflowTextMap: Record<NonNullable<ComboboxSize>, string> = {
  xs: 'text-body-xs',
  sm: 'text-body-xs',
  md: 'text-body-sm',
  lg: 'text-body-sm',
}

/**
 * Option shape for a Combobox dropdown item.
 * `value` must be unique across all options — it is the key used in selection state.
 */
export interface ComboboxOption {
  value: string
  label: string
  description?: string
  icon?: IconInput
  disabled?: boolean
}

/**
 * Props for Combobox — a searchable single or multi-select dropdown with built-in keyboard
 * navigation, pill overflow ("+ N more"), and an optional custom option renderer.
 *
 * **Single vs multi:** `multiple={false}` (default) — `value` is a `string` and `onValueChange`
 * receives a `string`. When `multiple={true}`, `value` is `string[]`, `onValueChange` receives
 * `string[]`, and selected items appear as dismissible pills in the trigger.
 *
 * The props form a **discriminated union** on `multiple` — TypeScript will narrow `value` and
 * `onValueChange` automatically, so no manual casts are needed.
 *
 * **Custom rendering:** Use `renderOption` to return custom JSX per option (e.g. avatars, badges).
 *
 * @example
 * // Single-select country picker:
 * <Combobox
 *   options={[{ value: 'in', label: 'India' }, { value: 'us', label: 'United States' }]}
 *   value={country}
 *   onValueChange={(v) => setCountry(v)}
 *   placeholder="Select country"
 * />
 *
 * @example
 * // Multi-select tag picker with pill display:
 * <Combobox
 *   multiple
 *   options={tagOptions}
 *   value={selectedTags}
 *   onValueChange={(v) => setSelectedTags(v)}
 *   placeholder="Select tags..."
 * />
 *
 * @example
 * // Custom option renderer (user avatars in assignee picker):
 * <Combobox
 *   options={users.map(u => ({ value: u.id, label: u.name }))}
 *   value={assigneeId}
 *   onValueChange={(v) => setAssigneeId(v)}
 *   renderOption={(option, selected) => (
 *     <span className="flex items-center gap-ds-03">
 *       <Avatar size="xs"><AvatarFallback>{option.label[0]}</AvatarFallback></Avatar>
 *       {option.label}
 *     </span>
 *   )}
 * />
 * // These are just a few ways — feel free to combine props creatively!
 */
interface ComboboxBaseProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Available options shown in the dropdown. */
  options: ComboboxOption[]
  /** Placeholder shown in the trigger when no value is selected. */
  placeholder?: string
  /** Placeholder for the search input inside the dropdown. */
  searchPlaceholder?: string
  /** Message shown when the search yields no results. */
  emptyMessage?: string
  disabled?: boolean
  triggerClassName?: string
  /** Max visible items in the dropdown before scroll (default 6). */
  maxVisible?: number
  /** Custom renderer for each option row. Receives the option and whether it's currently selected. */
  renderOption?: (option: ComboboxOption, selected: boolean) => React.ReactNode
  /** Accessible label for the trigger button. Falls back to `placeholder` if not provided. */
  accessibleLabel?: string
  /** Size of the trigger. Controls height, text size, padding, and pill sizing. */
  size?: ComboboxSize
  /** Validation/feedback state. `'error'` also sets `aria-invalid`. Inherited from `FormField` when omitted. */
  state?: FieldState
  /**
   * How a selected pill is coloured.
   *
   * - `neutral` (default) — grey. A pill here is a removable token, not a
   *   selection, so the brand colour stays reserved for things that ARE
   *   selected. 1.12:1 light / 1.16:1 dark against the trigger.
   * - `accent` — brand-tinted, for pickers where the tokens should feel like
   *   part of the brand. 1.30:1 light / 1.05:1 dark.
   *
   * @default 'neutral'
   */
  pillTone?: ComboboxPillTone
}

interface ComboboxSingleProps extends ComboboxBaseProps {
  multiple?: false
  value?: string
  onValueChange: (value: string) => void
}

interface ComboboxMultipleProps extends ComboboxBaseProps {
  multiple: true
  value?: string[]
  onValueChange: (value: string[]) => void
}

export type ComboboxProps = ComboboxSingleProps | ComboboxMultipleProps

/** Max pills shown in the trigger before "+N more" overflow */
const MAX_VISIBLE_PILLS = 2

/** Approximate height of a single option item in px */
const ITEM_HEIGHT_PX = 36

const Combobox = React.forwardRef<HTMLDivElement, ComboboxProps>(
  (
    {
      options,
      value,
      onValueChange,
      placeholder = 'Select...',
      searchPlaceholder = 'Search...',
      emptyMessage = 'No results found',
      multiple = false,
      disabled = false,
      className,
      triggerClassName,
      maxVisible = 6,
      renderOption,
      accessibleLabel,
      id: externalId,
      size: sizeProp = 'md',
      state: stateProp,
      pillTone = 'neutral',
      ...rest
    },
    ref,
  ) => {
    const size = sizeProp ?? 'md'
    const [open, setOpen] = React.useState(false)
    const [search, setSearch] = React.useState('')
    const [highlightedIndex, setHighlightedIndex] = React.useState(-1)
    const searchInputRef = React.useRef<HTMLInputElement>(null)
    const listRef = React.useRef<HTMLUListElement>(null)
    const optionIdPrefix = React.useId()
    const listboxId = React.useId()

    const selectedValues = React.useMemo<string[]>(() => {
      if (value === undefined || value === null) return []
      if (Array.isArray(value)) return value
      return [value]
    }, [value])

    const filteredOptions = React.useMemo(
      () =>
        search
          ? options.filter((o) =>
              o.label.toLowerCase().includes(search.toLowerCase()),
            )
          : options,
      [options, search],
    )

    const isSelected = React.useCallback(
      (optionValue: string) => selectedValues.includes(optionValue),
      [selectedValues],
    )

    const handleSelect = React.useCallback(
      (optionValue: string) => {
        if (multiple) {
          const newValue = selectedValues.includes(optionValue)
            ? selectedValues.filter((v) => v !== optionValue)
            : [...selectedValues, optionValue]
          ;(onValueChange as (value: string[]) => void)(newValue)
        } else {
          ;(onValueChange as (value: string) => void)(optionValue)
          setOpen(false)
        }
      },
      [multiple, selectedValues, onValueChange],
    )

    const handleRemovePill = React.useCallback(
      (e: React.SyntheticEvent, optionValue: string) => {
        e.stopPropagation()
        e.preventDefault()
        const newValue = selectedValues.filter((v) => v !== optionValue)
        ;(onValueChange as (value: string[]) => void)(newValue)
      },
      [selectedValues, onValueChange],
    )

    const handleOpenChange = React.useCallback(
      (nextOpen: boolean) => {
        if (disabled) return
        setOpen(nextOpen)
        if (!nextOpen) {
          setSearch('')
          setHighlightedIndex(-1)
        }
      },
      [disabled],
    )

    // Auto-focus search input when popover opens
    React.useEffect(() => {
      if (open) {
        // Use a small timeout to allow the popover to render
        const timer = setTimeout(() => {
          searchInputRef.current?.focus()
        }, 0)
        return () => clearTimeout(timer)
      }
    }, [open])

    const findNextEnabledIndex = React.useCallback(
      (currentIndex: number, direction: 1 | -1): number => {
        const len = filteredOptions.length
        if (len === 0) return -1

        let nextIndex = currentIndex + direction
        while (nextIndex >= 0 && nextIndex < len) {
          if (!filteredOptions[nextIndex].disabled) return nextIndex
          nextIndex += direction
        }
        return currentIndex
      },
      [filteredOptions],
    )

    const handleKeyDown = React.useCallback(
      (e: React.KeyboardEvent) => {
        if (isComposing(e)) return
        switch (e.key) {
          case 'ArrowDown': {
            e.preventDefault()
            const nextIdx = findNextEnabledIndex(highlightedIndex, 1)
            setHighlightedIndex(nextIdx)
            break
          }
          case 'ArrowUp': {
            e.preventDefault()
            const prevIdx = findNextEnabledIndex(highlightedIndex, -1)
            setHighlightedIndex(prevIdx)
            break
          }
          case 'Home': {
            e.preventDefault()
            const firstEnabled = filteredOptions.findIndex((o) => !o.disabled)
            setHighlightedIndex(firstEnabled)
            break
          }
          case 'End': {
            e.preventDefault()
            let lastEnabled = -1
            for (let i = filteredOptions.length - 1; i >= 0; i--) {
              if (!filteredOptions[i].disabled) {
                lastEnabled = i
                break
              }
            }
            setHighlightedIndex(lastEnabled)
            break
          }
          case 'Enter': {
            e.preventDefault()
            if (
              highlightedIndex >= 0 &&
              highlightedIndex < filteredOptions.length &&
              !filteredOptions[highlightedIndex].disabled
            ) {
              handleSelect(filteredOptions[highlightedIndex].value)
            } else if (search) {
              // Nothing highlighted, but the search has narrowed the list to a
              // single selectable option: Enter picks it.
              const enabled = filteredOptions.filter((o) => !o.disabled)
              if (enabled.length === 1) handleSelect(enabled[0].value)
            }
            break
          }
          case 'Escape': {
            e.preventDefault()
            setOpen(false)
            setSearch('')
            setHighlightedIndex(-1)
            break
          }
        }
      },
      [highlightedIndex, filteredOptions, findNextEnabledIndex, handleSelect, search],
    )

    // Scroll highlighted option into view
    React.useEffect(() => {
      if (highlightedIndex >= 0 && listRef.current) {
        const optionEl = listRef.current.children[highlightedIndex] as HTMLElement
        if (optionEl) {
          optionEl.scrollIntoView?.({ block: 'nearest' })
        }
      }
    }, [highlightedIndex])

    const getSelectedLabel = React.useCallback(() => {
      if (selectedValues.length === 0) return null
      const option = options.find((o) => o.value === selectedValues[0])
      return option?.label ?? null
    }, [selectedValues, options])

    const resolvedIconSize = iconSizeMap[size]
    const resolvedPillClasses = pillSizeMap[size]
    const resolvedOverflowText = overflowTextMap[size]

    const renderTriggerContent = () => {
      if (multiple && selectedValues.length > 0) {
        const visiblePills = selectedValues.slice(0, MAX_VISIBLE_PILLS)
        const remaining = selectedValues.length - MAX_VISIBLE_PILLS

        return (
          /* 2px between chips. Kept deliberately on 2026-08-31 — do NOT
             "restore" this to 4px on the strength of the Figma spec.

             The 2026-08-24 note reads "Nested Chip: added 1px top & bottom
             padding / Reduced the space in b/w to 2px", and the specimen shows
             the gap it actually changed was the one INSIDE the chip (label ↔
             dismiss, 4→2). The gap BETWEEN chips was left at 4px. So the spec
             arguably says 4px here and we are knowingly not following it.

             Reviewed against a frozen side-by-side (Figma page `Padding QA`,
             both candidate gaps at 2× with six chips of varied length) and 2px
             was chosen. It is also load-bearing at the margin: six chips total
             458px in a 470px row, so 2px fits on one line and 4px wraps. */
          <span className="flex flex-1 flex-wrap items-center gap-ds-01 overflow-hidden">
            {visiblePills.map((val) => {
              const option = options.find((o) => o.value === val)
              if (!option) return null
              return (
                <span
                  key={val}
                  className={cn('inline-flex items-center gap-ds-01 rounded-control-inner', PILL_TONES[pillTone], resolvedPillClasses)}
                >
                  {option.label}
                  <button
                    type="button"
                    className="inline-flex items-center justify-center rounded-pill outline-hidden hover:bg-surface-panel-hover transition-colors duration-fast-01 ease-productive-standard"
                    onClick={(e) => handleRemovePill(e, val)}
                    aria-label={`Remove ${option.label}`}
                    tabIndex={-1}
                  >
                    <Icon icon={IconX} size={resolvedIconSize} />
                  </button>
                </span>
              )
            })}
            {remaining > 0 && (
              <span className={cn('text-surface-fg-muted', resolvedOverflowText)}>
                +{remaining} more
              </span>
            )}
          </span>
        )
      }

      if (!multiple && selectedValues.length === 1) {
        const label = getSelectedLabel()
        if (label) {
          return <span className="min-w-0 flex-1 truncate text-left">{label}</span>
        }
      }

      return (
        <span className="min-w-0 flex-1 truncate text-left text-surface-fg-muted">
          {placeholder}
        </span>
      )
    }

    const fieldCtx = useFormField()
    const state = resolveFieldState(stateProp, fieldCtx.state)
    const isError = state === 'error'
    const ariaDescribedBy = fieldCtx.helperTextId
    const ariaRequired = fieldCtx.required

    return (
      <MotionPreference>
        <PopoverPrimitive.Root open={open} onOpenChange={handleOpenChange}>
          <div className={cn('relative', className)} {...rest}>
          <PopoverPrimitive.Trigger asChild disabled={disabled}>
            {/* role=combobox on a <div>, NOT a <button> — a native button can't
                legally contain the chip remove-<button>s rendered in multi-select
                (invalid HTML + a11y break). This is the W3C select-only combobox
                pattern. Radix Trigger wires click/toggle; we add the keyboard-open
                (Enter/Space/ArrowDown) a real button would have given for free. */}
            <div
              ref={ref}
              role="combobox"
              tabIndex={disabled ? -1 : 0}
              data-disabled={disabled || undefined}
              id={externalId}
              aria-expanded={open}
              aria-controls={listboxId}
              aria-haspopup="listbox"
              aria-disabled={disabled || undefined}
              // The trigger is a div[role=combobox] — non-labellable, so `<Label htmlFor>`
              // can't target it. Inside a FormField, adopt the label's id via
              // aria-labelledby; explicit accessibleLabel wins; placeholder is the
              // standalone fallback.
              aria-labelledby={accessibleLabel ? undefined : fieldCtx.labelId}
              aria-label={accessibleLabel ?? (fieldCtx.labelId ? undefined : placeholder)}
              aria-invalid={isError || undefined}
              aria-describedby={ariaDescribedBy}
              aria-required={ariaRequired || undefined}
              onKeyDown={(e) => {
                if (disabled) return
                if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
                  e.preventDefault()
                  handleOpenChange(true)
                }
              }}
              className={cn(
                comboboxTriggerVariants({ size }),
                'cursor-pointer',
                open && 'border-accent-7',
                state && stateBorderClasses[state],
                triggerClassName,
              )}
            >
              {renderTriggerContent()}
              <Icon icon={IconChevronDown} size={resolvedIconSize} className={cn("ml-ds-02 shrink-0 opacity-50 transition-transform duration-fast-01 ease-productive-standard", open && 'rotate-180')} />
            </div>
          </PopoverPrimitive.Trigger>

          <PopoverPrimitive.Portal>
            <PopoverPrimitive.Content
              asChild
              sideOffset={4}
              align="start"
              onOpenAutoFocus={(e) => {
                e.preventDefault()
                searchInputRef.current?.focus()
              }}
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ ...springs.snappy, opacity: tweens.fade }}
                className={cn(
                  'z-popover w-[var(--radix-popover-trigger-width)] overflow-hidden rounded-overlay bg-surface-overlay shadow-floating',
                )}
              >
                    {/* Search input */}
                    <div className="flex items-center gap-ds-02 border-b border-surface-border px-ds-04">
                      <Icon icon={IconSearch} size="sm" className="shrink-0 text-surface-fg-subtle" />
                      <input
                        ref={searchInputRef}
                        type="text"
                        className="flex-1 bg-transparent py-ds-03 text-body-md outline-hidden placeholder:text-surface-fg-muted"
                        placeholder={searchPlaceholder}
                        value={search}
                        onChange={(e) => {
                          setSearch(e.target.value)
                          setHighlightedIndex(-1)
                        }}
                        onKeyDown={handleKeyDown}
                        aria-autocomplete="list"
                        aria-controls={listboxId}
                        aria-activedescendant={
                          highlightedIndex >= 0
                            ? `${optionIdPrefix}-option-${highlightedIndex}`
                            : undefined
                        }
                        aria-label="Search options"
                      />
                    </div>

                    {/* Options list */}
                    {filteredOptions.length === 0 ? (
                      <div className="px-ds-04 py-ds-05 text-center text-body-md text-surface-fg-subtle">
                        {emptyMessage}
                      </div>
                    ) : (
                      <ul
                        ref={listRef}
                        id={listboxId}
                        role="listbox"
                        aria-multiselectable={multiple || undefined}
                        className="overflow-auto p-ds-02"
                        style={{ maxHeight: `${maxVisible * ITEM_HEIGHT_PX}px` }}
                      >
                        {filteredOptions.map((option, index) => {
                          const selected = isSelected(option.value)
                          return (
                            <li
                              key={option.value}
                              id={`${optionIdPrefix}-option-${index}`}
                              role="option"
                              aria-selected={selected}
                              aria-disabled={option.disabled || undefined}
                              className={cn(
                                'relative flex cursor-pointer select-none items-center gap-ds-03 rounded-control px-ds-04 py-ds-03 text-body-md outline-hidden',
                                'transition-colors duration-fast-01 ease-productive-standard',
                                highlightedIndex === index &&
                                  'bg-surface-panel-hover',
                                selected && 'selected-text selected-color',
                                option.disabled &&
                                  'pointer-events-none opacity-action-disabled',
                              )}
                              onClick={() => {
                                if (!option.disabled) {
                                  handleSelect(option.value)
                                }
                              }}
                              onKeyDown={(e) => {
                                if (!option.disabled && (e.key === 'Enter' || e.key === ' ')) {
                                  e.preventDefault()
                                  handleSelect(option.value)
                                }
                              }}
                              onMouseEnter={() => {
                                if (!option.disabled) {
                                  setHighlightedIndex(index)
                                }
                              }}
                            >
                              {option.icon && (
                                <span className="flex h-ico-sm w-ico-sm items-center justify-center shrink-0">
                                  <IconProvider size={resolvedIconSize}>
                                    {normalizeIcon(option.icon)}
                                  </IconProvider>
                                </span>
                              )}
                              <span className="flex flex-1 flex-col">
                                {renderOption ? (
                                  renderOption(option, selected)
                                ) : (
                                  <>
                                    <span>{option.label}</span>
                                    {option.description && (
                                      <span className="text-body-sm text-surface-fg-muted">
                                        {option.description}
                                      </span>
                                    )}
                                  </>
                                )}
                              </span>
                              {selected && (
                                <Icon icon={IconCheck} size="sm" className="shrink-0" />
                              )}
                            </li>
                          )
                        })}
                      </ul>
                    )}
                  </motion.div>
            </PopoverPrimitive.Content>
          </PopoverPrimitive.Portal>
          </div>
        </PopoverPrimitive.Root>
      </MotionPreference>
    )
  },
)
Combobox.displayName = 'Combobox'

export { Combobox }
