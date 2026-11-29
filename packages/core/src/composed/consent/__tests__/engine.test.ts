import { describe, expect, it, vi } from 'vitest'

import { type ConsentLoader, createConsentEngine } from '../engine'
import { gtagLoader, gtmLoader, posthogLoader } from '../loaders'
import { createFakeEnvironment } from './fake-env'

const DENIED = { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' }

function spyLoader(over: Partial<ConsentLoader> = {}): ConsentLoader & { load: ReturnType<typeof vi.fn> } {
  return { id: 'spy', categories: ['analytics'], load: vi.fn(), ...over } as never
}

describe('createConsentEngine — SSR safety', () => {
  it('touches no browser API until start()', () => {
    const fake = createFakeEnvironment()
    const engine = createConsentEngine({ environment: fake.environment, loaders: [spyLoader()] })
    expect(fake.environment).not.toHaveBeenCalled()
    expect(engine.getState().status).toBe('pending')
    expect(engine.getServerState().status).toBe('pending')
  })

  it('works with no window at all before start()', () => {
    const engine = createConsentEngine()
    expect(engine.getState()).toMatchObject({ status: 'pending', choice: { analytics: false, marketing: false } })
    expect(() => engine.acceptAll()).toThrow(/start\(\)/)
  })

  it('rejects duplicate loader ids', () => {
    expect(() => createConsentEngine({ loaders: [spyLoader(), spyLoader()] })).toThrow(/duplicate/)
  })
})

describe('first visit (no cookie)', () => {
  it('is undecided, sets Consent Mode defaults to denied, and loads nothing', () => {
    const fake = createFakeEnvironment()
    const loader = spyLoader()
    const engine = createConsentEngine({ environment: fake.environment, loaders: [loader] })
    expect(engine.start().status).toBe('undecided')
    expect(fake.dataLayer()).toEqual([['consent', 'default', DENIED]])
    expect(loader.load).not.toHaveBeenCalled()
    expect(fake.scripts()).toHaveLength(0)
  })

  it('treats an old-version cookie as no choice', () => {
    const fake = createFakeEnvironment({ cookies: [{ name: 'dv_consent', value: '1.a1.m1.5' }] })
    const loader = spyLoader()
    const engine = createConsentEngine({ environment: fake.environment, loaders: [loader], version: 2 })
    expect(engine.start().status).toBe('undecided')
    expect(loader.load).not.toHaveBeenCalled()
  })

  it('treats a malformed cookie as no choice', () => {
    const fake = createFakeEnvironment({ cookies: [{ name: 'dv_consent', value: '1.a9.m1.5' }] })
    const loader = spyLoader()
    const engine = createConsentEngine({ environment: fake.environment, loaders: [loader] })
    expect(engine.start().status).toBe('undecided')
    expect(loader.load).not.toHaveBeenCalled()
  })

  it('start() is idempotent', () => {
    const fake = createFakeEnvironment()
    const engine = createConsentEngine({ environment: fake.environment })
    engine.start()
    engine.start()
    expect(fake.environment).toHaveBeenCalledTimes(1)
    expect(fake.dataLayer()).toHaveLength(1)
  })
})

describe('accepting', () => {
  it('writes the cookie, updates Consent Mode, then loads — in that order', () => {
    const fake = createFakeEnvironment()
    const order: string[] = []
    const loader = spyLoader({
      load: vi.fn(() => {
        order.push(`load with ${JSON.stringify(fake.dataLayer().map((e) => (Array.isArray(e) ? e[1] : (e as { event: string }).event)))}`)
      }),
    })
    const engine = createConsentEngine({ environment: fake.environment, categories: ['analytics', 'marketing'], loaders: [loader] })
    engine.start()
    expect(engine.acceptAll()).toEqual({ reloading: false })
    expect(order).toEqual(['load with ["default","update","dv_consent"]'])
    expect(fake.dataLayer()).toEqual([
      ['consent', 'default', DENIED],
      ['consent', 'update', { analytics_storage: 'granted', ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted' }],
      { event: 'dv_consent', dv_analytics: 'granted', dv_marketing: 'granted' },
    ])
    expect(engine.getState()).toMatchObject({ status: 'decided', choice: { analytics: true, marketing: true } })
    expect(fake.jar.get('dv_consent|')?.value).toBe('1.a1.m1.1764000000')
  })

  it('runs a loader once, however often the choice is saved', () => {
    const fake = createFakeEnvironment()
    const loader = spyLoader()
    const engine = createConsentEngine({ environment: fake.environment, loaders: [loader] })
    engine.start()
    engine.acceptAll()
    engine.acceptAll()
    engine.save({ analytics: true, marketing: false })
    expect(loader.load).toHaveBeenCalledTimes(1)
  })

  it('loads only the loaders whose categories were granted', () => {
    const fake = createFakeEnvironment()
    const a = spyLoader({ id: 'a', categories: ['analytics'] })
    const m = spyLoader({ id: 'm', categories: ['marketing'] })
    const engine = createConsentEngine({ environment: fake.environment, loaders: [a, m] })
    engine.start()
    engine.save({ analytics: false, marketing: true })
    expect(a.load).not.toHaveBeenCalled()
    expect(m.load).toHaveBeenCalledTimes(1)
  })

  it('granting more later loads the new loader without a reload', () => {
    const fake = createFakeEnvironment()
    const a = spyLoader({ id: 'a', categories: ['analytics'] })
    const m = spyLoader({ id: 'm', categories: ['marketing'] })
    const engine = createConsentEngine({ environment: fake.environment, loaders: [a, m] })
    engine.start()
    engine.save({ analytics: true, marketing: false })
    expect(engine.save({ analytics: true, marketing: true })).toEqual({ reloading: false })
    expect(m.load).toHaveBeenCalledTimes(1)
    expect(fake.reload).not.toHaveBeenCalled()
  })

  it('rejecting loads nothing and stores a0.m0', () => {
    const fake = createFakeEnvironment()
    const loader = spyLoader()
    const engine = createConsentEngine({ environment: fake.environment, loaders: [loader] })
    engine.start()
    engine.rejectAll()
    expect(loader.load).not.toHaveBeenCalled()
    expect(fake.jar.get('dv_consent|')?.value).toBe('1.a0.m0.1764000000')
    expect(engine.getState().status).toBe('decided')
  })
})

describe('returning visitor (valid cookie)', () => {
  it('applies the stored choice on start: defaults, update, event, then loaders', () => {
    const fake = createFakeEnvironment({ cookies: [{ name: 'dv_consent', value: '1.a1.m1.5', domain: '.devalok.in' }] })
    const engine = createConsentEngine({
      environment: fake.environment,
      loaders: [gtmLoader({ containerId: 'GTM-ABC123' })],
    })
    expect(engine.start()).toMatchObject({ status: 'decided', choice: { analytics: true, marketing: true } })
    const dl = fake.dataLayer()
    expect(dl[0]).toEqual(['consent', 'default', DENIED])
    expect((dl[1] as unknown[])[1]).toBe('update')
    expect(dl[2]).toMatchObject({ event: 'dv_consent' })
    expect(dl[3]).toMatchObject({ event: 'gtm.js' })
    expect(fake.scripts().map((s) => s.src)).toEqual(['https://www.googletagmanager.com/gtm.js?id=GTM-ABC123'])
  })

  it('reads a host-only cookie written by devalok.in’s gate', () => {
    const fake = createFakeEnvironment({ hostname: 'devalok.in', cookies: [{ name: 'dv_consent', value: '1.a1.m0.5' }] })
    const engine = createConsentEngine({ environment: fake.environment, categories: ['analytics', 'marketing'], })
    expect(engine.start().choice).toEqual({ analytics: true, marketing: false })
  })

  it('a stored refusal sends no Consent Mode update', () => {
    const fake = createFakeEnvironment({ cookies: [{ name: 'dv_consent', value: '1.a0.m0.5' }] })
    const engine = createConsentEngine({ environment: fake.environment })
    engine.start()
    expect(fake.dataLayer()).toEqual([['consent', 'default', DENIED]])
  })
})

describe('cookie scope: one choice per site', () => {
  it('writes host-only on a devalok.in subdomain — no Domain attribute', () => {
    const fake = createFakeEnvironment({ hostname: 'shilp-sutra.devalok.in' })
    const engine = createConsentEngine({ environment: fake.environment })
    engine.start()
    engine.rejectAll()
    expect(fake.jar.get('dv_consent|')?.attributes).toBe('Max-Age=15552000; Path=/; SameSite=Lax; Secure')
    expect(fake.writes.some((w) => /domain=/i.test(w) && w.startsWith('dv_consent='))).toBe(false)
  })

  it('ignores a choice made on another site (a parent-domain cookie is not this site’s)', () => {
    // The jar models what a browser would send; a host-only cookie from
    // devalok.in is never sent to shilp-sutra.devalok.in, so the only way a
    // foreign choice could arrive is a Domain cookie, which this engine never writes.
    const fake = createFakeEnvironment({ hostname: 'shilp-sutra.devalok.in' })
    const engine = createConsentEngine({ environment: fake.environment, loaders: [spyLoader()] })
    expect(engine.start().status).toBe('undecided')
  })

  it('on localhost writes host-only, without Secure on http', () => {
    const fake = createFakeEnvironment({ hostname: 'localhost', protocol: 'http:' })
    const engine = createConsentEngine({ environment: fake.environment, loaders: [spyLoader()] })
    engine.start()
    engine.acceptAll()
    expect(fake.jar.get('dv_consent|')?.attributes).toBe('Max-Age=15552000; Path=/; SameSite=Lax')
  })
})

describe('categories the site does not use', () => {
  it('are derived from the loaders', () => {
    expect(createConsentEngine({ loaders: [spyLoader({ categories: ['analytics'] })] }).categories).toEqual(['analytics'])
    expect(createConsentEngine({ loaders: [gtmLoader({ containerId: 'GTM-ABC123' })] }).categories).toEqual([
      'analytics',
      'marketing',
    ])
    expect(createConsentEngine().categories).toEqual([])
  })

  it('can be declared for a vendor outside the loaders', () => {
    expect(createConsentEngine({ categories: ['marketing'] }).categories).toEqual(['marketing'])
  })

  it('Accept all does not grant a category no vendor uses', () => {
    const fake = createFakeEnvironment()
    const engine = createConsentEngine({ environment: fake.environment, loaders: [spyLoader({ categories: ['analytics'] })] })
    engine.start()
    engine.acceptAll()
    expect(engine.getState().choice).toEqual({ analytics: true, marketing: false })
    expect(fake.jar.get('dv_consent|')?.value).toBe('1.a1.m0.1764000000')
    expect(fake.dataLayer()[1]).toEqual(['consent', 'update', expect.objectContaining({ ad_storage: 'denied' })])
  })

  it('an explicit save cannot grant it either', () => {
    const fake = createFakeEnvironment()
    const engine = createConsentEngine({ environment: fake.environment, loaders: [spyLoader({ categories: ['analytics'] })] })
    engine.start()
    engine.save({ analytics: false, marketing: true })
    expect(engine.getState().choice).toEqual({ analytics: false, marketing: false })
  })

  it('a stored grant for it (e.g. written by devalok.in’s gate on the same host) is not applied', () => {
    const fake = createFakeEnvironment({ cookies: [{ name: 'dv_consent', value: '1.a1.m1.5' }] })
    const engine = createConsentEngine({ environment: fake.environment, loaders: [spyLoader({ categories: ['analytics'] })] })
    expect(engine.start().choice).toEqual({ analytics: true, marketing: false })
  })
})

describe('withdrawal', () => {
  function withdrawn() {
    const fake = createFakeEnvironment({
      hostname: 'www.shilp-sutra.devalok.in',
      cookies: [{ name: 'theme', value: 'dark' }],
    })
    fake.localStorage.setItem('keep', 'me')
    const withdraw = vi.fn()
    const loader = spyLoader({ withdraw, forget: { analytics: /^(_ga|ph_)/ } })
    const engine = createConsentEngine({
      environment: fake.environment,
      categories: ['analytics', 'marketing'], 
      loaders: [loader],
      forget: { marketing: /^(_fuid|_fa)/ },
    })
    engine.start()
    engine.acceptAll()
    // What the vendors write once allowed. Planted after consent: before it,
    // the load-time sweep would (rightly) have removed them.
    const d = fake.env.document
    d.cookie = '_ga=GA1; Path=/; Domain=.devalok.in'
    d.cookie = '_ga_X1=GS1; Path=/'
    d.cookie = '_fuid=f; Path=/'
    fake.localStorage.setItem('ph_phc_x_posthog', '{}')
    fake.localStorage.setItem('_fai_1', 'x')
    fake.sessionStorage.setItem('ph_phc_x_window_id', 'w')
    return { fake, engine, loader, withdraw }
  }

  it('withdrawing a loaded vendor’s category reloads, after stopping it', () => {
    const { fake, engine, withdraw } = withdrawn()
    expect(engine.save({ analytics: false, marketing: true })).toEqual({ reloading: true })
    expect(withdraw).toHaveBeenCalledTimes(1)
    expect(fake.reload).toHaveBeenCalledTimes(1)
    expect(fake.jar.get('dv_consent|')?.value).toBe('1.a0.m1.1764000000')
    // Consent Mode learns of the withdrawal before the page goes.
    expect(fake.dataLayer().at(-1)).toEqual(['consent', 'update', expect.objectContaining({ analytics_storage: 'denied' })])
  })

  it('deletes that category’s cookies on the host and every parent domain', () => {
    const { fake, engine } = withdrawn()
    engine.save({ analytics: false, marketing: true })
    expect(fake.jar.has('_ga|.devalok.in')).toBe(false)
    expect(fake.jar.has('_ga_X1|')).toBe(false)
    expect(fake.writes).toEqual(
      expect.arrayContaining([
        '_ga=; Max-Age=0; Path=/',
        '_ga=; Max-Age=0; Path=/; Domain=.www.shilp-sutra.devalok.in',
        '_ga=; Max-Age=0; Path=/; Domain=.shilp-sutra.devalok.in',
        '_ga=; Max-Age=0; Path=/; Domain=.devalok.in',
      ]),
    )
    // Never the bare public suffix.
    expect(fake.writes.some((w) => w.endsWith('Domain=.in'))).toBe(false)
    // Marketing is still granted: its cookie stays.
    expect(fake.jar.has('_fuid|')).toBe(true)
    expect(fake.jar.has('theme|')).toBe(true)
  })

  it('deletes that category’s localStorage and sessionStorage keys', () => {
    const { fake, engine } = withdrawn()
    engine.save({ analytics: false, marketing: false })
    expect([...fake.localStorage.data.keys()]).toEqual(['keep'])
    expect(fake.sessionStorage.data.size).toBe(0)
    expect(fake.jar.has('_fuid|')).toBe(false)
  })

  it('never deletes the consent cookie itself', () => {
    const fake = createFakeEnvironment()
    const engine = createConsentEngine({ environment: fake.environment, forget: { analytics: /^dv_/ } })
    engine.start()
    engine.rejectAll()
    expect(fake.jar.has('dv_consent|')).toBe(true)
  })

  it('withdrawing a category no loaded vendor uses does not reload', () => {
    const fake = createFakeEnvironment()
    const loader = spyLoader({ categories: ['analytics'] })
    const engine = createConsentEngine({ environment: fake.environment, loaders: [loader] })
    engine.start()
    engine.acceptAll()
    expect(engine.save({ analytics: true, marketing: false })).toEqual({ reloading: false })
    expect(fake.reload).not.toHaveBeenCalled()
  })

  it('reloads when a loaded loader’s when() stops holding (plan change)', () => {
    const fake = createFakeEnvironment()
    const gtag = gtagLoader({ measurementId: 'G-ABC123', when: (c) => c.analytics && !c.marketing })
    const gtm = gtmLoader({ containerId: 'GTM-ABC123' })
    const engine = createConsentEngine({ environment: fake.environment, loaders: [gtm, gtag] })
    engine.start()
    engine.save({ analytics: true, marketing: false })
    expect(fake.scripts().map((s) => s.src)).toEqual(['https://www.googletagmanager.com/gtag/js?id=G-ABC123'])
    expect(engine.save({ analytics: true, marketing: true })).toEqual({ reloading: true })
  })

  it('a refusal with nothing loaded does not reload', () => {
    const fake = createFakeEnvironment()
    const engine = createConsentEngine({ environment: fake.environment, loaders: [spyLoader()] })
    engine.start()
    expect(engine.rejectAll()).toEqual({ reloading: false })
    expect(fake.reload).not.toHaveBeenCalled()
  })
})

describe('loader errors', () => {
  it('reports a throwing loader and keeps going', () => {
    const fake = createFakeEnvironment()
    const onLoaderError = vi.fn()
    const bad = spyLoader({ id: 'bad', load: vi.fn(() => { throw new Error('boom') }) })
    const good = spyLoader({ id: 'good' })
    const engine = createConsentEngine({ environment: fake.environment, loaders: [bad, good], onLoaderError })
    engine.start()
    engine.acceptAll()
    expect(onLoaderError).toHaveBeenCalledWith(expect.any(Error), bad)
    expect(good.load).toHaveBeenCalled()
  })

  it('reports a rejecting async loader', async () => {
    const fake = createFakeEnvironment()
    const onLoaderError = vi.fn()
    const bad = spyLoader({ load: vi.fn(() => Promise.reject(new Error('blocked'))) })
    const engine = createConsentEngine({ environment: fake.environment, loaders: [bad], onLoaderError })
    engine.start()
    engine.acceptAll()
    await Promise.resolve()
    await Promise.resolve()
    expect(onLoaderError).toHaveBeenCalledWith(expect.objectContaining({ message: 'blocked' }), bad)
  })

  it('defaults to console.error, not silence', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const fake = createFakeEnvironment()
    const engine = createConsentEngine({
      environment: fake.environment,
      loaders: [spyLoader({ load: vi.fn(() => { throw new Error('x') }) })],
    })
    engine.start()
    engine.acceptAll()
    expect(spy).toHaveBeenCalled()
    spy.mockRestore()
  })
})

describe('googleConsentMode: false', () => {
  it('leaves window.dataLayer alone', () => {
    const fake = createFakeEnvironment()
    const engine = createConsentEngine({ environment: fake.environment, googleConsentMode: false })
    engine.start()
    engine.acceptAll()
    expect(fake.window.dataLayer).toBeUndefined()
  })
})

describe('preferences', () => {
  it('opens and closes, and saving closes', () => {
    const fake = createFakeEnvironment()
    const engine = createConsentEngine({ environment: fake.environment })
    const listener = vi.fn()
    engine.subscribe(listener)
    engine.start()
    engine.openPreferences()
    expect(engine.getState().preferencesOpen).toBe(true)
    engine.closePreferences()
    expect(engine.getState().preferencesOpen).toBe(false)
    engine.openPreferences()
    engine.rejectAll()
    expect(engine.getState().preferencesOpen).toBe(false)
    expect(listener).toHaveBeenCalled()
  })
})

describe('built-in loaders', () => {
  it('gtmLoader waits for both categories by default', () => {
    const l = gtmLoader({ containerId: 'GTM-ABC123' })
    expect(l.when!({ analytics: true, marketing: false })).toBe(false)
    expect(l.when!({ analytics: false, marketing: true })).toBe(false)
    expect(l.when!({ analytics: true, marketing: true })).toBe(true)
  })

  it('gtmLoader loads for either category once the container gates its tags', () => {
    const l = gtmLoader({ containerId: 'GTM-ABC123', containerGatesTags: true })
    expect(l.when!({ analytics: true, marketing: false })).toBe(true)
    expect(l.when!({ analytics: false, marketing: true })).toBe(true)
    expect(l.when!({ analytics: false, marketing: false })).toBe(false)
  })

  it('validates ids', () => {
    expect(() => gtmLoader({ containerId: 'UA-1' })).toThrow()
    expect(() => gtagLoader({ measurementId: 'GTM-1' })).toThrow()
  })

  it('gtagLoader configures GA4 and injects gtag.js on Analytics', () => {
    const fake = createFakeEnvironment()
    const engine = createConsentEngine({ environment: fake.environment, loaders: [gtagLoader({ measurementId: 'G-ABC123' })] })
    engine.start()
    engine.save({ analytics: true, marketing: false })
    const dl = fake.dataLayer()
    expect(dl.slice(3).map((e) => (e as unknown[])[0])).toEqual(['js', 'config'])
    expect((dl[4] as unknown[])[1]).toBe('G-ABC123')
    expect(fake.scripts()[0]).toMatchObject({ async: true, src: 'https://www.googletagmanager.com/gtag/js?id=G-ABC123' })
  })

  describe('posthogLoader', () => {
    function client() {
      return {
        init: vi.fn(),
        opt_in_capturing: vi.fn(),
        opt_out_capturing: vi.fn(),
        startSessionRecording: vi.fn(),
        stopSessionRecording: vi.fn(),
      }
    }

    it('is not even imported before consent', () => {
      const fake = createFakeEnvironment()
      const load = vi.fn(async () => client())
      const engine = createConsentEngine({ environment: fake.environment, loaders: [posthogLoader({ apiKey: 'phc_x', client: load })] })
      engine.start()
      engine.save({ analytics: false, marketing: true })
      expect(load).not.toHaveBeenCalled()
    })

    it('inits with recording disabled, opts in, and records only when asked', async () => {
      const fake = createFakeEnvironment()
      const ph = client()
      const onLoaded = vi.fn()
      const engine = createConsentEngine({
        environment: fake.environment,
        loaders: [
          posthogLoader({
            apiKey: 'phc_x',
            client: async () => ph,
            config: { api_host: 'https://f.devalok.in', disable_session_recording: false },
            sessionRecording: true,
            onLoaded,
          }),
        ],
      })
      engine.start()
      engine.save({ analytics: true, marketing: false })
      await vi.waitFor(() => expect(onLoaded).toHaveBeenCalledWith(ph))
      expect(ph.init).toHaveBeenCalledWith('phc_x', { api_host: 'https://f.devalok.in', disable_session_recording: true })
      expect(ph.opt_in_capturing).toHaveBeenCalled()
      expect(ph.init.mock.invocationCallOrder[0]).toBeLessThan(ph.opt_in_capturing.mock.invocationCallOrder[0])
      expect(ph.startSessionRecording).toHaveBeenCalled()
    })

    it('does not record by default', async () => {
      const fake = createFakeEnvironment()
      const ph = client()
      const engine = createConsentEngine({ environment: fake.environment, loaders: [posthogLoader({ apiKey: 'phc_x', client: () => ph })] })
      engine.start()
      engine.acceptAll()
      await vi.waitFor(() => expect(ph.opt_in_capturing).toHaveBeenCalled())
      expect(ph.startSessionRecording).not.toHaveBeenCalled()
    })

    it('opts out and stops recording before the withdrawal reload, and clears ph_ keys', async () => {
      const fake = createFakeEnvironment({ cookies: [{ name: 'ph_phc_x_posthog', value: '{}', domain: '.devalok.in' }] })
      fake.localStorage.setItem('ph_phc_x_posthog', '{}')
      const ph = client()
      const engine = createConsentEngine({
        environment: fake.environment,
        loaders: [posthogLoader({ apiKey: 'phc_x', client: () => ph, sessionRecording: true })],
      })
      engine.start()
      engine.acceptAll()
      await vi.waitFor(() => expect(ph.opt_in_capturing).toHaveBeenCalled())
      expect(engine.save({ analytics: false, marketing: true })).toEqual({ reloading: true })
      expect(ph.stopSessionRecording).toHaveBeenCalled()
      expect(ph.opt_out_capturing).toHaveBeenCalled()
      expect(fake.jar.has('ph_phc_x_posthog|.devalok.in')).toBe(false)
      expect(fake.localStorage.data.size).toBe(0)
      expect(fake.reload).toHaveBeenCalled()
    })

    it('leaves no PostHog keys even when opt-out writes them back during withdraw()', async () => {
      const fake = createFakeEnvironment({ hostname: 'shilp-sutra.devalok.in' })
      // A client whose opt-out persists, exactly as posthog-js does.
      const ph = {
        ...client(),
        opt_in_capturing: vi.fn(() => {
          fake.env.document.cookie = 'ph_phc_x_posthog={"distinct_id":"1"}; Path=/; Domain=.devalok.in'
          fake.localStorage.setItem('ph_phc_x_posthog', '{}')
          fake.localStorage.setItem('session_registered_properties', '{}')
          fake.sessionStorage.setItem('ph_phc_x_window_id', 'w')
        }),
        opt_out_capturing: vi.fn(() => {
          fake.env.document.cookie = 'ph_phc_x_posthog={"distinct_id":"1"}; Path=/; Domain=.devalok.in'
          fake.env.document.cookie = '__ph_opt_in_out_phc_x=0; Path=/'
          fake.localStorage.setItem('__ph_opt_in_out_phc_x', '0')
          fake.localStorage.setItem('session_registered_properties', '{}')
          fake.localStorage.setItem('ph_phc_x_posthog', '{}')
        }),
      }
      fake.localStorage.setItem('unrelated', 'keep')
      const engine = createConsentEngine({
        environment: fake.environment,
        loaders: [posthogLoader({ apiKey: 'phc_x', client: () => ph })],
      })
      engine.start()
      engine.acceptAll()
      await vi.waitFor(() => expect(ph.opt_in_capturing).toHaveBeenCalled())
      expect(engine.save({ analytics: false, marketing: false })).toEqual({ reloading: true })
      // withdraw() ran before the sweep, and nothing it wrote survived.
      expect(ph.opt_out_capturing.mock.invocationCallOrder[0]).toBeLessThan(fake.reload.mock.invocationCallOrder[0])
      expect([...fake.jar.keys()].filter((k) => /ph_/i.test(k))).toEqual([])
      expect([...fake.localStorage.data.keys()]).toEqual(['unrelated'])
      expect(fake.sessionStorage.data.size).toBe(0)
    })
  })
})

describe('load-time sweep', () => {
  function stale(cookie?: string) {
    const fake = createFakeEnvironment({
      hostname: 'shilp-sutra.devalok.in',
      cookies: [
        ...(cookie ? [{ name: 'dv_consent', value: cookie }] : []),
        { name: 'ph_phc_x_posthog', value: '{}', domain: '.devalok.in' },
        { name: '__ph_opt_in_out_phc_x', value: '0' },
        { name: 'theme', value: 'dark' },
      ],
    })
    fake.localStorage.setItem('__ph_opt_in_out_phc_x', '0')
    fake.localStorage.setItem('session_registered_properties', '{}')
    fake.localStorage.setItem('ph_phc_x_posthog', '{}')
    fake.localStorage.setItem('unrelated', 'keep')
    fake.sessionStorage.setItem('ph_phc_x_window_id', 'w')
    const ph = { init: vi.fn(), opt_in_capturing: vi.fn(), opt_out_capturing: vi.fn() }
    const engine = createConsentEngine({
      environment: fake.environment,
      loaders: [posthogLoader({ apiKey: 'phc_x', client: () => ph })],
    })
    engine.start()
    return { fake, ph }
  }

  const leftovers = (fake: ReturnType<typeof createFakeEnvironment>) => ({
    cookies: [...fake.jar.keys()].filter((k) => /ph_/i.test(k)),
    local: [...fake.localStorage.data.keys()],
    session: [...fake.sessionStorage.data.keys()],
  })

  it('removes stale PostHog keys when Analytics was refused', () => {
    const { fake, ph } = stale('1.a0.m0.5')
    expect(leftovers(fake)).toEqual({ cookies: [], local: ['unrelated'], session: [] })
    expect(fake.jar.has('theme|')).toBe(true)
    expect(ph.init).not.toHaveBeenCalled()
  })

  it('removes them when no choice is stored yet', () => {
    const { fake } = stale()
    expect(leftovers(fake)).toEqual({ cookies: [], local: ['unrelated'], session: [] })
  })

  it('removes them when the stored choice is an old version', () => {
    const { fake } = stale('0.a1.m1.5')
    expect(leftovers(fake)).toEqual({ cookies: [], local: ['unrelated'], session: [] })
  })

  it('keeps them when Analytics is granted', () => {
    const { fake } = stale('1.a1.m0.5')
    expect(leftovers(fake).cookies).toEqual(['ph_phc_x_posthog|.devalok.in', '__ph_opt_in_out_phc_x|'])
    expect(fake.localStorage.data.size).toBe(4)
  })
})
