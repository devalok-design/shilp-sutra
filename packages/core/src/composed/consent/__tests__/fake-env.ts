import { type Mock, vi } from 'vitest'

import type { ConsentEnvironment } from '../engine'

export interface FakeCookie {
  name: string
  value: string
  domain: string | null
  attributes: string
}

/**
 * A cookie jar that behaves like a browser's for the parts the engine relies
 * on: cookies are keyed by name AND domain (a host-only and a `.devalok.in`
 * cookie of one name coexist), `Max-Age=0` deletes, and a Domain the host
 * does not belong to is rejected.
 */
export function createFakeEnvironment({
  hostname = 'shilp-sutra.devalok.in',
  protocol = 'https:',
  cookies = [] as Array<{ name: string; value: string; domain?: string | null }>,
  now = 1_764_000_000_000,
} = {}) {
  const jar = new Map<string, FakeCookie>()
  const writes: string[] = []
  for (const c of cookies) {
    jar.set(`${c.name}|${c.domain ?? ''}`, { name: c.name, value: c.value, domain: c.domain ?? null, attributes: '' })
  }

  const head: { appendChild: Mock<(el: unknown) => unknown> } = { appendChild: vi.fn((el: unknown) => el) }
  const document = {
    get cookie() {
      return [...jar.values()].map((c) => `${c.name}=${c.value}`).join('; ')
    },
    set cookie(raw: string) {
      writes.push(raw)
      const [pair, ...attrs] = raw.split(';').map((s) => s.trim())
      const eq = pair.indexOf('=')
      const name = pair.slice(0, eq)
      const value = pair.slice(eq + 1)
      const domainAttr = attrs.find((a) => /^domain=/i.test(a))
      const domain = domainAttr ? domainAttr.split('=')[1].toLowerCase() : null
      if (domain) {
        const bare = domain.replace(/^\./, '')
        if (hostname !== bare && !hostname.endsWith('.' + bare)) return // browser rejects
      }
      const key = `${name}|${domain ?? ''}`
      if (attrs.some((a) => /^max-age=0$/i.test(a))) {
        jar.delete(key)
        return
      }
      jar.set(key, { name, value, domain, attributes: attrs.join('; ') })
    },
    head,
    createElement: () => {
      const attrs: Record<string, string> = {}
      return {
        async: false,
        src: '',
        attrs,
        setAttribute: (k: string, v: string) => {
          attrs[k] = v
        },
      }
    },
  }

  const makeStorage = (initial: Record<string, string> = {}) => {
    const data = new Map(Object.entries(initial))
    return {
      get length() {
        return data.size
      },
      key: (i: number) => [...data.keys()][i] ?? null,
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
      removeItem: (k: string) => void data.delete(k),
      clear: () => data.clear(),
      data,
    }
  }
  const localStorage = makeStorage()
  const sessionStorage = makeStorage()

  const window = {
    location: { hostname, protocol },
    dataLayer: undefined as unknown[] | undefined,
    localStorage,
    sessionStorage,
  }

  const reload: Mock<() => void> = vi.fn()
  const env: ConsentEnvironment = {
    window: window as unknown as Window,
    document: document as unknown as Document,
    reload,
    now: () => now,
  }

  return {
    env,
    environment: vi.fn(() => env) as Mock<() => ConsentEnvironment>,
    jar,
    writes,
    window,
    localStorage,
    sessionStorage,
    reload,
    scripts: () => (head.appendChild.mock.calls as unknown as Array<[{ src: string; async: boolean }]>).map(([s]) => s),
    /** `window.dataLayer` entries, with `arguments` objects turned into arrays. */
    dataLayer: () => (window.dataLayer ?? []).map((e) => (Object.prototype.toString.call(e) === '[object Arguments]' ? Array.from(e as ArrayLike<unknown>) : e)),
  }
}
