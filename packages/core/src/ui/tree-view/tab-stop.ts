/**
 * Keeps a tree down to one Tab stop (the WAI-ARIA tree view pattern).
 *
 * One visible row has tabindex 0 and arrow keys move it. Buttons and fields an
 * app puts inside a row can only be tabbed to while that row is the Tab stop,
 * so Tab goes row, its own buttons, then out of the tree.
 *
 * This works on the DOM because the rows and their buttons are the app's own
 * elements, in any wrapper component, and so that an arrow key does not render
 * the whole tree again. TreeItem always renders `tabIndex={-1}`, so React never
 * writes over the value set here.
 */

const ROW = '[data-tree-item]'
/** On TreeItem's own chevron and checkbox: a key pressed there belongs to the row. */
const OWN_CONTROL = 'data-tree-control'
/** Holds the tabindex an app's control had before it was taken out of the Tab order. */
const PARKED = 'data-tree-parked'
const TABBABLE =
  'a[href], button, input, select, textarea, summary, iframe, audio[controls], video[controls], [contenteditable], [tabindex]'

/** The row whose keys apply when `element` has focus, or null when an app's own control has it. */
export function getKeyboardRow(element: Element | null): HTMLElement | null {
  if (!element) return null
  if (element.matches(ROW)) return element as HTMLElement
  return element.hasAttribute(OWN_CONTROL) ? element.closest<HTMLElement>(ROW) : null
}

/** Rows that are not inside a closed branch, in order. */
export function getVisibleRows(tree: HTMLElement): HTMLElement[] {
  return Array.from(tree.querySelectorAll<HTMLElement>(ROW)).filter(
    (row) => !getParentItem(row)?.closest('[role="treeitem"][aria-expanded="false"]'),
  )
}

/** The row one level up, or null for a top-level row. */
export function getParentRow(row: Element): HTMLElement | null {
  return getParentItem(row)?.querySelector<HTMLElement>(ROW) ?? null
}

function getParentItem(row: Element): Element | null {
  return row.closest('[role="treeitem"]')?.parentElement?.closest('[role="treeitem"]') ?? null
}

/** Row to put the Tab stop on: the last one used, else the first selected one, else the first. */
function findTabStop(tree: HTMLElement, visible: HTMLElement[], lastUsedId: string | null) {
  let row: HTMLElement | null =
    lastUsedId === null
      ? null
      : (Array.from(tree.querySelectorAll<HTMLElement>(ROW)).find((el) => el.dataset.treeItem === lastUsedId) ?? null)
  // Its branch may have closed: go up to the row that is still on screen.
  while (row && !visible.includes(row)) row = getParentRow(row)
  if (row) return row

  // The row's own item only: the children of a disabled or selected row are neither.
  const own = (el: HTMLElement, state: string) => el.closest('[role="treeitem"]')?.getAttribute(state) === 'true'
  const enabled = visible.filter((el) => !own(el, 'aria-disabled'))
  return enabled.find((el) => own(el, 'aria-selected')) ?? enabled[0] ?? null
}

export function syncTabStop(tree: HTMLElement, lastUsedId: string | null) {
  const visible = getVisibleRows(tree)
  const tabStop = findTabStop(tree, visible, lastUsedId)

  // The branch that held focus closed: focus goes to the row that closed it.
  // Before `inert`, which makes the browser drop focus.
  const focusedRow = tree.contains(document.activeElement) ? document.activeElement?.closest<HTMLElement>(ROW) : null
  if (focusedRow && !visible.includes(focusedRow)) tabStop?.focus()

  // Closed branches are only clipped, so without `inert` their content can
  // still be reached. Set here because React 18 does not know the prop.
  tree.querySelectorAll('[role="treeitem"] > [role="group"]').forEach((branch) => {
    branch.toggleAttribute('inert', branch.parentElement?.getAttribute('aria-expanded') === 'false')
  })

  tree.querySelectorAll<HTMLElement>(TABBABLE).forEach((el) => {
    const row = el.closest<HTMLElement>(ROW)
    if (!row) return
    if (el === row) {
      const tabIndex = row === tabStop ? 0 : -1
      if (row.tabIndex !== tabIndex) row.tabIndex = tabIndex
    } else if (row === tabStop) {
      const original = el.getAttribute(PARKED)
      if (original === null) return
      el.removeAttribute(PARKED)
      if (original === '') el.removeAttribute('tabindex')
      else el.setAttribute('tabindex', original)
    } else if (el.tabIndex >= 0) {
      el.setAttribute(PARKED, el.getAttribute('tabindex') ?? '')
      el.setAttribute('tabindex', '-1')
    }
  })
}
