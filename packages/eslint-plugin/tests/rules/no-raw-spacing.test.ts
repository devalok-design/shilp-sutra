import { RuleTester } from '@typescript-eslint/rule-tester'

import rule from '../../src/rules/no-raw-spacing'

const tester = new RuleTester({
  languageOptions: {
    parserOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      ecmaFeatures: { jsx: true },
    },
  },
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
  ],
})
