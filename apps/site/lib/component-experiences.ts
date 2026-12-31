import type { Section } from './doc-sections'

/**
 * Components whose page is shaped by what the component is for. The experience
 * takes the place of the Preview and Variants sections; the title, the props and
 * the reference around it are the same on every page. The parts themselves are
 * in content/experiences, one file for each component.
 */
const EXPERIENCES = {
  'data-table': [
    { id: 'preview', label: 'Try it' },
    { id: 'which-one', label: 'What people do with it' },
    { id: 'server', label: 'When the rows are on a server' },
  ],
  'date-picker': [
    { id: 'preview', label: 'Try it' },
    { id: 'which-one', label: 'Which one to use' },
    { id: 'states', label: 'In a form' },
    { id: 'keyboard', label: 'Try the keyboard' },
  ],
  dialog: [
    { id: 'preview', label: 'Try it' },
    { id: 'ways-out', label: 'Every way out' },
    { id: 'which-one', label: 'Which one to use' },
  ],
} satisfies Record<string, Section[]>

export type ExperienceSlug = keyof typeof EXPERIENCES

export const EXPERIENCE_SLUGS = Object.keys(EXPERIENCES) as ExperienceSlug[]

export function isExperienceSlug(slug: string): slug is ExperienceSlug {
  return slug in EXPERIENCES
}

export function experienceSections(slug: ExperienceSlug): Section[] {
  return EXPERIENCES[slug]
}
