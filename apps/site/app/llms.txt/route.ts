import { getRegistry } from '@/lib/component-registry'
import { getAllBlocks } from '@/lib/blocks-registry'
import { getAllShowcases } from '@/lib/showcase-registry'
import { getAllDocSlugs, getCategoryLabel, getDocMeta } from '@/lib/docs-registry'
import { SHILP_SUTRA_MINOR } from '@/lib/version'

const SITE_URL = 'https://shilp-sutra.devalok.in'

/**
 * /llms.txt: the index AI agents and answer engines read (llmstxt.org).
 *
 * Built at BUILD time and served from the prerendered output, like the
 * component and doc pages: the registries read markdown with `fs`, which does
 * not exist on workerd (see open-next.config.ts). No `revalidate`, so it is
 * never re-rendered on the Worker.
 *
 * Copy rule: every sentence here is text the site already publishes (page
 * metadata, the /agents resource cards, registry titles and descriptions).
 * Nothing is written for this file. Wording changes belong to the studio's
 * copywriter and go in the source they are copied from.
 */
export const dynamic = 'force-static'

// Same text as metadata.description in app/layout.tsx.
const SITE_DESCRIPTION = `Your brand. Every component. Out of the box. A React design system from Devalok. Tailwind 4, OKLCH tokens, 120+ components. Public beta v${SHILP_SUTRA_MINOR}.`

export async function GET() {
  const components = await getRegistry()
  const blocks = getAllBlocks()
  const showcases = getAllShowcases()

  const docs = getAllDocSlugs().flatMap((slug) => {
    const meta = getDocMeta(slug)
    return meta ? [`- [${meta.title}](${SITE_URL}/docs/${slug}): ${getCategoryLabel(meta.category)}`] : []
  })

  const lines = [
    '# shilp-sutra',
    '',
    '<!-- Descriptions in this file are placeholders, copied from text the site already publishes. Arundhati (Devalok copy) will rewrite them; do not treat them as final copy. -->',
    '',
    `> ${SITE_DESCRIPTION}`,
    '',
    '## For AI agents',
    // Titles and bodies from the resource cards on app/agents/page.tsx.
    `- [For AI editors](${SITE_URL}/agents): Claude Code, Cursor, Codex, Aider. Install the shilp-sutra Agent Skill once and the library lives inside your editor. Current shape, current props, current gotchas. Built on the agentskills.io standard.`,
    `- [Hosted MCP](${SITE_URL}/mcp): Live Model Context Protocol server. Your agent queries the current component APIs, tokens, and upgrade guidance on demand, over MCP, with no files to sync.`,
    '- [llms.txt](https://raw.githubusercontent.com/devalok-design/shilp-sutra/main/packages/core/llms.txt): The router index. Setup playbook, peer-dep matrix, breaking changes, design rules, and pointers into per-component docs. Inject this into any chat.',
    '- [Agent Skill](https://github.com/devalok-design/shilp-sutra/tree/main/skills/shilp-sutra): Anthropic-format installable skill. Ships every setup playbook, component reference, theming guide, and troubleshoot tree.',
    '- [AGENTS.md](https://github.com/devalok-design/shilp-sutra/blob/main/AGENTS.md): Agent contract at the repo root. The rules every coding agent should follow when working on shilp-sutra or a consumer of it.',
    '',
    '## Docs',
    `- [Docs](${SITE_URL}/docs): Pick your framework and get going. Setup recipes for Next.js, Vite, Astro, Remix, TanStack Start. Plus theming, server components, troubleshoot.`,
    ...docs,
    '',
    '## Components',
    `- [Components](${SITE_URL}/components): ${components.length} accessible React components from shilp-sutra. UI primitives, composed patterns, app shell. Builder-ready, brand-aware, RSC-safe per import.`,
    ...components.map((c) => `- [${c.name}](${SITE_URL}/components/${c.slug}): \`${c.importPath}\``),
    '',
    '## Blocks',
    ...blocks.map((b) => `- [${b.title}](${SITE_URL}/blocks/${b.slug}): ${b.description}`),
    '',
    '## Optional',
    `- [Theming](${SITE_URL}/theming): Build your own brand on shilp-sutra. Pick an archetype, paste your brand color, take a wizard, or dial OKLCH by hand — one page, one live preview, install + CSS to paste.`,
    `- [Showcase](${SITE_URL}/showcase): Full pages you can copy and ship, plus the same shilp-sutra library shown across six different industry brands: SaaS, fintech, D2C, healthcare, editorial, and studio.`,
    ...showcases.map((s) => `- [${s.product}](${SITE_URL}/showcase/${s.slug}): ${s.tagline}`),
    `- [Figma Make kit](${SITE_URL}/figma-make): Generate apps in Figma Make against the production shilp-sutra design system. Register the npm package as a Make kit, paste twenty-six guideline files, and ship prototypes that match the same conventions as production code.`,
    '- [npm package](https://www.npmjs.com/package/@devalok/shilp-sutra): `@devalok/shilp-sutra`',
    '- [GitHub](https://github.com/devalok-design/shilp-sutra)',
    '',
  ]

  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
