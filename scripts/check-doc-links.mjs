#!/usr/bin/env node
/**
 * Every relative link between the docs in packages/core/docs must lead somewhere:
 * to a file, to a heading in it, and, from a doc that is a page on the site, to
 * a doc that is a page too. The site turns these links into page addresses
 * (apps/site/lib/doc-links.ts).
 *
 *   node scripts/check-doc-links.mjs
 */
import { existsSync, globSync, readFileSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'

const DOCS = resolve(import.meta.dirname, '..', 'packages', 'core', 'docs')
const COMPONENT = /^components\/(?:ui|composed|shell|ai)\/(?!_)[\w-]+\.md$/

/** A recipe is a page only when the site lists it. */
const registry = readFileSync(resolve(import.meta.dirname, '..', 'apps', 'site', 'lib', 'docs-registry.ts'), 'utf8')
const listed = registry.match(/const DOC_META[\s\S]*?\n}/)?.[0] ?? ''
const recipes = new Set([...listed.matchAll(/^  '?([\w-]+)'?: \{/gm)].map(([, slug]) => `recipes/${slug}.md`))
if (recipes.size === 0) throw new Error('check-doc-links: no pages found in DOC_META of apps/site/lib/docs-registry.ts')

const withoutCode = (text) => text.replace(/^```[\s\S]*?^```/gm, '')
/** Must match slugify in apps/site/lib/doc-sections.ts. */
const slugify = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
/** The site makes no page for a part that cannot be imported (isInternal in apps/site/lib/component-registry.ts). */
const isPage = (file, text) =>
  recipes.has(file) || (COMPONENT.test(file) && !/^# .*\(Internal\)|^> Internal sub-component/m.test(text))

const problems = []
let links = 0
for (const file of globSync('{components,recipes}/**/*.md', { cwd: DOCS })) {
  const text = readFileSync(join(DOCS, file), 'utf8')
  for (const [, path, hash] of withoutCode(text).matchAll(/\]\((\.{1,2}\/[^)\s#]+)(?:#([^)\s]*))?\)/g)) {
    links++
    const target = resolve(DOCS, dirname(file), path)
    const name = relative(DOCS, target)
    if (!existsSync(target)) {
      problems.push(`${file}: ${path} does not exist`)
      continue
    }
    const targetText = readFileSync(target, 'utf8')
    if (isPage(file, text) && !isPage(name, targetText)) problems.push(`${file}: ${path} is not a page on the site`)
    if (hash && ![...withoutCode(targetText).matchAll(/^#{2,3} (.+)$/gm)].some(([, h]) => slugify(h) === hash)) {
      problems.push(`${file}: ${path} has no heading #${hash}`)
    }
  }
}

if (problems.length > 0) {
  console.error(`check-doc-links: ${problems.length} broken\n${problems.map((p) => `  ${p}`).join('\n')}`)
  process.exit(1)
}
console.log(`check-doc-links: ${links} links, all lead to a page or a file`)
