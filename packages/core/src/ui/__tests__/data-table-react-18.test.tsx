import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'

import { DataTable } from '../data-table'

// React 18, which the peer range allows, keeps `ref` from a plain function
// component. The tests run on React 19, so this does the same.
vi.mock('react/jsx-dev-runtime', async (importOriginal) => {
  const runtime = await importOriginal<typeof import('react/jsx-dev-runtime')>()
  const jsxDEV: typeof runtime.jsxDEV = (type, props, ...rest) => {
    if (typeof type === 'function' && props && typeof props === 'object' && 'ref' in props) {
      const { ref: _ref, ...others } = props
      return runtime.jsxDEV(type, others, ...rest)
    }
    return runtime.jsxDEV(type, props, ...rest)
  }
  return { ...runtime, jsxDEV }
})

const originalMatchMedia = window.matchMedia
const restore: (() => void)[] = []

beforeEach(() => {
  window.matchMedia = ((query: string) => ({
    matches: query.includes('max-width'),
    addEventListener: () => {},
    removeEventListener: () => {},
  })) as unknown as typeof window.matchMedia
  // The virtualizer draws nothing in a box without a height.
  for (const name of ['offsetHeight', 'clientHeight'] as const) {
    const spy = vi.spyOn(HTMLElement.prototype, name, 'get').mockReturnValue(400)
    restore.push(() => spy.mockRestore())
  }
})
afterEach(() => {
  window.matchMedia = originalMatchMedia
  vi.unstubAllGlobals()
  restore.splice(0).forEach((undo) => undo())
})

it('measures the rows of a virtual list', () => {
  const observed: Element[] = []
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe(element: Element) {
        observed.push(element)
      }
      unobserve() {}
      disconnect() {}
    },
  )
  const data = Array.from({ length: 100 }, (_, i) => ({ name: `Row ${i}` }))
  render(<DataTable columns={[{ accessorKey: 'name', header: 'Name' }]} data={data} mobileView="list" virtualRows />)
  expect(observed).toContain(screen.getAllByRole('listitem')[0])
})
