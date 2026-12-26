import { render, screen } from '@testing-library/react'
import { createRef } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { axe } from 'vitest-axe'

import { SidebarInset, SidebarProvider } from '../sidebar'

vi.mock('../../hooks/use-mobile', () => ({
  useIsMobile: () => false,
}))

describe('SidebarInset', () => {
  it('renders the main landmark by default', () => {
    render(
      <SidebarProvider>
        <SidebarInset data-testid="inset">Content</SidebarInset>
      </SidebarProvider>,
    )
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(screen.getByTestId('inset').tagName).toBe('MAIN')
  })

  it('default plus an app <main> inside gives two main landmarks (the bug as="div" avoids)', () => {
    render(
      <SidebarProvider>
        <SidebarInset>
          <main>App page</main>
        </SidebarInset>
      </SidebarProvider>,
    )
    expect(screen.getAllByRole('main')).toHaveLength(2)
  })

  it('as="div" renders no main landmark, so the app can own the single <main>', async () => {
    const { container } = render(
      <SidebarProvider>
        <SidebarInset as="div" data-testid="inset">
          <main>App page</main>
        </SidebarInset>
      </SidebarProvider>,
    )
    const inset = screen.getByTestId('inset')
    expect(inset.tagName).toBe('DIV')
    expect(screen.getAllByRole('main')).toHaveLength(1)
    expect(inset).toHaveClass('flex-1')
    expect(await axe(container)).toHaveNoViolations()
  })

  it('as="section" renders a section', () => {
    render(
      <SidebarProvider>
        <SidebarInset as="section" data-testid="inset" />
      </SidebarProvider>,
    )
    expect(screen.getByTestId('inset').tagName).toBe('SECTION')
    expect(screen.queryByRole('main')).not.toBeInTheDocument()
  })

  it('forwards the ref to whichever element it renders', () => {
    const mainRef = createRef<HTMLDivElement>()
    const divRef = createRef<HTMLDivElement>()
    render(
      <SidebarProvider>
        <SidebarInset ref={mainRef} />
        <SidebarInset as="div" ref={divRef} />
      </SidebarProvider>,
    )
    expect(mainRef.current?.tagName).toBe('MAIN')
    expect(divRef.current).toBeInstanceOf(HTMLDivElement)
  })
})
