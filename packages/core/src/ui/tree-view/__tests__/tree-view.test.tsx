import { fireEvent,render, screen } from '@testing-library/react'
import { act,renderHook } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import * as React from 'react'
import { vi } from 'vitest'
import { axe } from 'vitest-axe'

import { TreeItem } from '../tree-item'
import { TreeView } from '../tree-view'
import { type TreeNode,useTree } from '../use-tree'

// ────────────────────────────────────────────────────────────────────────────
// useTree hook
// ────────────────────────────────────────────────────────────────────────────

describe('useTree hook', () => {
  it('initialises with empty expanded and selected sets', () => {
    const { result } = renderHook(() => useTree())
    expect(result.current.expanded.size).toBe(0)
    expect(result.current.selected.size).toBe(0)
  })

  it('initialises with defaultExpanded', () => {
    const { result } = renderHook(() =>
      useTree({ defaultExpanded: ['a', 'b'] }),
    )
    expect(result.current.isExpanded('a')).toBe(true)
    expect(result.current.isExpanded('b')).toBe(true)
    expect(result.current.isExpanded('c')).toBe(false)
  })

  it('initialises with defaultSelected', () => {
    const { result } = renderHook(() =>
      useTree({ defaultSelected: ['x'] }),
    )
    expect(result.current.isSelected('x')).toBe(true)
    expect(result.current.isSelected('y')).toBe(false)
  })

  it('toggle expands and collapses', () => {
    const { result } = renderHook(() => useTree())

    act(() => result.current.toggle('node1'))
    expect(result.current.isExpanded('node1')).toBe(true)

    act(() => result.current.toggle('node1'))
    expect(result.current.isExpanded('node1')).toBe(false)
  })

  it('toggle fires onExpand callback', () => {
    const onExpand = vi.fn()
    const { result } = renderHook(() => useTree({ onExpand }))

    act(() => result.current.toggle('a'))
    expect(onExpand).toHaveBeenCalledWith(['a'])

    act(() => result.current.toggle('a'))
    expect(onExpand).toHaveBeenCalledWith([])
  })

  it('select replaces selection in single-select mode', () => {
    const onSelect = vi.fn()
    const { result } = renderHook(() => useTree({ onSelect }))

    act(() => result.current.select('a'))
    expect(result.current.isSelected('a')).toBe(true)

    act(() => result.current.select('b'))
    expect(result.current.isSelected('a')).toBe(false)
    expect(result.current.isSelected('b')).toBe(true)
    expect(onSelect).toHaveBeenLastCalledWith(['b'])
  })

  it('select toggles in multi-select mode with ctrlKey', () => {
    const onSelect = vi.fn()
    const { result } = renderHook(() =>
      useTree({ multiSelect: true, onSelect }),
    )

    const ctrlEvent = { ctrlKey: true } as unknown as React.MouseEvent

    act(() => result.current.select('a', ctrlEvent))
    act(() => result.current.select('b', ctrlEvent))

    expect(result.current.isSelected('a')).toBe(true)
    expect(result.current.isSelected('b')).toBe(true)

    // Ctrl+click again deselects
    act(() => result.current.select('a', ctrlEvent))
    expect(result.current.isSelected('a')).toBe(false)
    expect(result.current.isSelected('b')).toBe(true)
  })

  it('expandAll sets all IDs, collapseAll clears', () => {
    const { result } = renderHook(() => useTree())

    act(() => result.current.expandAll(['a', 'b', 'c']))
    expect(result.current.isExpanded('a')).toBe(true)
    expect(result.current.isExpanded('b')).toBe(true)
    expect(result.current.isExpanded('c')).toBe(true)

    act(() => result.current.collapseAll())
    expect(result.current.isExpanded('a')).toBe(false)
    expect(result.current.isExpanded('b')).toBe(false)
  })
})

// ────────────────────────────────────────────────────────────────────────────
// TreeView — data-driven mode (items prop)
// ────────────────────────────────────────────────────────────────────────────

describe('TreeView data-driven mode', () => {
  const flatItems: TreeNode[] = [
    { id: 'f1', label: 'File A' },
    { id: 'f2', label: 'File B' },
    { id: 'f3', label: 'File C' },
  ]

  const nestedItems: TreeNode[] = [
    {
      id: 'dir1',
      label: 'Documents',
      children: [
        { id: 'doc1', label: 'Resume.pdf' },
        { id: 'doc2', label: 'Cover.pdf' },
      ],
    },
    {
      id: 'dir2',
      label: 'Photos',
      children: [{ id: 'pic1', label: 'Vacation.jpg' }],
    },
  ]

  it('renders flat items', () => {
    render(<TreeView items={flatItems} />)
    expect(screen.getByText('File A')).toBeInTheDocument()
    expect(screen.getByText('File B')).toBeInTheDocument()
    expect(screen.getByText('File C')).toBeInTheDocument()
  })

  it('renders nested items', () => {
    render(<TreeView items={nestedItems} />)
    expect(screen.getByText('Documents')).toBeInTheDocument()
    expect(screen.getByText('Resume.pdf')).toBeInTheDocument()
    expect(screen.getByText('Photos')).toBeInTheDocument()
  })

  it('has tree role on root', () => {
    const { container } = render(<TreeView items={flatItems} />)
    expect(container.querySelector('[role="tree"]')).toBeTruthy()
  })

  it('assigns treeitem role to each item', () => {
    const { container } = render(<TreeView items={flatItems} />)
    const items = container.querySelectorAll('[role="treeitem"]')
    expect(items).toHaveLength(3)
  })

  it('nested items are all rendered as treeitems', () => {
    const { container } = render(<TreeView items={nestedItems} />)
    const items = container.querySelectorAll('[role="treeitem"]')
    // dir1, doc1, doc2, dir2, pic1 = 5
    expect(items).toHaveLength(5)
  })

  it('parent nodes start collapsed (aria-expanded=false)', () => {
    const { container } = render(<TreeView items={nestedItems} />)
    const expandable = container.querySelectorAll('[aria-expanded="false"]')
    // dir1 and dir2 are expandable
    expect(expandable).toHaveLength(2)
  })

  it('defaultExpanded opens specified nodes', () => {
    const { container } = render(
      <TreeView items={nestedItems} defaultExpanded={['dir1']} />,
    )
    const dir1 = container.querySelector('[aria-expanded="true"]')
    expect(dir1).toBeTruthy()
  })

  it('has no axe violations', async () => {
    const { container } = render(
      <TreeView items={nestedItems} defaultExpanded={['dir1']} />,
    )
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})

// ────────────────────────────────────────────────────────────────────────────
// TreeView — declarative mode (children)
// ────────────────────────────────────────────────────────────────────────────

describe('TreeView declarative mode', () => {
  function renderTree(props: { defaultExpanded?: string[]; onSelect?: (ids: string[]) => void } = {}) {
    return render(
      <TreeView {...props}>
        <TreeItem itemId="root" label="Root">
          <TreeItem itemId="child1" label="Child 1" />
          <TreeItem itemId="child2" label="Child 2" />
        </TreeItem>
        <TreeItem itemId="leaf" label="Leaf" />
      </TreeView>,
    )
  }

  it('renders all declared items', () => {
    renderTree()
    expect(screen.getByText('Root')).toBeInTheDocument()
    expect(screen.getByText('Child 1')).toBeInTheDocument()
    expect(screen.getByText('Leaf')).toBeInTheDocument()
  })

  it('clicking an item selects it', () => {
    const onSelect = vi.fn()
    const { container } = renderTree({ onSelect })

    const leafRow = container.querySelector('[data-tree-item="leaf"]') as HTMLElement
    fireEvent.click(leafRow)

    expect(onSelect).toHaveBeenCalledWith(['leaf'])
  })

  it('selected item has aria-selected=true', () => {
    const { container } = renderTree()

    const leafRow = container.querySelector('[data-tree-item="leaf"]') as HTMLElement
    fireEvent.click(leafRow)

    const leafItem = leafRow.closest('[role="treeitem"]')!
    expect(leafItem.getAttribute('aria-selected')).toBe('true')
  })

  it('clicking expand chevron toggles children visibility', () => {
    const { container } = renderTree()

    const rootItem = container.querySelector('[role="treeitem"]')!
    expect(rootItem.getAttribute('aria-expanded')).toBe('false')

    // Click the chevron button
    const chevron = rootItem.querySelector('button')!
    fireEvent.click(chevron)
    expect(rootItem.getAttribute('aria-expanded')).toBe('true')

    // Click again to collapse
    fireEvent.click(chevron)
    expect(rootItem.getAttribute('aria-expanded')).toBe('false')
  })

  it('defaultExpanded opens nodes on initial render', () => {
    const { container } = renderTree({ defaultExpanded: ['root'] })
    const rootItem = container.querySelector('[role="treeitem"]')!
    expect(rootItem.getAttribute('aria-expanded')).toBe('true')
  })

  it('disabled item is not interactive', () => {
    const onSelect = vi.fn()
    const { container } = render(
      <TreeView onSelect={onSelect}>
        <TreeItem itemId="d1" label="Disabled" disabled />
      </TreeView>,
    )

    const row = container.querySelector('[data-tree-item="d1"]') as HTMLElement
    fireEvent.click(row)
    expect(onSelect).not.toHaveBeenCalled()

    const treeItem = container.querySelector('[role="treeitem"]')!
    expect(treeItem.getAttribute('aria-disabled')).toBe('true')
  })

  it('sets aria-multiselectable when multiSelect is true', () => {
    const { container } = render(
      <TreeView multiSelect>
        <TreeItem itemId="a" label="A" />
      </TreeView>,
    )
    const tree = container.querySelector('[role="tree"]')!
    expect(tree.getAttribute('aria-multiselectable')).toBe('true')
  })

  it('does not set aria-multiselectable by default', () => {
    const { container } = render(
      <TreeView>
        <TreeItem itemId="a" label="A" />
      </TreeView>,
    )
    const tree = container.querySelector('[role="tree"]')!
    expect(tree.hasAttribute('aria-multiselectable')).toBe(false)
  })
})

// ────────────────────────────────────────────────────────────────────────────
// TreeItem features
// ────────────────────────────────────────────────────────────────────────────

describe('TreeItem features', () => {
  it('renders icon when provided', () => {
    render(
      <TreeView>
        <TreeItem
          itemId="i1"
          label="With icon"
          icon={<span data-testid="custom-icon">IC</span>}
        />
      </TreeView>,
    )
    expect(screen.getByTestId('custom-icon')).toBeInTheDocument()
  })

  it('renders secondary label', () => {
    render(
      <TreeView>
        <TreeItem itemId="s1" label="Main" secondaryLabel="2 items" />
      </TreeView>,
    )
    expect(screen.getByText('2 items')).toBeInTheDocument()
  })

  it('renders actions slot', () => {
    render(
      <TreeView>
        <TreeItem
          itemId="a1"
          label="With actions"
          actions={<button>Delete</button>}
        />
      </TreeView>,
    )
    expect(screen.getByRole('button', { name: 'Delete' })).toBeInTheDocument()
  })

  it('leaf node does not have aria-expanded', () => {
    const { container } = render(
      <TreeView>
        <TreeItem itemId="leaf" label="Leaf" />
      </TreeView>,
    )
    const treeItem = container.querySelector('[role="treeitem"]')!
    expect(treeItem.hasAttribute('aria-expanded')).toBe(false)
  })

  it('sets correct aria-level on nested items', () => {
    const { container } = render(
      <TreeView defaultExpanded={['p']}>
        <TreeItem itemId="p" label="Parent">
          <TreeItem itemId="c" label="Child" />
        </TreeItem>
      </TreeView>,
    )
    const items = container.querySelectorAll('[role="treeitem"]')
    // Parent = level 1, Child = level 2
    expect(items[0].getAttribute('aria-level')).toBe('1')
    expect(items[1].getAttribute('aria-level')).toBe('2')
  })
})

// ────────────────────────────────────────────────────────────────────────────
// TreeView — keyboard navigation
// ────────────────────────────────────────────────────────────────────────────

describe('TreeView keyboard navigation', () => {
  it('keeps keyboard navigation with a callback ref and forwards the node', () => {
    const refFn = vi.fn()
    const { container } = render(
      <TreeView ref={refFn}>
        <TreeItem itemId="1" label="Documents" />
        <TreeItem itemId="2" label="Photos" />
      </TreeView>,
    )
    const tree = container.querySelector('[role="tree"]')!
    expect(refFn).toHaveBeenCalledWith(tree)
    const firstRow = container.querySelector('[data-tree-item="1"]') as HTMLElement
    firstRow.focus()
    fireEvent.keyDown(tree, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(container.querySelector('[data-tree-item="2"]'))
  })

  it('keeps keyboard navigation with an object ref and forwards the node', () => {
    const ref = React.createRef<HTMLUListElement>()
    const { container } = render(
      <TreeView ref={ref}>
        <TreeItem itemId="1" label="Documents" />
        <TreeItem itemId="2" label="Photos" />
      </TreeView>,
    )
    const tree = container.querySelector('[role="tree"]')!
    expect(ref.current).toBe(tree)
    ;(container.querySelector('[data-tree-item="1"]') as HTMLElement).focus()
    fireEvent.keyDown(tree, { key: 'End' })
    expect(document.activeElement).toBe(container.querySelector('[data-tree-item="2"]'))
  })

  it('ArrowDown moves focus to next visible item', () => {
    const { container } = render(
      <TreeView defaultExpanded={['1']}>
        <TreeItem itemId="1" label="Documents">
          <TreeItem itemId="1-1" label="Resume.pdf" />
        </TreeItem>
        <TreeItem itemId="2" label="Photos">
          <TreeItem itemId="2-1" label="Vacation.jpg" />
        </TreeItem>
      </TreeView>,
    )
    const tree = container.querySelector('[role="tree"]')!
    const firstRow = container.querySelector('[data-tree-item="1"]')!
    ;(firstRow as HTMLElement).focus()
    expect(document.activeElement).toBe(firstRow)
    fireEvent.keyDown(tree, { key: 'ArrowDown' })
    const secondRow = container.querySelector('[data-tree-item="1-1"]')
    expect(document.activeElement).toBe(secondRow)
  })

  it('ArrowUp moves focus to previous visible item', () => {
    const { container } = render(
      <TreeView defaultExpanded={['1']}>
        <TreeItem itemId="1" label="Documents">
          <TreeItem itemId="1-1" label="Resume.pdf" />
        </TreeItem>
      </TreeView>,
    )
    const tree = container.querySelector('[role="tree"]')!
    const secondRow = container.querySelector('[data-tree-item="1-1"]') as HTMLElement
    secondRow.focus()
    fireEvent.keyDown(tree, { key: 'ArrowUp' })
    const firstRow = container.querySelector('[data-tree-item="1"]')
    expect(document.activeElement).toBe(firstRow)
  })

  it('ArrowRight on collapsed item expands it', () => {
    const { container } = render(
      <TreeView>
        <TreeItem itemId="1" label="Documents">
          <TreeItem itemId="1-1" label="Resume.pdf" />
        </TreeItem>
      </TreeView>,
    )
    const firstRow = container.querySelector('[data-tree-item="1"]') as HTMLElement
    const treeItem = container.querySelector('[role="treeitem"]')!
    firstRow.focus()
    expect(treeItem.getAttribute('aria-expanded')).toBe('false')
    fireEvent.keyDown(firstRow, { key: 'ArrowRight' })
    expect(treeItem.getAttribute('aria-expanded')).toBe('true')
  })

  it('ArrowLeft on expanded item collapses it', () => {
    const { container } = render(
      <TreeView defaultExpanded={['1']}>
        <TreeItem itemId="1" label="Documents">
          <TreeItem itemId="1-1" label="Resume.pdf" />
        </TreeItem>
      </TreeView>,
    )
    const firstRow = container.querySelector('[data-tree-item="1"]') as HTMLElement
    const treeItem = container.querySelector('[role="treeitem"]')!
    firstRow.focus()
    expect(treeItem.getAttribute('aria-expanded')).toBe('true')
    fireEvent.keyDown(firstRow, { key: 'ArrowLeft' })
    expect(treeItem.getAttribute('aria-expanded')).toBe('false')
  })

  it('Enter selects an item', () => {
    const onSelect = vi.fn()
    const { container } = render(
      <TreeView onSelect={onSelect}>
        <TreeItem itemId="1" label="Documents" />
      </TreeView>,
    )
    const firstRow = container.querySelector('[data-tree-item="1"]') as HTMLElement
    firstRow.focus()
    fireEvent.keyDown(firstRow, { key: 'Enter' })
    expect(onSelect).toHaveBeenCalled()
  })
})

// ────────────────────────────────────────────────────────────────────────────
// Buttons in `actions`
// ────────────────────────────────────────────────────────────────────────────

describe('TreeView row actions from the keyboard', () => {
  function renderWithActions() {
    const onSelect = vi.fn()
    const onRename = vi.fn()
    const { container } = render(
      <TreeView onSelect={onSelect}>
        <TreeItem itemId="a" label="Alpha" actions={<button onClick={onRename}>Rename</button>} />
        <TreeItem itemId="b" label="Beta" actions={<button>Remove</button>} />
      </TreeView>,
    )
    return { container, onSelect, onRename }
  }

  it.each(['{Enter}', ' '])('pressing %j on a button presses the button and leaves the selection alone', async (key) => {
    const user = userEvent.setup()
    const { onSelect, onRename } = renderWithActions()
    screen.getByRole('button', { name: 'Rename' }).focus()
    await user.keyboard(key)
    expect(onRename).toHaveBeenCalledTimes(1)
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('leaves arrow keys, Home and End to the focused button', async () => {
    const user = userEvent.setup()
    renderWithActions()
    const remove = screen.getByRole('button', { name: 'Remove' })
    remove.focus()
    await user.keyboard('{ArrowDown}{ArrowUp}{Home}{End}')
    expect(document.activeElement).toBe(remove)
  })

  it('lets the reader type a space in a field inside the label', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(
      <TreeView onSelect={onSelect}>
        <TreeItem itemId="a" label={<input aria-label="Name" />} />
      </TreeView>,
    )
    const field = screen.getByRole('textbox', { name: 'Name' })
    field.focus()
    await user.keyboard('a b')
    expect(field).toHaveValue('a b')
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('Tab goes from the row to its own buttons, then out of the tree', async () => {
    const user = userEvent.setup()
    const { container } = renderWithActions()
    const after = document.createElement('button')
    container.append(after)
    await user.tab()
    expect(document.activeElement).toBe(rowOf(container, 'a'))
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Rename' }))
    await user.tab()
    expect(document.activeElement).toBe(after)

    await user.tab({ shift: true })
    await user.tab({ shift: true })
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(rowOf(container, 'b'))
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Remove' }))
  })

  it('gives a button back the tabindex the app set', () => {
    const { container } = render(
      <TreeView>
        <TreeItem itemId="a" label="Alpha" />
        <TreeItem
          itemId="b"
          label="Beta"
          actions={
            <>
              <button tabIndex={0}>One</button>
              <button>Two</button>
              <button tabIndex={-1}>Three</button>
            </>
          }
        />
      </TreeView>,
    )
    const tabIndexes = () => ['One', 'Two', 'Three'].map((name) => screen.getByRole('button', { name }).getAttribute('tabindex'))
    expect(tabIndexes()).toEqual(['-1', '-1', '-1'])
    act(() => rowOf(container, 'b').focus())
    expect(tabIndexes()).toEqual(['0', null, '-1'])
  })
})

// ────────────────────────────────────────────────────────────────────────────
// One Tab stop
// ────────────────────────────────────────────────────────────────────────────

function rowOf(container: HTMLElement, id: string) {
  return container.querySelector<HTMLElement>(`[data-tree-item="${id}"]`)!
}

function tabStops(container: HTMLElement) {
  return Array.from(container.querySelectorAll<HTMLElement>('[data-tree-item]'))
    .filter((row) => row.tabIndex === 0)
    .map((row) => row.dataset.treeItem)
}

describe('TreeView is one Tab stop', () => {
  const items: TreeNode[] = [
    {
      id: 'dir1',
      label: 'Documents',
      children: [
        { id: 'doc1', label: 'Resume.pdf' },
        { id: 'doc2', label: 'Cover.pdf' },
      ],
    },
    { id: 'dir2', label: 'Photos', children: [{ id: 'pic1', label: 'Vacation.jpg' }] },
  ]

  it('starts on the first row', () => {
    const { container } = render(<TreeView items={items} defaultExpanded={['dir1']} />)
    expect(tabStops(container)).toEqual(['dir1'])
  })

  it('starts on the selected row when it is visible', () => {
    const { container } = render(
      <TreeView items={items} defaultExpanded={['dir1']} defaultSelected={['doc2']} />,
    )
    expect(tabStops(container)).toEqual(['doc2'])
  })

  it('ignores a selected row in a closed branch', () => {
    const { container } = render(<TreeView items={items} defaultSelected={['doc2']} />)
    expect(tabStops(container)).toEqual(['dir1'])
  })

  it('skips a disabled first row', () => {
    const { container } = render(
      <TreeView>
        <TreeItem itemId="a" label="A" disabled />
        <TreeItem itemId="b" label="B" />
      </TreeView>,
    )
    expect(tabStops(container)).toEqual(['b'])
  })

  it('keeps a Tab stop on the enabled children of a disabled row', () => {
    const tree = (selected?: string[]) => (
      <TreeView defaultExpanded={['p']} defaultSelected={selected}>
        <TreeItem itemId="p" label="P" disabled>
          <TreeItem itemId="c1" label="C1" />
          <TreeItem itemId="c2" label="C2" />
        </TreeItem>
        <TreeItem itemId="z" label="Z" />
      </TreeView>
    )
    const stops = (root: HTMLElement) =>
      Array.from(root.querySelectorAll('[data-tree-item][tabindex="0"]')).map((el) => el.getAttribute('data-tree-item'))

    const first = render(tree())
    expect(stops(first.container)).toEqual(['c1'])
    first.unmount()
    expect(stops(render(tree(['c2'])).container)).toEqual(['c2'])
  })

  it('follows the arrow keys, and Tab comes back to the last row used', async () => {
    const user = userEvent.setup()
    const { container } = render(
      <>
        <TreeView items={items} defaultExpanded={['dir1']} />
        <button>After</button>
      </>,
    )
    await user.tab()
    await user.keyboard('{ArrowDown}')
    expect(tabStops(container)).toEqual(['doc1'])
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }))
    await user.tab({ shift: true })
    expect(document.activeElement).toBe(rowOf(container, 'doc1'))
  })

  it('takes rows in a closed branch, and their buttons, out of reach', () => {
    const { container } = render(
      <TreeView>
        <TreeItem itemId="p" label="Parent">
          <TreeItem itemId="c" label="Child" actions={<button>Remove</button>} />
        </TreeItem>
      </TreeView>,
    )
    const branch = rowOf(container, 'c').closest('[inert]')
    expect(branch).not.toBeNull()
    expect(rowOf(container, 'c').tabIndex).toBe(-1)
    expect(screen.getByText('Remove').tabIndex).toBe(-1)
    fireEvent.keyDown(rowOf(container, 'p'), { key: 'ArrowRight' })
    expect(rowOf(container, 'c').closest('[inert]')).toBeNull()
  })

  it('moves focus to the parent when the branch around it closes', () => {
    const { container } = render(<TreeView items={items} defaultExpanded={['dir1']} />)
    act(() => rowOf(container, 'doc2').focus())
    fireEvent.click(rowOf(container, 'dir1').querySelector('button')!)
    expect(document.activeElement).toBe(rowOf(container, 'dir1'))
    expect(tabStops(container)).toEqual(['dir1'])
  })

  it('arrow keys carry on from the row whose chevron was clicked', async () => {
    const user = userEvent.setup()
    const { container } = render(<TreeView items={items} />)
    await user.click(rowOf(container, 'dir2').querySelector('button')!)
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(rowOf(container, 'pic1'))
  })

  it('has a Tab stop when rows arrive without the tree rendering again', async () => {
    let load = () => {}
    function LateRows() {
      const [ready, setReady] = React.useState(false)
      load = () => setReady(true)
      return ready ? <TreeItem itemId="late" label="Late" /> : null
    }
    const { container } = render(
      <TreeView>
        <LateRows />
      </TreeView>,
    )
    act(() => load())
    await vi.waitFor(() => expect(tabStops(container)).toEqual(['late']))
  })

  it('has a Tab stop again after the last used row is removed', () => {
    const { container, rerender } = render(<TreeView items={items} />)
    act(() => rowOf(container, 'dir2').focus())
    rerender(<TreeView items={items.slice(0, 1)} />)
    expect(tabStops(container)).toEqual(['dir1'])
  })

  it('keeps working when the app passes onFocus and onKeyDown', async () => {
    const user = userEvent.setup()
    const onFocus = vi.fn()
    const onKeyDown = vi.fn()
    const { container } = render(
      <TreeView items={items} onFocus={onFocus} onKeyDown={onKeyDown} />,
    )
    await user.tab()
    await user.keyboard('{ArrowDown}')
    expect(document.activeElement).toBe(rowOf(container, 'dir2'))
    expect(tabStops(container)).toEqual(['dir2'])
    expect(onFocus).toHaveBeenCalledTimes(2)
    expect(onKeyDown).toHaveBeenCalledTimes(1)
  })
})

// ────────────────────────────────────────────────────────────────────────────
// multiSelect
// ────────────────────────────────────────────────────────────────────────────

describe('TreeView multiSelect', () => {
  const items: TreeNode[] = [
    { id: 'a', label: 'Alpha' },
    { id: 'b', label: 'Beta' },
  ]

  it.each(['{Enter}', ' '])('%j adds to the selection, and removes again', async (key) => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<TreeView items={items} multiSelect onSelect={onSelect} defaultSelected={['a']} />)
    await user.tab()
    await user.keyboard(`{ArrowDown}${key}`)
    expect(onSelect).toHaveBeenLastCalledWith(['a', 'b'])
    await user.keyboard(key)
    expect(onSelect).toHaveBeenLastCalledWith(['a'])
  })

  it('checkboxes add and remove', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<TreeView items={items} multiSelect checkboxes onSelect={onSelect} />)
    await user.click(screen.getByRole('checkbox', { name: 'Alpha' }))
    await user.click(screen.getByRole('checkbox', { name: 'Beta' }))
    expect(onSelect).toHaveBeenLastCalledWith(['a', 'b'])
    await user.click(screen.getByRole('checkbox', { name: 'Alpha' }))
    expect(onSelect).toHaveBeenLastCalledWith(['b'])
  })

  it.each(['ctrlKey', 'metaKey'])('click with %s adds, a plain click replaces', (modifier) => {
    const onSelect = vi.fn()
    render(<TreeView items={items} multiSelect onSelect={onSelect} />)
    fireEvent.click(screen.getByText('Alpha'))
    fireEvent.click(screen.getByText('Beta'), { [modifier]: true })
    expect(onSelect).toHaveBeenLastCalledWith(['a', 'b'])
    fireEvent.click(screen.getByText('Beta'))
    expect(onSelect).toHaveBeenLastCalledWith(['b'])
  })

  it('without multiSelect the keyboard still replaces the selection', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<TreeView items={items} onSelect={onSelect} defaultSelected={['a']} />)
    await user.tab()
    await user.keyboard('{ArrowDown} ')
    expect(onSelect).toHaveBeenLastCalledWith(['b'])
  })

  it('has no axe violations with checkboxes', async () => {
    const { container } = render(<TreeView items={items} multiSelect checkboxes />)
    expect(await axe(container)).toHaveNoViolations()
  })
})
