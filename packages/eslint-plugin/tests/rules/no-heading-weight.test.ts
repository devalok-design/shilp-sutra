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
    // the composite applies at another breakpoint: the weight is still needed below it
    '<p className="text-body-md md:text-heading-md font-semibold">x</p>',
    '<p className="text-heading-md md:font-semibold">x</p>',
    // the weight lands on a descendant or sibling, not on the element
    '<div className="text-heading-md [&_span]:font-bold">x</div>',
    '<div className="[&_span]:text-heading-md [&_span]:font-bold">x</div>',
    '<h2 className="[&>em]:font-medium text-heading-md">x</h2>',
    '<h2 className="md:[&_a:hover]:font-medium [.dark_&_b]:font-bold [&+p]:font-bold [&:hover,&_i]:font-bold">x</h2>',
    '<h2 className="*:font-medium **:font-bold">x</h2>',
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
    {
      // same variant prefix: the composite named is the one that applies there
      code: '<p className="text-heading-sm md:text-heading-lg md:font-bold">x</p>',
      errors: [{ messageId: 'withComposite', data: { token: 'md:font-bold', composite: 'md:text-heading-lg' } }],
    },
    {
      // no composite at the weight's breakpoint, but still a hand-set heading weight
      code: '<h2 className="text-body-md md:text-heading-md font-semibold">x</h2>',
      errors: [{ messageId: 'onHeading', data: { token: 'font-semibold', tag: 'h2' } }],
    },
    {
      // arbitrary variants that still select the element itself
      code: '<h2 className="[&:hover]:font-bold [.dark_&]:font-bold [&:has(>_img)]:font-bold [&[data-a=\'b_c\']]:font-bold [@media_print]:font-bold">x</h2>',
      errors: [
        { messageId: 'onHeading', data: { token: '[&:hover]:font-bold', tag: 'h2' } },
        { messageId: 'onHeading', data: { token: '[.dark_&]:font-bold', tag: 'h2' } },
        { messageId: 'onHeading', data: { token: '[&:has(>_img)]:font-bold', tag: 'h2' } },
        { messageId: 'onHeading', data: { token: "[&[data-a='b_c']]:font-bold", tag: 'h2' } },
        { messageId: 'onHeading', data: { token: '[@media_print]:font-bold', tag: 'h2' } },
      ],
    },
  ],
})
