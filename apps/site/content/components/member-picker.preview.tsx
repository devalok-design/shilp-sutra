'use client'

import { useState } from 'react'
import { MemberPicker } from '@devalok/shilp-sutra/composed/member-picker'
import { Button } from '@devalok/shilp-sutra/ui/button'

const MEMBERS = [
  { id: 'asha', name: 'Asha Rao' },
  { id: 'imran', name: 'Imran Khan' },
  { id: 'meera', name: 'Meera Nair' },
  { id: 'tenzin', name: 'Tenzin Dorji' },
]

export function MemberPickerHero() {
  const [ids, setIds] = useState<string[]>(['asha'])
  const toggle = (id: string) =>
    setIds((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]))
  return (
    <MemberPicker members={MEMBERS} selectedIds={ids} onSelect={toggle} multiple>
      <Button variant="soft">{ids.length ? `Assigned: ${ids.length}` : 'Assign people'}</Button>
    </MemberPicker>
  )
}
