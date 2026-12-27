const SITE_URL = 'https://shilp-sutra.devalok.in'

/** A page's markdown source. The Link header tells search engines which address is the page. */
export function markdownResponse(source: string, path: string) {
  // Links in the source are for the site; a tool reading the file on its own needs full ones.
  const absolute = source.replace(/\]\(\/(?!\/)/g, `](${SITE_URL}/`)
  return new Response(`${absolute.trimEnd()}\n`, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Link: `<${SITE_URL}${path}>; rel="canonical"`,
    },
  })
}
