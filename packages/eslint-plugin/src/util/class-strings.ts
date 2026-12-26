import type { TSESLint, TSESTree } from '@typescript-eslint/utils'
import { AST_NODE_TYPES } from '@typescript-eslint/utils'

/**
 * Class-string collector for the layout rules (no-raw-spacing,
 * no-raw-type-size, no-heading-weight).
 *
 * Unlike the migration rules, which only read a literal `className`, these
 * rules also look inside the class helpers real code uses:
 * `cn(...)`, `clsx(...)`, `classnames(...)`, `twMerge(...)`, `cva(...)`, `tw(...)`.
 * They read only static string parts (string literals, the fixed text of a
 * template literal, both branches of a conditional, the right side of `&&`,
 * array items, object keys and values). An interpolated value is never
 * guessed at. All three rules are warn-only, so a missed dynamic class costs
 * nothing, and a hit on a static class is always a real class.
 */
export const CLASS_HELPERS = new Set(['cn', 'clsx', 'classnames', 'classNames', 'twMerge', 'twJoin', 'cva', 'tw'])

export interface ClassString {
  /** The node holding the text: a string Literal or a TemplateElement. */
  node: TSESTree.Literal | TSESTree.TemplateElement
  value: string
  /** The JSX element whose `className` this string feeds, if any. */
  element: TSESTree.JSXOpeningElement | null
}

function isClassHelperCall(node: TSESTree.Node): node is TSESTree.CallExpression {
  if (node.type !== AST_NODE_TYPES.CallExpression) return false
  const callee = node.callee
  if (callee.type === AST_NODE_TYPES.Identifier) return CLASS_HELPERS.has(callee.name)
  return false
}

function isClassAttribute(node: TSESTree.Node): node is TSESTree.JSXAttribute {
  return (
    node.type === AST_NODE_TYPES.JSXAttribute &&
    node.name.type === AST_NODE_TYPES.JSXIdentifier &&
    (node.name.name === 'className' || node.name.name === 'class')
  )
}

/** Last segment of a JSX element name: `Badge`, `Foo.Badge` → `Badge`, `h2` → `h2`. */
export function elementName(el: TSESTree.JSXOpeningElement | null): string | null {
  if (!el) return null
  const n = el.name
  if (n.type === AST_NODE_TYPES.JSXIdentifier) return n.name
  if (n.type === AST_NODE_TYPES.JSXMemberExpression) return n.property.name
  return null
}

function walk(
  node: TSESTree.Node | null | undefined,
  element: TSESTree.JSXOpeningElement | null,
  stopAtHelpers: boolean,
  out: ClassString[],
): void {
  if (!node) return
  switch (node.type) {
    case AST_NODE_TYPES.Literal:
      if (typeof node.value === 'string') out.push({ node, value: node.value, element })
      return
    case AST_NODE_TYPES.TemplateLiteral:
      for (const q of node.quasis) out.push({ node: q, value: q.value.cooked ?? q.value.raw, element })
      for (const e of node.expressions) walk(e, element, stopAtHelpers, out)
      return
    case AST_NODE_TYPES.JSXExpressionContainer:
      if (node.expression.type !== AST_NODE_TYPES.JSXEmptyExpression) walk(node.expression, element, stopAtHelpers, out)
      return
    case AST_NODE_TYPES.ConditionalExpression:
      walk(node.consequent, element, stopAtHelpers, out)
      walk(node.alternate, element, stopAtHelpers, out)
      return
    case AST_NODE_TYPES.LogicalExpression:
      walk(node.left, element, stopAtHelpers, out)
      walk(node.right, element, stopAtHelpers, out)
      return
    case AST_NODE_TYPES.ArrayExpression:
      for (const e of node.elements) if (e && e.type !== AST_NODE_TYPES.SpreadElement) walk(e, element, stopAtHelpers, out)
      return
    case AST_NODE_TYPES.ObjectExpression:
      for (const p of node.properties) {
        if (p.type !== AST_NODE_TYPES.Property) continue
        if (p.key.type === AST_NODE_TYPES.Literal) walk(p.key, element, stopAtHelpers, out)
        walk(p.value, element, stopAtHelpers, out)
      }
      return
    case AST_NODE_TYPES.TSAsExpression:
    case AST_NODE_TYPES.TSSatisfiesExpression:
      walk(node.expression, element, stopAtHelpers, out)
      return
    case AST_NODE_TYPES.CallExpression:
      // Inside a className attribute, helper calls are left to the
      // CallExpression visitor so no string is reported twice.
      if (isClassHelperCall(node) && !stopAtHelpers) {
        for (const a of node.arguments) if (a.type !== AST_NODE_TYPES.SpreadElement) walk(a, element, stopAtHelpers, out)
      }
      return
    default:
      return
  }
}

/**
 * Build a rule listener that calls `onString` once for every static class
 * string in the file: `className`/`class` attribute values and the arguments
 * of class helpers (outermost helper call only, so nested `cn(cn(...))` is
 * visited once).
 */
export function classStringListener(
  onString: (s: ClassString) => void,
): TSESLint.RuleListener {
  return {
    JSXAttribute(node) {
      if (!isClassAttribute(node)) return
      const out: ClassString[] = []
      walk(node.value, node.parent as TSESTree.JSXOpeningElement, true, out)
      out.forEach(onString)
    },
    CallExpression(node) {
      if (!isClassHelperCall(node)) return
      let element: TSESTree.JSXOpeningElement | null = null
      for (let p: TSESTree.Node | undefined = node.parent; p; p = p.parent) {
        if (isClassHelperCall(p)) return // an outer helper call handles this one
        if (isClassAttribute(p)) {
          element = p.parent as TSESTree.JSXOpeningElement
          break
        }
      }
      const out: ClassString[] = []
      walk(node, element, false, out)
      out.forEach(onString)
    },
  }
}

/** Split a class string into tokens. */
export function classTokens(value: string): string[] {
  return value.split(/\s+/).filter(Boolean)
}

/**
 * Split a Tailwind class into its variant prefix (`md:hover:`), the important
 * marker and the bare utility. `md:!px-4` → { variants: 'md:', important: '!', utility: 'px-4' }.
 * Colons inside `[...]` belong to arbitrary variants or values and are skipped.
 */
export function splitVariants(token: string): { variants: string; important: string; utility: string } {
  let depth = 0
  let cut = -1
  for (let i = 0; i < token.length; i++) {
    const c = token[i]
    if (c === '[' || c === '(') depth++
    else if (c === ']' || c === ')') depth--
    else if (c === ':' && depth === 0) cut = i
  }
  const variants = token.slice(0, cut + 1)
  let utility = token.slice(cut + 1)
  let important = ''
  if (utility.startsWith('!')) {
    important = '!'
    utility = utility.slice(1)
  } else if (utility.endsWith('!')) {
    important = '!'
    utility = utility.slice(0, -1)
  }
  return { variants, important, utility }
}
