import { classStringListener, classTokens, elementName, splitVariants } from '../util/class-strings'
import { createRule } from '../util/create-rule'

/**
 * Heading weight belongs to the type scale, not to each call site. The
 * `text-heading-*` composites (`utilities.css`) already set font-weight from
 * `--typo-heading-*-weight`, so a `font-medium`, `font-semibold` or
 * `font-bold` next to one either repeats it or overrides it. On a bare
 * `<h1>`–`<h6>` a hand-set weight is the same drift without the composite.
 *
 * Reported: one of those weight classes (any variant prefix) on an `h1`–`h6`
 * element, or in the same class string as a `text-heading-*` class. Reads
 * `className` and class helpers (`cn`, `clsx`, `cva` …).
 *
 * Warn-only, never escalated to error (not even in `strict`).
 */
const WEIGHT = /^font-(medium|semibold|bold)$/
const HEADING_COMPOSITE = /^text-heading-/
const HEADING_TAG = /^h[1-6]$/

type MessageIds = 'onHeading' | 'withComposite'

export default createRule<[], MessageIds>({
  name: 'no-heading-weight',
  meta: {
    type: 'suggestion',
    docs: {
      description:
        'No hand-set `font-medium|semibold|bold` on `h1`–`h6` or next to a `text-heading-*` composite, which already sets the weight.',
      category: 'recommended',
      recommended: 'warn',
      warnOnly: true,
      appliesFrom: '0.61.1',
    },
    schema: [],
    messages: {
      onHeading:
        '`{{token}}` hand-sets the weight of a <{{tag}}>. Use a `text-heading-*` composite, which carries the scale weight.',
      withComposite:
        '`{{token}}` next to `{{composite}}`: the composite already sets the heading weight. Remove `{{token}}`.',
    },
  },
  defaultOptions: [],
  create(context) {
    return classStringListener(({ node, value, element }) => {
      const tokens = classTokens(value)
      const utilities = tokens.map((t) => splitVariants(t).utility)
      const composite = tokens.find((_, i) => HEADING_COMPOSITE.test(utilities[i]!))
      const tag = elementName(element)
      const onHeading = tag !== null && HEADING_TAG.test(tag)
      if (!composite && !onHeading) return
      tokens.forEach((token, i) => {
        if (!WEIGHT.test(utilities[i]!)) return
        if (composite) {
          context.report({ node, messageId: 'withComposite', data: { token, composite } })
        } else {
          context.report({ node, messageId: 'onHeading', data: { token, tag: tag! } })
        }
      })
    })
  },
})
