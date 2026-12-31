import address from './site-address.json' with { type: 'json' }

const REDIRECT_HOSTS = new Set(address.redirectHosts)

/**
 * The permanent redirect for a request on one of the site's other hosts, or
 * null when the request should be served. Path and query are kept as sent.
 *
 * shilp-sutra.devalok.in was the site's address until January 2027. npm versions
 * published before then link to it, so its redirect must never be removed.
 *
 * GET and HEAD get a 301. Anything else gets a 308, which keeps the method and
 * body: an MCP client POSTs to /mcp, and a 301 would turn that into a GET.
 *
 * Browsers keep a permanent redirect for as long as they like, so the
 * cache-control header limits it to an hour. A bad redirect can then be undone.
 *
 * @param {Request} request
 * @returns {Response | null}
 */
export function redirectToMainHost(request) {
  const url = new URL(request.url)
  if (!REDIRECT_HOSTS.has(url.hostname)) return null
  return new Response(null, {
    status: request.method === 'GET' || request.method === 'HEAD' ? 301 : 308,
    headers: {
      location: `https://${address.host}${url.pathname}${url.search}`,
      'cache-control': 'public, max-age=3600',
    },
  })
}
