// The Worker's entry: the other hosts redirect, everything else is the site.
// The site itself is OpenNext's generated worker, which exists after
// `opennextjs-cloudflare build`.
import site from './.open-next/worker.js'
import { redirectToMainHost } from './lib/host-redirect.mjs'

export default {
  fetch(request, env, ctx) {
    return redirectToMainHost(request) ?? site.fetch(request, env, ctx)
  },
}
