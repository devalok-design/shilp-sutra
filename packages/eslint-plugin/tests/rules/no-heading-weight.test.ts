import { RuleTester } from '@typescript-eslint/rule-tester'

import rule from '../../src/rules/no-heading-weight'

const tester = new RuleTester({
  languageOptions: {
    parserOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      ecmaFeatures: { jsx: true },
    },
  },
})

tester.run('no-heading-weight', rule, {
  valid: [
    '<h2 className="text-heading-md">x</h2>',
    '<p className="font-semibold">x</p>',
    '<span className="text-ds-md font-medium">x</span>',
    // weights that are not hand-set heading weights
    '<h3 className="font-normal">x</h3>',
    '<Heading className="font-bold">x</Heading>',
  ],
  invalid: [
    {
      code: '<h1 className="text-ds-2xl font-bold">x</h1>',
      errors: [{ messageId: 'onHeading', data: { token: 'font-bold', tag: 'h1' } }],
    },
    {
      code: "<h4 className={cn('md:font-semibold', x)}>x</h4>",
      errors: [{ messageId: 'onHeading', data: { token: 'md:font-semibold', tag: 'h4' } }],
    },
    {
      code: '<div className="text-heading-sm font-medium">x</div>',
      errors: [{ messageId: 'withComposite', data: { token: 'font-medium', composite: 'text-heading-sm' } }],
    },
    {
      code: "const title = cva('text-heading-lg font-semibold')",
      errors: [{ messageId: 'withComposite', data: { token: 'font-semibold', composite: 'text-heading-lg' } }],
    },
    {
      code: '<h6 className="text-heading-xs font-bold">x</h6>',
      errors: [{ messageId: 'withComposite', data: { token: 'font-bold', composite: 'text-heading-xs' } }],
    },
  ],
})
