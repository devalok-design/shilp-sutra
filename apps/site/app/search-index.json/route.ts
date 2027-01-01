import { getAllBlocks } from '@/lib/blocks-registry'
import { FUNCTION_CATEGORIES } from '@/lib/component-categories'
import { getRegistry } from '@/lib/component-registry'
import { sectionsOf } from '@/lib/doc-sections'
import { getAllDocSlugs, getDoc } from '@/lib/docs-registry'

/** What the header search looks through. Built once, with the pages (see app/llms.txt/route.ts). */
export const dynamic = 'force-static'

export type SearchEntry = {
  group: 'Components' | 'Guides' | 'Blocks' | 'Pages'
  title: string
  href: string
  text: string
  /** Matched, not shown: other ways to write the name, and the section titles. */
  words?: string
}

const PAGES: SearchEntry[] = [
  { group: 'Pages', title: 'Presets', href: '/presets', text: 'Ready-made screens to copy' },
  { group: 'Pages', title: 'Theming', href: '/theming', text: 'Build a theme from your brand color' },
  { group: 'Pages', title: 'Showcase', href: '/showcase', text: 'Full pages in six brands' },
  { group: 'Pages', title: 'For AI editors', href: '/agents', text: 'Set up Claude Code, Cursor or Codex' },
  { group: 'Pages', title: 'Figma Make kit', href: '/figma-make', text: 'Use the library in Figma Make' },
]

export async function GET() {
  const categories = new Map(FUNCTION_CATEGORIES.map((c) => [c.key, c.label]))
  const components = (await getRegistry()).map((c): SearchEntry => ({
    group: 'Components',
    title: c.name,
    href: `/components/${c.slug}`,
    // One sentence: the list shows a line of it, and matches in long texts are noise.
    text: c.summary.split(/(?<=[.!?])\s/)[0],
    words: `${c.slug.replaceAll('-', ' ')} ${categories.get(c.functionCategory) ?? ''}`,
  }))
  const guides = await Promise.all(
    getAllDocSlugs().map(async (slug): Promise<SearchEntry> => {
      const doc = await getDoc(slug)
      if (!doc) throw new Error(`No guide file for ${slug}`)
      return {
        group: 'Guides',
        title: doc.searchTitle,
        href: `/docs/${slug}`,
        text: doc.description,
        words: sectionsOf(doc.source).map((s) => s.label).join(' '),
      }
    }),
  )
  const blocks = getAllBlocks().map((b): SearchEntry => ({
    group: 'Blocks',
    title: b.title,
    href: `/blocks/${b.slug}`,
    text: b.description,
  }))
  return Response.json([...components, ...guides, ...blocks, ...PAGES])
}
