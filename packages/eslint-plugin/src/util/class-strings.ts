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
 * guessed at, and a class that touches a `${}` with no whitespace between them
 * is dropped on both sides of the boundary: in `gap-1${x ? '' : '.5'}` neither
 * `gap-1` nor `.5` is known to be a whole class. For `cva` the variant names,
 * option names, `defaultVariants` and `compoundVariants` conditions are names,
 * not classes, and are skipped. All three rules are warn-only, so a missed
 * class costs little, while a wrong report costs trust: when in doubt, skip.
 */
export const CLASS_HELPERS = new Set(['cn', 'clsx', 'classnames', 'classNames', 'twMerge', 'twJoin', 'cva', 'tw'])

export interface ClassString {
  /** The node holding the text: a string Literal or a TemplateElement. */
  node: TSESTree.Literal | TSESTree.TemplateElement
  /** Its text, without any class cut by a template interpolation. */
  value: string
  /** The JSX element whose `className` this string feeds, if any. */
  element: TSESTree.JSXOpeningElement | null
}

function isClassHelperCall(
  node: TSESTree.Node,
): node is TSESTree.CallExpression & { callee: TSESTree.Identifier } {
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

/** Which ends of a string run straight into other text, with no whitespace between. */
interface Cut {
  start: boolean
  end: boolean
}

const WHOLE: Cut = { start: false, end: false }

function quasiText(q: TSESTree.TemplateElement): string {
  return q.value.cooked ?? q.value.raw
}

/**
 * The cut ends of expression `i` of a template literal. An empty quasi puts
 * the expression against its neighbour interpolation, whose value is unknown,
 * so that counts as a cut; at the outer ends of the template it inherits `outer`.
 */
function expressionCut(tpl: TSESTree.TemplateLiteral, i: number, outer: Cut): Cut {
  const before = quasiText(tpl.quasis[i]!)
  const after = quasiText(tpl.quasis[i + 1]!)
  return {
    start: before === '' && i === 0 ? outer.start : !/\s$/.test(before),
    end: after === '' && i === tpl.expressions.length - 1 ? outer.end : !/^\s/.test(after),
  }
}

/** Drop the class at each cut end. A class set off by whitespace is whole and stays. */
function dropCutClasses(text: string, cut: Cut): string {
  let out = text
  if (cut.start) out = out.replace(/^\S+/, '')
  if (cut.end) out = out.replace(/\S+$/, '')
  return out
}

interface WalkContext {
  element: TSESTree.JSXOpeningElement | null
  stopAtHelpers: boolean
  out: ClassString[]
}

function walk(node: TSESTree.Node | null | undefined, ctx: WalkContext, cut: Cut): void {
  if (!node) return
  switch (node.type) {
    case AST_NODE_TYPES.Literal:
      if (typeof node.value === 'string') {
        ctx.out.push({ node, value: dropCutClasses(node.value, cut), element: ctx.element })
      }
      return
    case AST_NODE_TYPES.TemplateLiteral: {
      const last = node.quasis.length - 1
      node.quasis.forEach((q, i) => {
        const quasiCut = { start: i === 0 ? cut.start : true, end: i === last ? cut.end : true }
        ctx.out.push({ node: q, value: dropCutClasses(quasiText(q), quasiCut), element: ctx.element })
      })
      node.expressions.forEach((e, i) => walk(e, ctx, expressionCut(node, i, cut)))
      return
    }
    case AST_NODE_TYPES.JSXExpressionContainer:
      if (node.expression.type !== AST_NODE_TYPES.JSXEmptyExpression) walk(node.expression, ctx, cut)
      return
    case AST_NODE_TYPES.ConditionalExpression:
      walk(node.consequent, ctx, cut)
      walk(node.alternate, ctx, cut)
      return
    case AST_NODE_TYPES.LogicalExpression:
      walk(node.left, ctx, cut)
      walk(node.right, ctx, cut)
      return
    case AST_NODE_TYPES.ArrayExpression:
      for (const e of node.elements) if (e && e.type !== AST_NODE_TYPES.SpreadElement) walk(e, ctx, cut)
      return
    case AST_NODE_TYPES.ObjectExpression:
      for (const p of node.properties) {
        if (p.type !== AST_NODE_TYPES.Property) continue
        if (p.key.type === AST_NODE_TYPES.Literal) walk(p.key, ctx, cut)
        walk(p.value, ctx, cut)
      }
      return
    case AST_NODE_TYPES.TSAsExpression:
    case AST_NODE_TYPES.TSSatisfiesExpression:
      walk(node.expression, ctx, cut)
      return
    case AST_NODE_TYPES.CallExpression:
      // Inside a className attribute, helper calls are left to the
      // CallExpression visitor so no string is reported twice.
      if (isClassHelperCall(node) && !ctx.stopAtHelpers) walkHelperCall(node, ctx, cut)
      return
    default:
      return
  }
}

function walkHelperCall(
  node: TSESTree.CallExpression & { callee: TSESTree.Identifier },
  ctx: WalkContext,
  cut: Cut,
): void {
  const isCva = node.callee.name === 'cva'
  node.arguments.forEach((a, i) => {
    if (a.type === AST_NODE_TYPES.SpreadElement) return
    // cva(base, config), or the one-argument form cva({ base, variants, ... })
    const config = isCva ? objectLiteral(a) : null
    if (config && (i > 0 || properties(config).some(([name]) => CVA_CONFIG_KEYS.has(name)))) {
      walkCvaConfig(config, ctx, cut)
    } else {
      // Any argument can come first or last once falsy ones are dropped.
      walk(a, ctx, cut)
    }
  })
}

const CVA_CONFIG_KEYS = new Set(['base', 'variants', 'compoundVariants', 'defaultVariants'])

/** The object literal behind `as const` / `satisfies X`, or null. */
function objectLiteral(node: TSESTree.Node | null): TSESTree.ObjectExpression | null {
  if (node?.type === AST_NODE_TYPES.TSAsExpression || node?.type === AST_NODE_TYPES.TSSatisfiesExpression) {
    return objectLiteral(node.expression)
  }
  return node?.type === AST_NODE_TYPES.ObjectExpression ? node : null
}

/** `[name, value]` for each plain property; the name of a computed key is ''. */
function properties(obj: TSESTree.ObjectExpression): [string, TSESTree.Node][] {
  return obj.properties.flatMap((p): [string, TSESTree.Node][] => {
    if (p.type !== AST_NODE_TYPES.Property) return []
    if (p.key.type === AST_NODE_TYPES.Literal) return [[String(p.key.value), p.value]]
    return [[p.key.type === AST_NODE_TYPES.Identifier && !p.computed ? p.key.name : '', p.value]]
  })
}

/** Read only the class values of a cva config: base, option values, compound `class`/`className`. */
function walkCvaConfig(config: TSESTree.ObjectExpression, ctx: WalkContext, cut: Cut): void {
  for (const [name, value] of properties(config)) {
    if (name === 'base') walk(value, ctx, cut)
    if (name === 'variants') {
      const groups = objectLiteral(value)
      for (const [, group] of groups ? properties(groups) : []) {
        const options = objectLiteral(group)
        for (const [, classes] of options ? properties(options) : []) walk(classes, ctx, cut)
      }
    }
    if (name === 'compoundVariants' && value.type === AST_NODE_TYPES.ArrayExpression) {
      for (const item of value.elements) {
        const compound = objectLiteral(item)
        for (const [key, classes] of compound ? properties(compound) : []) {
          if (key === 'class' || key === 'className') walk(classes, ctx, cut)
        }
      }
    }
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
      walk(node.value, { element: node.parent as TSESTree.JSXOpeningElement, stopAtHelpers: true, out }, WHOLE)
      out.forEach(onString)
    },
    CallExpression(node) {
      if (!isClassHelperCall(node)) return
      let element: TSESTree.JSXOpeningElement | null = null
      // Templates between the attribute and this call, innermost first.
      const templates: [TSESTree.TemplateLiteral, number][] = []
      let child: TSESTree.Node = node
      for (let p: TSESTree.Node | undefined = node.parent; p; child = p, p = p.parent) {
        if (isClassHelperCall(p)) return // an outer helper call handles this one
        if (isClassAttribute(p)) {
          element = p.parent as TSESTree.JSXOpeningElement
          break
        }
        if (p.type === AST_NODE_TYPES.TemplateLiteral) {
          templates.push([p, p.expressions.indexOf(child as TSESTree.Expression)])
        }
      }
      const cut = templates.reduceRight((outer, [tpl, i]) => expressionCut(tpl, i, outer), WHOLE)
      const out: ClassString[] = []
      walk(node, { element, stopAtHelpers: false, out }, cut)
      out.forEach(onString)
    },
  }
}

/** Split a class string into tokens. */
export function classTokens(value: string): string[] {
  return value.split(/\s+/).filter(Boolean)
}

export interface ClassParts {
  /** Variant prefix, trailing colon included: `md:hover:`. */
  variants: string
  /** `!` when the important marker leads the utility: `md:!px-4`. */
  leading: '' | '!'
  /** The bare utility: `px-4`. */
  utility: string
  /** `!` when the important marker trails the utility: `md:px-4!`. */
  trailing: '' | '!'
}

/**
 * Split a Tailwind class into parts that concatenate back to it.
 * `md:!px-4` → { variants: 'md:', leading: '!', utility: 'px-4', trailing: '' }.
 * Colons inside `[...]` belong to arbitrary variants or values and are skipped.
 */
export function splitVariants(token: string): ClassParts {
  const variants = splitVariantList(token).slice(0, -1).map((v) => `${v}:`).join('')
  const rest = token.slice(variants.length)
  if (rest.startsWith('!')) return { variants, leading: '!', utility: rest.slice(1), trailing: '' }
  if (rest.endsWith('!')) return { variants, leading: '', utility: rest.slice(0, -1), trailing: '!' }
  return { variants, leading: '', utility: rest, trailing: '' }
}

/** Split on the colons outside brackets: `md:[&:hover]:p-4` → `md`, `[&:hover]`, `p-4`. */
function splitVariantList(token: string): string[] {
  const parts: string[] = []
  let depth = 0
  let from = 0
  for (let i = 0; i < token.length; i++) {
    const c = token[i]
    if (c === '[' || c === '(') depth++
    else if (c === ']' || c === ')') depth--
    else if (c === ':' && depth === 0) {
      parts.push(token.slice(from, i))
      from = i + 1
    }
  }
  parts.push(token.slice(from))
  return parts
}

/**
 * True when a variant prefix moves the utility off the element itself, onto
 * its descendants or siblings: `[&_span]:`, `[&>em]:`, `[&+p]:`, `*:`, `**:`.
 * `[&:hover]:`, `[.dark_&]:` and `[@media_print]:` still style the element.
 */
export function selectsOtherElement(variants: string): boolean {
  return splitVariantList(variants).some((v) => {
    if (v === '*' || v === '**') return true
    if (!v.startsWith('[')) return false
    const selector = v.slice(1, -1)
    // A combinator after any `&`, outside the brackets of `:has(...)`, `[data-x]` etc.
    for (let i = selector.indexOf('&'); i !== -1; i = selector.indexOf('&', i + 1)) {
      let depth = 0
      for (let j = i + 1; j < selector.length; j++) {
        const c = selector[j]!
        if (c === '\\') j++
        else if (c === '(' || c === '[') depth++
        else if (c === ')' || c === ']') depth--
        else if (depth <= 0 && c === ',') break
        else if (depth <= 0 && '_>+~'.includes(c)) return true
      }
    }
    return false
  })
}
