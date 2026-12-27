import * as React from 'react'

const REACT_LAZY_TYPE = Symbol.for('react.lazy')

// React's `use`, which may be called conditionally. Spelled so bundlers do not
// turn it into a named import, which React 18 lacks.
const readPromise = (React as unknown as Record<string, unknown>)[' use '.trim()] as
  | ((usable: unknown) => React.ReactNode)
  | undefined

/**
 * An element handed over by a Server Component can arrive wrapped as a lazy
 * node until its client chunk has loaded. Unwrap it, or it is not recognised as
 * an element.
 */
export function resolveSlotChild(node: React.ReactNode): React.ReactNode {
  const lazy = node as unknown as { $$typeof?: symbol; _payload?: { then?: unknown } } | null
  if (
    typeof lazy === 'object' &&
    lazy?.$$typeof === REACT_LAZY_TYPE &&
    typeof lazy._payload?.then === 'function' &&
    readPromise
  ) {
    return readPromise(lazy._payload)
  }
  return node
}

/**
 * Children for a component that adds its own parts (an arrow, a tick, a dot)
 * around what the caller passes.
 *
 * With `asChild` the slot underneath accepts exactly one element: the caller's.
 * So the parts go inside that element. Placed next to it, they make the slot
 * throw "React.Children.only".
 */
export function slotContent(
  asChild: boolean | undefined,
  children: React.ReactNode,
  render: (content: React.ReactNode) => React.ReactNode,
): React.ReactNode {
  if (!asChild) return render(children)
  const child = resolveSlotChild(children)
  if (!React.isValidElement<{ children?: React.ReactNode }>(child)) return child
  const own: unknown = child.props.children
  // A link that takes a function, such as React Router's NavLink, still gets one.
  const content =
    typeof own === 'function'
      ? (...args: unknown[]) => render((own as (...a: unknown[]) => React.ReactNode)(...args))
      : render(own as React.ReactNode)
  return React.cloneElement(child, undefined, content as React.ReactNode)
}
