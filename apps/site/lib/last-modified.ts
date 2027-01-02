import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'

const REPO_ROOT = resolve(process.cwd(), '..', '..')
const CONTENT_PATHS = [
  'packages/core/docs/components',
  'packages/core/docs/recipes',
  'apps/site/content',
  'apps/site/app',
]

let cache: Map<string, Date> | null = null

/**
 * Last commit date of every content file, from one `git log`. Build time only:
 * the sitemap is force-static, so the Worker never runs this.
 *
 * A shallow clone knows one commit and would date every file to it, so it
 * returns nothing and the sitemap goes out without dates. deploy-site.yml
 * checks out the full history for this reason.
 */
function commitDates(): Map<string, Date> {
  if (cache) return cache
  const git = (...args: string[]) =>
    execFileSync('git', args, { cwd: REPO_ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })

  const dates = new Map<string, Date>()
  try {
    if (git('rev-parse', '--is-shallow-repository').trim() === 'true') {
      console.warn('[sitemap] shallow clone: no lastmod dates')
      return (cache = dates)
    }
  } catch (error) {
    // A build from a source archive (Dockerfile.opennext) has no repository.
    console.warn('[sitemap] no git history: no lastmod dates', error instanceof Error ? error.message : error)
    return (cache = dates)
  }

  let date: Date | null = null
  for (const line of git('log', '--no-merges', '--no-renames', '--format=@%cI', '--name-only', '--', ...CONTENT_PATHS).split('\n')) {
    if (line.startsWith('@')) date = new Date(line.slice(1))
    // Newest first, so the first date seen for a file is its latest.
    else if (line && date && !dates.has(line)) dates.set(line, date)
  }
  return (cache = dates)
}

/** Newest commit date among these repo-relative files or folders (end a folder with `/`). */
export function lastModified(...paths: string[]): Date | undefined {
  let newest: Date | undefined
  for (const [file, date] of commitDates()) {
    if (!paths.some((p) => (p.endsWith('/') ? file.startsWith(p) : file === p))) continue
    if (!newest || date > newest) newest = date
  }
  return newest
}
