import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import address from '../lib/site-address.json' with { type: 'json' }
import { redirectToMainHost } from '../lib/host-redirect.mjs'

const OLD_HOST = 'shilp-sutra.devalok.in'
const repoRoot = fileURLToPath(new URL('../../..', import.meta.url))
const ask = (url, method = 'GET') => redirectToMainHost(new Request(url, { method }))

test('every other host redirects once, to the same path and query on the main host', () => {
  const paths = [
    ['/', '/'],
    ['/components/button', '/components/button'],
    ['/components/', '/components/'],
    ['/components/button.md', '/components/button.md'],
    ['/r/registry.json', '/r/registry.json'],
    ['/themer/result.json?a=1&b=two%20words&b=3', '/themer/result.json?a=1&b=two%20words&b=3'],
    ['/a%2Fb/%E0%A4%B6', '/a%2Fb/%E0%A4%B6'],
    ['//example.com/x', '//example.com/x'],
    ['/nope', '/nope'],
  ]
  for (const host of address.redirectHosts) {
    for (const scheme of ['https', 'http']) {
      for (const [sent, kept] of paths) {
        const res = ask(`${scheme}://${host}${sent}`)
        assert.equal(res?.status, 301, `${scheme}://${host}${sent}`)
        assert.equal(res.headers.get('location'), `https://shilp-sutra.com${kept}`)
      }
    }
  }
})

test('HEAD gets a 301; other methods get a 308, which keeps the body', () => {
  assert.equal(ask(`https://${OLD_HOST}/`, 'HEAD').status, 301)
  assert.equal(ask(`https://${OLD_HOST}/mcp`, 'POST').status, 308)
  assert.equal(ask(`https://${OLD_HOST}/mcp`, 'OPTIONS').status, 308)
})

test('the main host, previews and local servers are served, not redirected', () => {
  for (const origin of [
    'https://shilp-sutra.com',
    'https://shilp-sutra-site.example.workers.dev',
    'http://localhost:8787',
    'https://not-shilp-sutra.in',
    'https://shilp-sutra.in.example.com',
  ]) {
    assert.equal(ask(`${origin}/components`), null, origin)
  }
})

test('the old address keeps redirecting: published npm versions link to it', () => {
  assert.equal(address.host, 'shilp-sutra.com')
  assert.ok(address.redirectHosts.includes(OLD_HOST))
  assert.ok(!address.redirectHosts.includes(address.host))
})

test('wrangler.jsonc attaches the main host and every redirecting host', () => {
  const config = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8')
  const attached = [...config.matchAll(/"pattern": "([^"]+)", "custom_domain": true/g)].map((m) => m[1])
  assert.deepEqual(attached, [address.host, ...address.redirectHosts])
})

test('nothing current is written with the old address', () => {
  // History and the cookie tests keep it: they are about that host.
  const allowed = [
    /(^|\/)CHANGELOG\.md$/,
    /^docs\/plans\//,
    /^packages\/core\/src\/composed\/consent\/__tests__\//,
    /^apps\/site\/(wrangler\.jsonc|lib\/site-address\.json|lib\/host-redirect\.mjs|tests\/)/,
    /^\.github\/workflows\/deploy-site\.yml$/,
    /^\.changeset\//,
    /^CLAUDE\.md$/,
  ]
  // The second form is how a shields.io badge writes it.
  const files = execFileSync('git', ['grep', '-lE', 'shilp-?-sutra\\.devalok\\.in'], { cwd: repoRoot, encoding: 'utf8' })
    .split('\n')
    .filter((f) => f && !allowed.some((re) => re.test(f)))
  assert.deepEqual(files, [], 'write https://shilp-sutra.com instead')
})
