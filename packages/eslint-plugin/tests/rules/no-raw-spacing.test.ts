import { RuleTester } from '@typescript-eslint/rule-tester'

import { expect, it } from 'vitest'

import rule, { toDsSpacing } from '../../src/rules/no-raw-spacing'

const tester = new RuleTester({
  languageOptions: {
    parserOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      ecmaFeatures: { jsx: true },
    },
  },
})

/** One report whose suggestion turns `code` into `output` (none for template text). */
function raw(token: string, replacement: string, output?: string) {
  const data = { token, replacement }
  return {
    messageId: 'rawSpacing' as const,
    data,
    suggestions: output ? [{ messageId: 'useToken' as const, data, output }] : [],
  }
}

it.each([
  // a variant that contains the same class name is left alone
  ['[&_.p-4]:p-4', '[&_.p-4]:p-ds-05'],
  ['has-[.mt-2]:mt-2', 'has-[.mt-2]:mt-ds-03'],
  ['md:group-[.gap-2]:gap-2', 'md:group-[.gap-2]:gap-ds-03'],
  // the important marker stays on the side it was written
  ['!p-4', '!p-ds-05'],
  ['p-4!', 'p-ds-05!'],
  ['[&_.p-4]:p-4!', '[&_.p-4]:p-ds-05!'],
  ['md:!-mt-2', 'md:!-mt-ds-03'],
  ['md:-mt-2!', 'md:-mt-ds-03!'],
])('toDsSpacing(%s) is %s', (token, expected) => {
  expect(toDsSpacing(token)).toBe(expected)
})

it('does not claim the token is the same size at every root font size', () => {
  expect(rule.meta.messages.rawSpacing).toContain('16px root font size')
})

tester.run('no-raw-spacing', rule, {
  valid: [
    '<div className="p-ds-05 gap-ds-03 mt-ds-06">x</div>',
    // no token for these steps, or not a spacing step at all
    '<div className="p-2.5 gap-9 mt-14 p-0 m-auto px-px">x</div>',
    // arbitrary values are skipped
    '<div className="p-[13px] gap-[var(--x)]">x</div>',
    // sizing utilities are out of scope
    '<div className="w-4 h-8 size-6 top-2 inset-x-4">x</div>',
    // negative padding/gap do not exist; left to Tailwind
    '<div className="-p-4">x</div>',
    // dynamic parts are never guessed
    'const s = 4; <div className={`p-${s}`}>x</div>',
    // strings outside className and helpers are ignored
    "const label = 'p-4'",
    "foo('gap-2')",
    // a class cut by an interpolation is not a whole class
    "<div className={`gap-1${dense ? '' : '.5'}`}>x</div>",
    '<div className={`${side}p-4 flex`}>x</div>',
    '<div className={`flex ${a}mt-2${b} grid`}>x</div>',
    // ... nor is the string inside the interpolation, on either side
    "<div className={`gap-${'p-4'}`}>x</div>",
    "<div className={`p-4${x ? '' : 'p-2'}`}>x</div>",
    "<div className={`flex ${x ? 'p-1' : 'p-2'}.5`}>x</div>",
    "<div className={`${a && 'p-4'}${b && 'p-2'}`}>x</div>",
    // nested templates and helpers inherit the cut
    "<div className={`md:${`${a ? 'p-4' : 'p-2'}`}`}>x</div>",
    "<div className={`md:${cn('p-4')}`}>x</div>",
    "cn(`md:${cn('p-4')}`)",
    // cva names are not classes: groups, options, defaults, compound conditions
    "cva('x', { variants: { gap: { 'gap-2': 'gap-ds-03' } }, defaultVariants: { gap: 'gap-2' } })",
    "cva('x', { variants: { 'p-4': { on: 'p-ds-05' } }, compoundVariants: [{ gap: 'gap-2', pad: ['p-4', 'p-2'], class: 'flex' }] })",
    "cva({ base: 'flex', variants: { gap: { 'gap-2': 'gap-ds-03' } }, defaultVariants: { gap: 'gap-2' } })",
    "cva('x', { variants: { gap: { 'gap-2': 'gap-ds-03' } } as const, defaultVariants: { gap: 'gap-2' } } satisfies Config)",
  ],
  invalid: [
    {
      code: '<div className="p-4">x</div>',
      errors: [
        {
          messageId: 'rawSpacing',
          data: { token: 'p-4', replacement: 'p-ds-05' },
          suggestions: [
            { messageId: 'useToken', data: { token: 'p-4', replacement: 'p-ds-05' }, output: '<div className="p-ds-05">x</div>' },
          ],
        },
      ],
    },
    {
      code: '<div className="flex gap-2 md:px-3 -mt-1 space-y-4 hover:!pb-0.5">x</div>',
      errors: [
        { messageId: 'rawSpacing', data: { token: 'gap-2', replacement: 'gap-ds-03' }, suggestions: [{ messageId: 'useToken', data: { token: 'gap-2', replacement: 'gap-ds-03' }, output: '<div className="flex gap-ds-03 md:px-3 -mt-1 space-y-4 hover:!pb-0.5">x</div>' }] },
        { messageId: 'rawSpacing', data: { token: 'md:px-3', replacement: 'md:px-ds-04' }, suggestions: [{ messageId: 'useToken', data: { token: 'md:px-3', replacement: 'md:px-ds-04' }, output: '<div className="flex gap-2 md:px-ds-04 -mt-1 space-y-4 hover:!pb-0.5">x</div>' }] },
        { messageId: 'rawSpacing', data: { token: '-mt-1', replacement: '-mt-ds-02' }, suggestions: [{ messageId: 'useToken', data: { token: '-mt-1', replacement: '-mt-ds-02' }, output: '<div className="flex gap-2 md:px-3 -mt-ds-02 space-y-4 hover:!pb-0.5">x</div>' }] },
        { messageId: 'rawSpacing', data: { token: 'space-y-4', replacement: 'space-y-ds-05' }, suggestions: [{ messageId: 'useToken', data: { token: 'space-y-4', replacement: 'space-y-ds-05' }, output: '<div className="flex gap-2 md:px-3 -mt-1 space-y-ds-05 hover:!pb-0.5">x</div>' }] },
        { messageId: 'rawSpacing', data: { token: 'hover:!pb-0.5', replacement: 'hover:!pb-ds-01' }, suggestions: [{ messageId: 'useToken', data: { token: 'hover:!pb-0.5', replacement: 'hover:!pb-ds-01' }, output: '<div className="flex gap-2 md:px-3 -mt-1 space-y-4 hover:!pb-ds-01">x</div>' }] },
      ],
    },
    {
      // cn() inside className: each string reported once
      code: "<div className={cn('px-6', active && 'py-2', ok ? 'gap-x-8' : 'gap-y-10')}>x</div>",
      errors: [
        { messageId: 'rawSpacing', data: { token: 'px-6', replacement: 'px-ds-06' }, suggestions: [{ messageId: 'useToken', data: { token: 'px-6', replacement: 'px-ds-06' }, output: "<div className={cn('px-ds-06', active && 'py-2', ok ? 'gap-x-8' : 'gap-y-10')}>x</div>" }] },
        { messageId: 'rawSpacing', data: { token: 'py-2', replacement: 'py-ds-03' }, suggestions: [{ messageId: 'useToken', data: { token: 'py-2', replacement: 'py-ds-03' }, output: "<div className={cn('px-6', active && 'py-ds-03', ok ? 'gap-x-8' : 'gap-y-10')}>x</div>" }] },
        { messageId: 'rawSpacing', data: { token: 'gap-x-8', replacement: 'gap-x-ds-07' }, suggestions: [{ messageId: 'useToken', data: { token: 'gap-x-8', replacement: 'gap-x-ds-07' }, output: "<div className={cn('px-6', active && 'py-2', ok ? 'gap-x-ds-07' : 'gap-y-10')}>x</div>" }] },
        { messageId: 'rawSpacing', data: { token: 'gap-y-10', replacement: 'gap-y-ds-08' }, suggestions: [{ messageId: 'useToken', data: { token: 'gap-y-10', replacement: 'gap-y-ds-08' }, output: "<div className={cn('px-6', active && 'py-2', ok ? 'gap-x-8' : 'gap-y-ds-08')}>x</div>" }] },
      ],
    },
    {
      // cva variants outside JSX; template literal static text (no suggestion)
      code: "const v = cva(`ms-12 ${x}`, { variants: { size: { sm: 'pe-16' } } })",
      errors: [
        { messageId: 'rawSpacing', data: { token: 'ms-12', replacement: 'ms-ds-09' }, suggestions: [] },
        { messageId: 'rawSpacing', data: { token: 'pe-16', replacement: 'pe-ds-10' }, suggestions: [{ messageId: 'useToken', data: { token: 'pe-16', replacement: 'pe-ds-10' }, output: "const v = cva(`ms-12 ${x}`, { variants: { size: { sm: 'pe-ds-10' } } })" }] },
      ],
    },
    {
      // clsx object keys; nested helper visited once
      code: "<div className={clsx({ 'm-20': a }, cn('mx-24 my-40 mb-5 mr-7'))}>x</div>",
      errors: [
        { messageId: 'rawSpacing', data: { token: 'm-20', replacement: 'm-ds-11' }, suggestions: [{ messageId: 'useToken', data: { token: 'm-20', replacement: 'm-ds-11' }, output: "<div className={clsx({ 'm-ds-11': a }, cn('mx-24 my-40 mb-5 mr-7'))}>x</div>" }] },
        { messageId: 'rawSpacing', data: { token: 'mx-24', replacement: 'mx-ds-12' }, suggestions: [{ messageId: 'useToken', data: { token: 'mx-24', replacement: 'mx-ds-12' }, output: "<div className={clsx({ 'm-20': a }, cn('mx-ds-12 my-40 mb-5 mr-7'))}>x</div>" }] },
        { messageId: 'rawSpacing', data: { token: 'my-40', replacement: 'my-ds-13' }, suggestions: [{ messageId: 'useToken', data: { token: 'my-40', replacement: 'my-ds-13' }, output: "<div className={clsx({ 'm-20': a }, cn('mx-24 my-ds-13 mb-5 mr-7'))}>x</div>" }] },
        { messageId: 'rawSpacing', data: { token: 'mb-5', replacement: 'mb-ds-05b' }, suggestions: [{ messageId: 'useToken', data: { token: 'mb-5', replacement: 'mb-ds-05b' }, output: "<div className={clsx({ 'm-20': a }, cn('mx-24 my-40 mb-ds-05b mr-7'))}>x</div>" }] },
        { messageId: 'rawSpacing', data: { token: 'mr-7', replacement: 'mr-ds-06b' }, suggestions: [{ messageId: 'useToken', data: { token: 'mr-7', replacement: 'mr-ds-06b' }, output: "<div className={clsx({ 'm-20': a }, cn('mx-24 my-40 mb-5 mr-ds-06b'))}>x</div>" }] },
      ],
    },
    {
      code: '<div className="[&_.p-4]:p-4 has-[.mt-2]:mt-2!">x</div>',
      errors: [
        raw('[&_.p-4]:p-4', '[&_.p-4]:p-ds-05', '<div className="[&_.p-4]:p-ds-05 has-[.mt-2]:mt-2!">x</div>'),
        raw('has-[.mt-2]:mt-2!', 'has-[.mt-2]:mt-ds-03!', '<div className="[&_.p-4]:p-4 has-[.mt-2]:mt-ds-03!">x</div>'),
      ],
    },
    {
      // the suggestion edits the class itself, not a quoted copy inside a variant
      code: `<div className="[&[data-a='p-4']]:flex p-4 [&[href$='x']]:p-2">x</div>`,
      errors: [
        raw('p-4', 'p-ds-05', `<div className="[&[data-a='p-4']]:flex p-ds-05 [&[href$='x']]:p-2">x</div>`),
        raw("[&[href$='x']]:p-2", "[&[href$='x']]:p-ds-03", `<div className="[&[data-a='p-4']]:flex p-4 [&[href$='x']]:p-ds-03">x</div>`),
      ],
    },
    {
      // whitespace next to the interpolation: the classes are whole
      code: "<div className={`p-4 ${x ? 'gap-2' : ' gap-3 '} mt-6`}>x</div>",
      errors: [
        raw('p-4', 'p-ds-05'),
        raw('gap-2', 'gap-ds-03', "<div className={`p-4 ${x ? 'gap-ds-03' : ' gap-3 '} mt-6`}>x</div>"),
        raw('gap-3', 'gap-ds-04', "<div className={`p-4 ${x ? 'gap-2' : ' gap-ds-04 '} mt-6`}>x</div>"),
        raw('mt-6', 'mt-ds-06'),
      ],
    },
    {
      // only the class at the cut is dropped; the outer ends of the template are whole
      code: "<div className={`p-4 gap-1${x ? '.5' : '.5 mb-2'}`}>x</div>",
      errors: [
        raw('p-4', 'p-ds-05'),
        raw('mb-2', 'mb-ds-03', "<div className={`p-4 gap-1${x ? '.5' : '.5 mb-ds-03'}`}>x</div>"),
      ],
    },
    {
      code: "<div className={`flex ${cn('p-4')}`}>x</div>",
      errors: [raw('p-4', 'p-ds-05', "<div className={`flex ${cn('p-ds-05')}`}>x</div>")],
    },
    {
      // cva: base, option values and compound classes are read, names are not
      code: "cva(['p-4'], { variants: { gap: { 'gap-2': ['gap-3', { 'mt-1': on }] } }, compoundVariants: [{ gap: 'gap-2', class: 'mt-6' }, { gap: 'gap-2', className: cn('mb-6') }] })",
      errors: [
        raw('p-4', 'p-ds-05', "cva(['p-ds-05'], { variants: { gap: { 'gap-2': ['gap-3', { 'mt-1': on }] } }, compoundVariants: [{ gap: 'gap-2', class: 'mt-6' }, { gap: 'gap-2', className: cn('mb-6') }] })"),
        raw('gap-3', 'gap-ds-04', "cva(['p-4'], { variants: { gap: { 'gap-2': ['gap-ds-04', { 'mt-1': on }] } }, compoundVariants: [{ gap: 'gap-2', class: 'mt-6' }, { gap: 'gap-2', className: cn('mb-6') }] })"),
        raw('mt-1', 'mt-ds-02', "cva(['p-4'], { variants: { gap: { 'gap-2': ['gap-3', { 'mt-ds-02': on }] } }, compoundVariants: [{ gap: 'gap-2', class: 'mt-6' }, { gap: 'gap-2', className: cn('mb-6') }] })"),
        raw('mt-6', 'mt-ds-06', "cva(['p-4'], { variants: { gap: { 'gap-2': ['gap-3', { 'mt-1': on }] } }, compoundVariants: [{ gap: 'gap-2', class: 'mt-ds-06' }, { gap: 'gap-2', className: cn('mb-6') }] })"),
        raw('mb-6', 'mb-ds-06', "cva(['p-4'], { variants: { gap: { 'gap-2': ['gap-3', { 'mt-1': on }] } }, compoundVariants: [{ gap: 'gap-2', class: 'mt-6' }, { gap: 'gap-2', className: cn('mb-ds-06') }] })"),
      ],
    },
    {
      // object keys in clsx/cn are classes, whatever they are called
      code: "cn({ 'gap-2': a, variants: 'p-4' })",
      errors: [
        raw('gap-2', 'gap-ds-03', "cn({ 'gap-ds-03': a, variants: 'p-4' })"),
        raw('p-4', 'p-ds-05', "cn({ 'gap-2': a, variants: 'p-ds-05' })"),
      ],
    },
  ],
})
