import type { MetadataRoute } from 'next'

// AI search and assistants, named so the policy reads as deliberate (the
// devalok.in robots.txt pattern).
const AI_CRAWLERS = [
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-SearchBot',
  'Claude-User',
  'PerplexityBot',
  'Perplexity-User',
  'Google-Extended',
  'Applebot-Extended',
  'Amazonbot',
  'FacebookBot',
  'meta-externalagent',
  'CCBot', // allowed again (Founder 2026-12-06)
]

const BLOCKED_CRAWLERS = ['Bytespider']

/**
 * robots.txt. Next 15 routes `/robots.txt` to this export at build time.
 *
 * Public beta — fully crawlable. /api/ is excluded. /_next/ is NOT: it
 * holds the JS and CSS Google must fetch to render the pages, and blocking
 * it hid every page's rendered content (estate SEO study, 27 Nov 2026).
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/'],
      },
      // A crawler that matches a named group ignores the `*` group entirely,
      // so this group repeats its disallow.
      {
        userAgent: AI_CRAWLERS,
        allow: '/',
        disallow: ['/api/'],
      },
      // Bulk-scraping crawlers that feed training sets, not answers: refused.
      {
        userAgent: BLOCKED_CRAWLERS,
        disallow: '/',
      },
    ],
    sitemap: 'https://shilp-sutra.devalok.in/sitemap.xml',
    host: 'https://shilp-sutra.devalok.in',
  }
}
