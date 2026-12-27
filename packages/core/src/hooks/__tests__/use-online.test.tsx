import { act, renderHook } from '@testing-library/react'
import { renderToString } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useOnline } from '../use-online'

function setOnline(value: boolean) {
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(value)
}

afterEach(() => vi.restoreAllMocks())

describe('useOnline', () => {
  it('is right on the first render, without waiting for an event', () => {
    setOnline(false)
    expect(renderHook(() => useOnline()).result.current).toBe(false)
  })

  it('follows the browser both ways', () => {
    setOnline(true)
    const { result } = renderHook(() => useOnline())
    expect(result.current).toBe(true)
    setOnline(false)
    act(() => void window.dispatchEvent(new Event('offline')))
    expect(result.current).toBe(false)
    setOnline(true)
    act(() => void window.dispatchEvent(new Event('online')))
    expect(result.current).toBe(true)
  })

  it('is true on the server, whatever the machine says', () => {
    setOnline(false)
    const Show = () => <>{String(useOnline())}</>
    expect(renderToString(<Show />)).toBe('true')
  })

  it('stops listening when it goes away', () => {
    const remove = vi.spyOn(window, 'removeEventListener')
    renderHook(() => useOnline()).unmount()
    expect(remove.mock.calls.map(([type]) => type)).toEqual(expect.arrayContaining(['online', 'offline']))
  })
})
