import { RuleTester } from '@typescript-eslint/rule-tester'

import rule from '../../src/rules/no-raw-type-size'

const tester = new RuleTester({
  languageOptions: {
    parserOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      ecmaFeatures: { jsx: true },
    },
  },
})

tester.run('no-raw-type-size', rule, {
  valid: [
    '<p className="text-ds-sm">x</p>',
    '<Badge className="text-ds-xs">x</Badge>',
    '<StatusBadge className="text-ds-2xs">x</StatusBadge>',
    "<Chip className={cn('text-ds-xs')}>x</Chip>",
    '<Ui.Badge className="text-ds-xs">x</Ui.Badge>',
    // badge/chip files own these sizes
    { code: "const v = cva('text-ds-xs')", filename: '/src/ui/badge.tsx' },
    { code: '<span className="text-ds-2xs">x</span>', filename: '/src/composed/status-chip.tsx' },
    // not the micro sizes
    '<p className="text-ds-xs-foo text-ds-md">x</p>',
    // cut by an interpolation: could be any `text-ds-xs…` class
    '<p className={`flex text-ds-xs${s}`}>x</p>',
    // a cva option name, not a class
    "const v = cva('x', { variants: { size: { 'text-ds-xs': 'text-ds-sm' } }, defaultVariants: { size: 'text-ds-xs' } })",
  ],
  invalid: [
    {
      code: '<p className="text-ds-xs">x</p>',
      errors: [{ messageId: 'microText', data: { token: 'text-ds-xs', px: '10px' } }],
    },
    {
      code: "<span className={cn('md:text-ds-2xs', 'text-surface-fg-muted')}>x</span>",
      errors: [{ messageId: 'microText', data: { token: 'md:text-ds-2xs', px: '9px' } }],
    },
    {
      code: "const label = cva('uppercase text-ds-xs')",
      filename: '/src/composed/kanban-column.tsx',
      errors: [{ messageId: 'microText' }],
    },
    {
      // a Badge child does not exempt its own children
      code: '<Badge><span className="text-ds-xs">x</span></Badge>',
      errors: [{ messageId: 'microText' }],
    },
  ],
})
