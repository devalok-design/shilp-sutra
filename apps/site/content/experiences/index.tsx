'use client'

import dynamic from 'next/dynamic'
import type { ComponentType } from 'react'
import type { ExperienceSlug } from '@/lib/component-experiences'

// Each page loads only its own code.
const EXPERIENCE: Record<ExperienceSlug, ComponentType> = {
  'data-table': dynamic(() => import('./data-table').then((m) => m.DataTableExperience)),
  'date-picker': dynamic(() => import('./date-picker').then((m) => m.DatePickerExperience)),
  dialog: dynamic(() => import('./dialog').then((m) => m.DialogExperience)),
}

const FRAME: Record<ExperienceSlug, ComponentType> = {
  'data-table': dynamic(() => import('./data-table').then((m) => m.DataTableFrame)),
  'date-picker': dynamic(() => import('./date-picker').then((m) => m.DatePickerFrame)),
  dialog: dynamic(() => import('./dialog').then((m) => m.DialogFrame)),
}

export function Experience({ slug }: { slug: ExperienceSlug }) {
  const Page = EXPERIENCE[slug]
  return <Page />
}

/** The live example alone, for `/frame/<slug>`. */
export function ExperienceFrame({ slug }: { slug: ExperienceSlug }) {
  const Frame = FRAME[slug]
  return <Frame />
}
