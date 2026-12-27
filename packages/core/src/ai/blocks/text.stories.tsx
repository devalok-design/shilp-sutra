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
