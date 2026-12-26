'use client'

import { useState } from 'react'
import { FilterBar, FilterMultiSelect, FilterSelect } from '@devalok/shilp-sutra/composed/filter-bar'

export function FilterBarHero() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('active')
  const [owners, setOwners] = useState<string[]>([])
  return (
    <FilterBar
      searchValue={search}
      onSearchChange={setSearch}
      searchPlaceholder="Search projects"
      onClearAll={() => {
        setSearch('')
        setStatus('')
        setOwners([])
      }}
    >
      <FilterSelect
        label="Status"
        value={status}
        onValueChange={setStatus}
        options={[
          { value: 'active', label: 'Active' },
          { value: 'paused', label: 'Paused' },
          { value: 'done', label: 'Done' },
        ]}
      />
      <FilterMultiSelect
        label="Owner"
        value={owners}
        onValueChange={setOwners}
        options={[
          { value: 'asha', label: 'Asha' },
          { value: 'imran', label: 'Imran' },
          { value: 'meera', label: 'Meera' },
        ]}
      />
    </FilterBar>
  )
}
