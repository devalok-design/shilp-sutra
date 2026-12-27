/**
 * Docs registry — reads markdown source from packages/core/docs/recipes/
 * at build/request time. Single source of truth shared with the npm tarball.
 */
import { promises as fs } from 'node:fs'
import { join, resolve } from 'node:path'

const REPO_ROOT = resolve(process.cwd(), '..', '..')
const RECIPES_DIR = join(REPO_ROOT, 'packages', 'core', 'docs', 'recipes')

export type DocPage = {
  slug: string
  title: string
  /** Title in the browser tab and search results, where the page has no context around it. */
  searchTitle: string
  /** One or two sentences for search results and the page's subtitle. */
  description: string
  category: 'install' | 'customize' | 'reference' | 'troubleshoot'
  source: string
}

const DOC_META: Record<string, Omit<DocPage, 'slug' | 'source'>> = {
  'install-next-app-router': {
    title: 'Next.js (App Router)',
    searchTitle: 'Install in Next.js App Router',
    description:
      'Add shilp-sutra to a Next.js App Router project: packages, PostCSS, Tailwind 4 tokens, transpilePackages, and a Providers wrapper for dark mode.',
    category: 'install',
  },
  'install-next-pages': {
    title: 'Next.js (Pages Router)',
    searchTitle: 'Install in Next.js Pages Router',
    description:
      'Add shilp-sutra to a Next.js project that uses the Pages Router: packages, PostCSS, Tailwind 4 tokens, transpilePackages, and providers in _app.tsx.',
    category: 'install',
  },
  'install-vite': {
    title: 'Vite + React',
    searchTitle: 'Install in Vite + React',
    description:
      'Add shilp-sutra to a Vite and React app: packages, the Tailwind 4 Vite plugin, design tokens, a dark mode toggle, and checks that it works.',
    category: 'install',
  },
  'install-astro': {
    title: 'Astro',
    searchTitle: 'Install in Astro',
    description:
      'Add shilp-sutra to an Astro project: Tailwind 4 in astro.config, design tokens, a dark mode toggle, and React components used as islands.',
    category: 'install',
  },
  'install-remix': {
    title: 'Remix',
    searchTitle: 'Install in Remix',
    description:
      'Add shilp-sutra to a Remix v2 project that builds with Vite: packages, Tailwind 4, design tokens, a dark mode toggle, and common mistakes.',
    category: 'install',
  },
  'install-tanstack-start': {
    title: 'TanStack Start',
    searchTitle: 'Install in TanStack Start',
    description:
      'Add shilp-sutra to a TanStack Start project: packages, Tailwind 4 in vite.config.ts, design tokens, a dark mode toggle, and toasts.',
    category: 'install',
  },
  'customize-brand': {
    title: 'Customize brand',
    searchTitle: 'Customize colors, radius and fonts',
    description:
      'Change the accent color, corner shape, fonts and shadows of shilp-sutra with CSS variables, in light and dark mode, without forking the package.',
    category: 'customize',
  },
  'server-components': {
    title: 'Server Components',
    searchTitle: 'React Server Components',
    description:
      'Which shilp-sutra components work in React Server Components, why barrel imports break them, and how to fix the four most common mistakes.',
    category: 'reference',
  },
  troubleshoot: {
    title: 'Troubleshoot',
    searchTitle: 'Troubleshoot setup problems',
    description:
      'Fixes for common shilp-sutra setup problems: missing Tailwind styles, module errors, hydration warnings, dark mode, fonts, and toasts.',
    category: 'troubleshoot',
  },
}

const CATEGORY_LABELS: Record<DocPage['category'], string> = {
  install: 'Install',
  customize: 'Customize',
  reference: 'Reference',
  troubleshoot: 'Troubleshoot',
}

const SLUG_ORDER = Object.keys(DOC_META)

export function getCategoryLabel(c: DocPage['category']): string {
  return CATEGORY_LABELS[c]
}

export async function getDoc(slug: string): Promise<DocPage | null> {
  const meta = DOC_META[slug]
  if (!meta) return null
  try {
    const file = await fs.readFile(join(RECIPES_DIR, `${slug}.md`), 'utf8')
    // The guides link to each other as files, which works on GitHub and in the
    // package. On the site each file is a page: ./install-vite.md#x is /docs/install-vite#x.
    const source = file.replace(/\]\(\.\/([\w-]+)\.md/g, '](/docs/$1')
    return { slug, ...meta, source }
  } catch {
    return null
  }
}

export function getAllDocSlugs(): string[] {
  return [...SLUG_ORDER]
}

export function getDocMeta(slug: string): Omit<DocPage, 'slug' | 'source'> | null {
  return DOC_META[slug] ?? null
}

export function groupedDocs() {
  const groups: Record<DocPage['category'], string[]> = {
    install: [],
    customize: [],
    reference: [],
    troubleshoot: [],
  }
  for (const slug of SLUG_ORDER) {
    const meta = DOC_META[slug]
    if (meta) groups[meta.category].push(slug)
  }
  return groups
}
