'use client'

import { IconChevronRight } from '@tabler/icons-react'
import * as React from 'react'

import { Checkbox } from '../checkbox'
import { Icon } from '../icon'
import { IconProvider } from '../icon-context'
import type { IconInput } from '../lib/icon-input'
import { normalizeIcon } from '../lib/normalize-icon'
import { cn } from '../lib/utils'
import { getKeyboardRow } from './tab-stop'
import { useTreeContext } from './tree-view'

export interface TreeItemProps {
  /** Unique identifier for this tree item */
  itemId: string
  /** Primary label content */
  label: React.ReactNode
  /** Optional icon rendered before the label. Accepts any `IconInput`. */
  icon?: IconInput
  /** Shown in place of `icon` while the item is chosen, such as a filled folder. */
  selectedIcon?: IconInput
  /** Secondary label rendered after the primary label */
  secondaryLabel?: React.ReactNode
  /** Action buttons rendered at the end of the row */
  actions?: React.ReactNode
  /** Whether this item is disabled */
  disabled?: boolean
  /** Nested tree items */
  children?: React.ReactNode
  /** Depth level (used internally) */
  depth?: number
  /** Additional CSS class names */
  className?: string
}

/** Keys and checkboxes toggle one row under `multiSelect`; without it, `select` ignores this. */
const ADD_TO_SELECTION = { ctrlKey: true }

const TreeItem = React.forwardRef<HTMLLIElement, TreeItemProps>(
  (
    {
      itemId,
      label,
      icon,
      selectedIcon,
      secondaryLabel,
      actions,
      disabled = false,
      children,
      depth = 0,
      className,
    },
    ref,
  ) => {
    const ctx = useTreeContext()
    const labelId = React.useId()
    const hasChildren = React.Children.count(children) > 0
    const isExpanded = ctx.tree.isExpanded(itemId)
    const isSelected = ctx.tree.isSelected(itemId)

    const handleRowClick = (e: React.MouseEvent<HTMLDivElement>) => {
      if (disabled) return
      ctx.tree.select(itemId, e)
    }

    const handleChevronClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation()
      if (disabled) return
      ctx.tree.toggle(itemId)
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      // A button or field the app put in the row keeps its own keys.
      if (disabled || getKeyboardRow(e.target as Element) !== e.currentTarget) return
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        ctx.tree.select(itemId, ADD_TO_SELECTION)
      }
      if (e.key === 'ArrowRight' && hasChildren && !isExpanded) {
        e.preventDefault()
        e.stopPropagation()
        ctx.tree.toggle(itemId)
      }
      if (e.key === 'ArrowLeft' && hasChildren && isExpanded) {
        e.preventDefault()
        e.stopPropagation()
        ctx.tree.toggle(itemId)
      }
    }

    // Compute indeterminate state for checkbox mode
    const checkboxState = React.useMemo(() => {
      if (!ctx.checkboxes || !hasChildren) {
        return { checked: isSelected, indeterminate: false }
      }
      // Collect all descendant IDs
      const descendants: string[] = []
      const collectIds = (nodes: React.ReactNode) => {
        React.Children.forEach(nodes, (child) => {
          if (React.isValidElement<TreeItemProps>(child) && child.props.itemId) {
            descendants.push(child.props.itemId)
            if (child.props.children) {
              collectIds(child.props.children)
            }
          }
        })
      }
      collectIds(children)
      const selectedCount = descendants.filter((id) =>
        ctx.tree.isSelected(id),
      ).length
      if (selectedCount === 0 && !isSelected) {
        return { checked: false, indeterminate: false }
      }
      if (selectedCount === descendants.length) {
        return { checked: true, indeterminate: false }
      }
      return { checked: false, indeterminate: true }
    }, [ctx.checkboxes, hasChildren, children, isSelected, ctx.tree])

    return (
      <li
        ref={ref}
        role="treeitem"
        aria-expanded={hasChildren ? isExpanded : undefined}
        aria-selected={isSelected}
        aria-level={depth + 1}
        aria-disabled={disabled || undefined}
        className="list-none"
      >
        {/* Row */}
        <div
          role="presentation"
          data-tree-item={itemId}
          // The tree is one Tab stop: `syncTabStop` puts one row at 0.
          tabIndex={-1}
          onClick={handleRowClick}
          onKeyDown={handleKeyDown}
          style={{ paddingLeft: `calc(${depth} * var(--spacing-ds-05b) + var(--spacing-ds-03))` }}
          className={cn(
            'flex items-center gap-ds-02 py-ds-02 px-ds-02 rounded-control cursor-pointer transition-colors duration-fast-01',
            'hover:bg-surface-panel-hover',
            // Inset: nested rows live inside the collapse wrapper's `overflow-hidden`,
            // which cut an outside ring on three sides.
            'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent-9',
            isSelected && [
              'selected-mark',
              // The checkbox is the tick already.
              ctx.checkboxes && '[--selected-end:var(--selected-end-boxed,none)]',
              // These push themselves to the end; the mark then follows them.
              (secondaryLabel || actions) && '[--selected-end-gap:var(--spacing-ds-02)]',
            ],
            disabled && 'opacity-action-disabled cursor-not-allowed pointer-events-none',
            className,
          )}
        >
          {/* Expand chevron */}
          {hasChildren ? (
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              data-tree-control=""
              onClick={handleChevronClick}
              className="flex shrink-0 items-center justify-center p-0 border-0 bg-transparent cursor-pointer"
            >
              <Icon
                icon={IconChevronRight}
                size="sm"
                className={cn(
                  'transition-transform duration-moderate-02',
                  isExpanded && 'rotate-90',
                )}
              />
            </button>
          ) : (
            <span className="inline-block w-4 shrink-0" aria-hidden="true" />
          )}

          {/* Checkbox (optional) */}
          {ctx.checkboxes && (
            <Checkbox
              checked={checkboxState.checked}
              indeterminate={checkboxState.indeterminate}
              disabled={disabled}
              tabIndex={-1}
              aria-labelledby={labelId}
              data-tree-control=""
              onClick={(e) => e.stopPropagation()}
              onCheckedChange={() => {
                if (!disabled) ctx.tree.select(itemId, ADD_TO_SELECTION)
              }}
              className="shrink-0"
            />
          )}

          {/* Icon */}
          {icon && (
            <span className={cn('flex shrink-0 items-center', !isSelected && 'text-surface-fg-subtle')}>
              <IconProvider size="sm">{normalizeIcon(isSelected && selectedIcon ? selectedIcon : icon)}</IconProvider>
            </span>
          )}

          {/* Label */}
          <span id={labelId} className={'min-w-0 truncate text-body-sm'}>{label}</span>

          {/* Secondary label */}
          {secondaryLabel && (
            <span className="ml-auto truncate text-caption font-normal text-surface-fg-muted [-webkit-text-stroke-width:0]">
              {secondaryLabel}
            </span>
          )}

          {/* Actions */}
          {actions && (
            <span
              className="ml-auto flex shrink-0 items-center gap-ds-01"
              onClick={(e) => e.stopPropagation()}
              role="presentation"
            >
              {actions}
            </span>
          )}
        </div>

        {/* Children (collapsible) */}
        {hasChildren && (
          <div
            role="group"
            className={cn(
              'grid transition-[grid-template-rows] duration-moderate-02 ease-productive-standard',
              isExpanded ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
            )}
          >
            <ul role="group" className="overflow-hidden m-0 p-0">
              {React.Children.map(children, (child) => {
                if (React.isValidElement<TreeItemProps>(child)) {
                  return React.cloneElement(child, {
                    depth: depth + 1,
                  })
                }
                return child
              })}
            </ul>
          </div>
        )}
      </li>
    )
  },
)
TreeItem.displayName = 'TreeItem'

export { TreeItem }
