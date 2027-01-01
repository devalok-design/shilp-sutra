import assert from 'node:assert/strict'
import { afterEach, test } from 'node:test'
import { createConsentEngine } from '@devalok/shilp-sutra/composed/consent/engine'
import { googleAnalyticsLoader } from '../lib/google-analytics.ts'
import address from '../lib/site-address.json' with { type: 'json' }

const ID = 'G-TEST123456'
const SCRIPT = `https://www.googletagmanager.com/gtag/js?id=${ID}`

/** The site's consent engine on a page of `hostname`, with a cookie jar that keeps name and value. */
function openPage(hostname, jar = new Map()) {
  const scripts = []
  let reloads = 0
  let gtag = null
  const storage = { length: 0, key: () => null, removeItem() {} }
  const window = { location: { hostname, protocol: 'https:' }, localStorage: storage, sessionStorage: storage }
  const document = {
    get cookie() {
      return [...jar].map(([k, v]) => `${k}=${v}`).join('; ')
    },
    set cookie(raw) {
      const [, name, value] = /^([^=]+)=([^;]*)/.exec(raw)
      if (/Max-Age=0/.test(raw)) jar.delete(name)
      else jar.set(name, value)
    },
    createElement: () => ({ setAttribute() {} }),
    head: { appendChild: (el) => scripts.push(el.src) },
  }
  globalThis.window = window // the host check reads the page's own window
  const engine = createConsentEngine({
    version: 2,
    loaders: [googleAnalyticsLoader({ measurementId: ID, host: address.host, onLoaded: (g) => (gtag = g) })],
    environment: () => ({ window, document, reload: () => reloads++, now: () => Date.now() }),
  })
  engine.start()
  const sent = (command) => (window.dataLayer ?? []).map((e) => Array.from(e)).filter((e) => e[0] === command)
  return { engine, window, jar, scripts, sent, reloads: () => reloads, gtag: () => gtag }
}

afterEach(() => {
  delete globalThis.window
})

test('before a choice: no Google script, no config, everything denied', () => {
  const page = openPage(address.host)
  assert.equal(page.engine.getState().status, 'undecided')
  assert.deepEqual(page.scripts, [])
  assert.deepEqual(page.sent('config'), [])
  assert.equal(page.gtag(), null)
  assert.equal(page.sent('consent')[0][1], 'default')
  assert.ok(Object.values(page.sent('consent')[0][2]).every((v) => v === 'denied'))
})

test('after Accept: loads once, with analytics granted first and advertising still denied', () => {
  const page = openPage(address.host)
  page.engine.acceptAll()
  page.engine.acceptAll()
  assert.deepEqual(page.scripts, [SCRIPT])
  // One config, which counts the first page. Loading adds no page view of ours.
  assert.deepEqual(page.sent('config'), [['config', ID]])
  assert.deepEqual(page.sent('event'), [])
  page.gtag()('event', 'page_view', { page_location: 'https://shilp-sutra.com/components' })
  assert.equal(page.sent('event').length, 1)
  const granted = page.sent('consent').find((e) => e[1] === 'update')[2]
  assert.deepEqual(granted, {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  })
  const order = page.window.dataLayer.map((e) => Array.from(e).slice(0, 2).join(' '))
  assert.ok(order.indexOf('consent update') < order.indexOf(`config ${ID}`))
})

test('after Accept: the next page load starts it without asking', () => {
  const first = openPage(address.host)
  first.engine.acceptAll()
  assert.deepEqual(openPage(address.host, first.jar).scripts, [SCRIPT])
})

test('after Decline: nothing loads, on this page or the next', () => {
  const first = openPage(address.host)
  first.engine.rejectAll()
  assert.deepEqual(first.scripts, [])
  assert.equal(first.reloads(), 0)
  const next = openPage(address.host, first.jar)
  assert.equal(next.engine.getState().status, 'decided')
  assert.deepEqual(next.scripts, [])
})

test('taking consent back: Google is switched off, its cookies go, the page reloads and stays without it', () => {
  const page = openPage(address.host)
  page.engine.acceptAll()
  page.jar.set('_ga', 'GA1.1.1.1').set('_ga_TEST123456', 'GS2.1.1')
  page.engine.rejectAll()
  assert.equal(page.window[`ga-disable-${ID}`], true)
  assert.deepEqual([...page.jar.keys()], ['dv_consent'])
  assert.equal(page.reloads(), 1)
  assert.deepEqual(openPage(address.host, page.jar).scripts, [])
})

test('previews, local servers and the redirecting hosts never load it, even after Accept', () => {
  for (const host of ['localhost', '127.0.0.1', 'site.example.workers.dev', 'www.shilp-sutra.com', 'shilp-sutra.devalok.in']) {
    const page = openPage(host)
    page.engine.acceptAll()
    assert.deepEqual(page.scripts, [], host)
  }
})
