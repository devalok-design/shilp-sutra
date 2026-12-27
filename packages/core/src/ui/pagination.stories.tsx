import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'
import { expect } from 'storybook/test'

import {
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNav,
  PaginationNext,
  PaginationPrevious,
  PaginationRoot,
} from './pagination'

const meta: Meta<typeof PaginationRoot> = {
  title: 'Components/Navigation/Pagination',
  component: PaginationRoot,
  tags: ['autodocs', 'stable'],
}
export default meta
type Story = StoryObj<typeof PaginationRoot>

export const Default: Story = {
  render: () => (
    <PaginationRoot>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink>1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink>2</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink>3</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext />
        </PaginationItem>
      </PaginationContent>
    </PaginationRoot>
  ),
}

export const WithActive: Story = {
  render: () => (
    <PaginationRoot>
      <PaginationContent>
        <PaginationItem>
          <PaginationPrevious />
        </PaginationItem>
        <PaginationItem>
          <PaginationLink>1</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink isActive>2</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationLink>3</PaginationLink>
        </PaginationItem>
        <PaginationItem>
          <PaginationEllipsis />
        </PaginationItem>
        <PaginationItem>
          <PaginationNext />
        </PaginationItem>
      </PaginationContent>
    </PaginationRoot>
  ),
}

/**
 * `PaginationNav` with two siblings on a 390 px phone. The row wraps onto a
 * second line instead of pushing the page sideways.
 */
export const NavOnPhone: Story = {
  parameters: {
    viewport: {
      defaultViewport: 'phone390',
      options: { phone390: { name: 'Phone 390', styles: { width: '390px', height: '844px' } } },
    },
  },
  render: function Render() {
    const [page, setPage] = useState(10)
    return (
      <PaginationNav totalPages={20} currentPage={page} onPageChange={setPage} siblingCount={2} />
    )
  },
  play: async () => {
    const root = document.documentElement
    await expect(root.scrollWidth).toBeLessThanOrEqual(root.clientWidth)
  },
}

/** The arrow is inside the button at its full size, and the word does not stick out. */
export const ArrowsShow: Story = {
  name: 'Test: Previous and Next show their arrow',
  render: Default.render,
  play: async ({ canvas }) => {
    for (const name of ['Go to previous page', 'Go to next page']) {
      const button = canvas.getByRole('button', { name })
      await expect(button.querySelector('svg')!.getBoundingClientRect().width).toBe(16)
      await expect(button.scrollWidth).toBeLessThanOrEqual(button.clientWidth)
    }
  },
}
