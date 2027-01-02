import { posix } from 'node:path'

/**
 * The docs link to each other as files, which works on GitHub and in the npm
 * package. On the site each file is a page: `../../recipes/customize-brand.md#x` is
 * `/docs/customize-brand#x`, and `./card.md` in a component doc is `/components/card`.
 *
 * `file` is the path of `source` inside packages/core/docs. A link to a file
 * that is not a page stays as it is. `scripts/check-doc-links.mjs` keeps those
 * out of the docs that are pages.
 */
export function resolveDocLinks(source: string, file: string): string {
  return source.replace(/\]\((\.{1,2}\/[^)\s#]+)\.md(#[^)\s]*)?\)/g, (link, path: string, hash = '') => {
    const target = posix.join(posix.dirname(file), path)
    const page = target.match(/^(components\/(?:ui|composed|shell|ai)|recipes)\/([\w-]+)$/)
    if (!page) return link
    return `](/${page[1] === 'recipes' ? 'docs' : 'components'}/${page[2]}${hash})`
  })
}
