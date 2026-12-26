import { basename } from 'node:path'

import { classStringListener, classTokens, elementName, splitVariants } from '../util/class-strings'
import { createRule } from '../util/create-rule'

/**
 * `text-ds-xs` (10px) and `text-ds-2xs` (9px) are sized for badges, chips and
 * other micro labels. Used for ordinary text they are too small to read
 * comfortably; the smallest text size for running text is `text-ds-sm` (12px).
 *
 * Kept deliberately simple: the classes are allowed when the element is a
 * Badge or Chip (`<Badge>`, `<StatusBadge>`, `<Chip>`, `<Foo.Badge>`), or when
 * the file itself is a badge or chip file (name contains `badge` or `chip`).
 * Everywhere else they are reported. Reads `className` and class helpers
 * (`cn`, `clsx`, `cva` …).
 *
 * Warn-only, never escalated to error (not even in `strict`): a dense data
 * view can have a real reason for 10px text, so this asks for a second look.
 */
const MICRO = /^text-ds-(2xs|xs)$/
const BADGE_ELEMENT = /(Badge|Chip)$/
const BADGE_FILE = /badge|chip/i

type MessageIds = 'microText'

export default createRule<[], MessageIds>({
  name: 'no-raw-type-size',
  meta: {
    type: 'suggestion',
    docs: {
      description:
        '`text-ds-xs` / `text-ds-2xs` are badge and chip sizes. Use `text-ds-sm` or larger for other text.',
      category: 'recommended',
      recommended: 'warn',
      warnOnly: true,
      appliesFrom: '0.61.1',
    },
    schema: [],
    messages: {
      microText:
        '`{{token}}` is a badge/chip size ({{px}}). For other text use `text-ds-sm` (12px) or larger, or move the text into a Badge.',
    },
  },
  defaultOptions: [],
  create(context) {
    if (BADGE_FILE.test(basename(context.filename))) return {}
    return classStringListener(({ node, value, element }) => {
      const name = elementName(element)
      if (name && BADGE_ELEMENT.test(name)) return
      for (const token of classTokens(value)) {
        const m = splitVariants(token).utility.match(MICRO)
        if (!m) continue
        context.report({
          node,
          messageId: 'microText',
          data: { token, px: m[1] === 'xs' ? '10px' : '9px' },
        })
      }
    })
  },
})
