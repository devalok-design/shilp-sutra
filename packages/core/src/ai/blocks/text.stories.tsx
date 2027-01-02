import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect } from 'storybook/test'

import { TextBlock } from './text'

const meta: Meta<typeof TextBlock> = {
  title: 'AI/Blocks/Text',
  component: TextBlock,
}
export default meta
type Story = StoryObj<typeof TextBlock>

export const Markdown: Story = {
  args: {
    data: {
      content:
        '## This week\n\n- Brand refresh shipped\n- Two reviews pending\n\n1. Approve the logo\n2. Book the call\n\nRun `pnpm build`, then see the [notes](https://example.com).\n\n#### Small heading\n\nBody.',
    },
  },
  play: async ({ canvasElement }) => {
    await expect(getComputedStyle(canvasElement.querySelector('ul')!).listStyleType).toBe('disc')
    await expect(getComputedStyle(canvasElement.querySelector('ol')!).listStyleType).toBe('decimal')
    await expect(getComputedStyle(canvasElement.querySelector('h4')!).fontWeight).toBe('600')
  },
}

/** A bare link is one long word: it breaks instead of widening the chat. */
export const LongLinkOnPhone: Story = {
  name: 'Test: a long link stays on a phone screen',
  parameters: {
    viewport: {
      defaultViewport: 'phone320',
      options: { phone320: { name: 'Phone 320', styles: { width: '320px', height: '720px' } } },
    },
  },
  args: {
    data: {
      content:
        'Notes: https://karm.example.com/projects/brand/deliverables/2026/december/final/approved_by_client\n\n`packages/core/src/ai/blocks/very/long/path/block-markdown-with-a-long-name.tsx`',
    },
  },
  play: async ({ canvasElement }) => {
    for (const el of canvasElement.querySelectorAll<HTMLElement>('p')) {
      await expect(el.scrollWidth).toBeLessThanOrEqual(el.clientWidth)
    }
    await expect(document.documentElement.scrollWidth).toBeLessThanOrEqual(document.documentElement.clientWidth)
  },
}
