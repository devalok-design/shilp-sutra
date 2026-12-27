# TreeView / TreeItem

- Import: @devalok/shilp-sutra/ui/tree-view
- Server-safe: No
- Category: ui

A nested list for files, folders or other hierarchies, with expanding branches, selection and checkboxes.

## Props
### TreeView
    items: TreeNode[] (data-driven mode) — { id, label, icon?, selectedIcon?, disabled?, children? }
    defaultExpanded: string[]
    defaultSelected: string[]
    multiSelect: boolean
    checkboxes: boolean
    onSelect: (ids: string[]) => void
    selectedMark: "icon" | "block" | "dot" | "tick" (how the selected row is marked; default: the nearest `data-selected-mark` above it, else "icon". See [Choose how the current item is marked](../../recipes/customize-brand.md#choose-how-the-current-item-is-marked))
    selectedColor: "neutral" | "accent" (the colour of its words and icon; default: the nearest `data-selected-color` above it, else "neutral")
    onExpand: (ids: string[]) => void
    children: ReactNode (declarative mode)

### TreeItem
    itemId: string (REQUIRED)
    label: ReactNode
    secondaryLabel: ReactNode
    icon: ReactNode
    selectedIcon: ReactNode (shown in place of `icon` while the row is selected, such as the filled version)
    actions: ReactNode
    disabled: boolean
    depth: number
    children: ReactNode (nested TreeItems)

## Hook
    useTree({ defaultExpanded, defaultSelected, multiSelect, onSelect, onExpand })

## Example (data-driven)
```jsx
<TreeView
  items={[
    { id: '1', label: 'Folder', children: [
      { id: '1.1', label: 'File A' },
      { id: '1.2', label: 'File B' },
    ]},
  ]}
  defaultExpanded={['1']}
  onSelect={(ids) => console.log(ids)}
/>
```

## Example (declarative)
```jsx
<TreeView>
  <TreeItem itemId="1" label="Folder">
    <TreeItem itemId="1.1" label="File A" />
  </TreeItem>
</TreeView>
```

## Accessibility
- Uses the `tree` and `treeitem` roles, with the level and the open or closed state. Pass `aria-label` to name the tree.
- Up and Down arrows move between visible rows, and Home and End go to the first and last. Right opens a branch or moves into it. Left closes it or moves to the parent. Enter or Space selects.
- The tree is one Tab stop. Tab lands on the row used last, or at first on the selected row or the first one. The next Tab goes to that row's own `actions`, then out of the tree.
- With `multiSelect`, Enter, Space and the checkboxes add a row to the selection or remove it. Ctrl or Cmd and a click does the same. A plain click replaces the selection.
- A button or field inside a row keeps its own keys. Each checkbox is named after its row's label.

## Do and don't
- **Do** keep labels short and different from each other. Long ones are cut off.
- **Do** turn on `checkboxes` with `multiSelect`. People on a touch screen have no Ctrl key.
- **Don't** expect a parent's checkbox to select its children. It selects its own row only.
- **Don't** use it for links to pages, because rows select and are not links. Use Sidebar.

## Composability
- **Two rendering modes:**
  - **Data-driven:** Pass `items: TreeNode[]` with nested `children`. Good for server-fetched or programmatic trees.
  - **Declarative:** Use `<TreeItem>` children directly. Good for a hardcoded tree, readable JSX.
  - Don't mix — pick one per TreeView instance.
- **useTree hook** holds the expanded and selected state. TreeView calls it itself and does not accept one from outside, so use it for a tree you build yourself. To save TreeView's state, listen to `onExpand` and `onSelect`, and pass `defaultExpanded`/`defaultSelected` at the start.
- **TreeItem composability:** Each TreeItem has `icon`, `label`, `secondaryLabel`, and `actions` slots — rich rows without custom render props. `actions` are always visible.
- **multiSelect + checkboxes:** Set both to show a checkbox on each row and allow several selected items. A click on a checkbox, or Ctrl+click or Cmd+click on a row, adds to the selection or removes from it.
- **Keyboard navigation:** Built in: Arrow Up/Down to move, Right to expand/descend, Left to collapse/ascend, Home/End, Enter or Space to select. Typing a letter to jump to an item is not supported.

## Gotchas
- Supports both data-driven (items prop) and declarative (children) modes
- Don't mix data-driven and declarative in the same TreeView — pick one
- For a simple flat checkbox list, use RadioGroup/Checkbox + Stack — TreeView is overkill for non-hierarchical data

## Changes
### Unreleased
- **Changed** A selected row has heavier words and no fill.
- **Added** `selectedMark` on TreeView and `selectedIcon` on an item.
- **Added** `selectedColor`, to give its words and icon the accent colour of the theme.

### v0.4.2
- **Added** TreeItem now accepts `className` prop

### v0.3.0
- **Added** Per-component export: `./ui/tree-view`

### v0.1.0
- **Added** Initial release
