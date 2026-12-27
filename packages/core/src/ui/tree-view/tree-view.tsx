'use client'

import { composeEventHandlers } from '@primitives/_internal/primitive'
import { useLayoutEffect } from '@primitives/_internal/react-use-layout-effect'
import * as React from 'react'

import type { SelectedColor, SelectedMark } from '../lib/selected-mark'
import { cn } from '../lib/utils'
import { getKeyboardRow, getParentRow, getVisibleRows, syncTabStop } from './tab-stop'
import { TreeItem } from './tree-item'
import { type TreeNode,useTree } from './use-tree'

// ─── Context ────────────────────────────────────────────────────────
interface TreeContextValue {
  tree: ReturnType<typeof useTree>
  checkboxes: boolean
}

const TreeContext = React.createContext<TreeContextValue | null>(null)

export function useTreeContext() {
  const ctx = React.useContext(TreeContext)
  if (!ctx) {
    throw new Error('TreeItem must be used within a <TreeView>')
  }
  return ctx
}

// ─── Props ──────────────────────────────────────────────────────────
export interface TreeViewProps extends Omit<React.HTMLAttributes<HTMLUListElement>, 'onSelect'> {
  /** Data-driven mode: pass items array */
  items?: TreeNode[]
  /** Initially expanded node IDs */
  defaultExpanded?: string[]
  /** Initially selected node IDs */
  defaultSelected?: string[]
  /** Enable multi-select */
  multiSelect?: boolean
  /** Show checkboxes before each item */
  checkboxes?: boolean
  /** Called when selection changes */
  onSelect?: (ids: string[]) => void
  /** Called when expansion changes */
  onExpand?: (ids: string[]) => void
  /** How a chosen item is marked. Unset, it follows the nearest `data-selected-mark`. */
  selectedMark?: SelectedMark
  /** The colour of the current item's words and icon. Unset, it follows the nearest `data-selected-color`. */
  selectedColor?: SelectedColor
  className?: string
  /** Declarative mode: render TreeItem children directly */
  children?: React.ReactNode
}

// ─── Render nodes recursively (data-driven mode) ───────────────────
function renderNodes(nodes: TreeNode[], depth: number = 0): React.ReactNode {
  return nodes.map((node) => (
    <TreeItem
      key={node.id}
      itemId={node.id}
      label={node.label}
      icon={node.icon}
      selectedIcon={node.selectedIcon}
      disabled={node.disabled}
      depth={depth}
    >
      {node.children && node.children.length > 0
        ? renderNodes(node.children, depth + 1)
        : undefined}
    </TreeItem>
  ))
}

// ─── Component ──────────────────────────────────────────────────────
const TreeView = React.forwardRef<HTMLUListElement, TreeViewProps>(
  (
    {
      items,
      defaultExpanded,
      defaultSelected,
      multiSelect = false,
      checkboxes = false,
      onSelect,
      onExpand,
      selectedMark,
      selectedColor,
      className,
      children,
      onFocus,
      onKeyDown,
      ...props
    },
    ref,
  ) => {
    const tree = useTree({
      defaultExpanded,
      defaultSelected,
      multiSelect,
      onSelect,
      onExpand,
    })

    // Always read from our own ref: a consumer's callback ref has no
    // `.current`, so reading through it disabled keyboard navigation.
    const containerRef = React.useRef<HTMLUListElement | null>(null)
    const mergedRef = React.useCallback(
      (node: HTMLUListElement | null) => {
        containerRef.current = node
        if (typeof ref === 'function') ref(node)
        else if (ref) (ref as React.MutableRefObject<HTMLUListElement | null>).current = node
      },
      [ref],
    )

    // The Tab stop stays on the last row that had focus.
    const lastUsedIdRef = React.useRef<string | null>(null)
    const updateTabStop = React.useCallback(() => {
      if (containerRef.current) syncTabStop(containerRef.current, lastUsedIdRef.current)
    }, [])

    // Every render: expanding, selecting and new items can all move it.
    useLayoutEffect(updateTabStop)

    // Rows can also change without a render here, inside an app's own wrapper.
    React.useEffect(() => {
      if (!containerRef.current) return
      const observer = new MutationObserver(updateTabStop)
      observer.observe(containerRef.current, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['aria-disabled'],
      })
      return () => observer.disconnect()
    }, [updateTabStop])

    const handleFocus = (e: React.FocusEvent<HTMLUListElement>) => {
      const row = e.target.closest<HTMLElement>('[data-tree-item]')
      if (!row || !containerRef.current?.contains(row)) return
      lastUsedIdRef.current = row.getAttribute('data-tree-item')
      updateTabStop()
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
      const container = containerRef.current
      if (!container) return

      // A button or field the app put in a row keeps its own keys.
      const current = getKeyboardRow(document.activeElement)
      if (!current) return

      const visibleItems = getVisibleRows(container)
      const currentIndex = visibleItems.indexOf(current)

      switch (e.key) {
        case 'ArrowDown': {
          e.preventDefault()
          const next = visibleItems[currentIndex + 1]
          next?.focus()
          break
        }
        case 'ArrowUp': {
          e.preventDefault()
          const prev = visibleItems[currentIndex - 1]
          prev?.focus()
          break
        }
        case 'ArrowRight': {
          // Handled in TreeItem for expand; if already expanded, move to first child
          const itemId = current.getAttribute('data-tree-item')
          if (itemId && tree.isExpanded(itemId)) {
            e.preventDefault()
            const nextItem = visibleItems[currentIndex + 1]
            nextItem?.focus()
          }
          break
        }
        case 'ArrowLeft': {
          // Handled in TreeItem for collapse; if already collapsed or leaf, move to parent
          const itemId = current.getAttribute('data-tree-item')
          const parentRow = getParentRow(current)
          if (itemId && !tree.isExpanded(itemId) && parentRow) {
            e.preventDefault()
            parentRow.focus()
          }
          break
        }
        case 'Home': {
          e.preventDefault()
          visibleItems[0]?.focus()
          break
        }
        case 'End': {
          e.preventDefault()
          visibleItems[visibleItems.length - 1]?.focus()
          break
        }
      }
    }

    const ctxValue = React.useMemo<TreeContextValue>(
      () => ({ tree, checkboxes }),
      [tree, checkboxes],
    )

    const content = items ? renderNodes(items) : children

    return (
      <TreeContext.Provider value={ctxValue}>
        <ul
          data-selected-mark={selectedMark}
          data-selected-color={selectedColor}
          ref={mergedRef}
          role="tree"
          aria-multiselectable={multiSelect || undefined}
          onFocus={composeEventHandlers(onFocus, handleFocus)}
          onKeyDown={composeEventHandlers(onKeyDown, handleKeyDown)}
          className={cn('m-0 list-none p-0', className)}
          {...props}
        >
          {content}
        </ul>
      </TreeContext.Provider>
    )
  },
)
TreeView.displayName = 'TreeView'

export { TreeView }
