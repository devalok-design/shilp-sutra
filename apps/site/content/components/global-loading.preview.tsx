'use client'

import { useState } from 'react'
import { GlobalLoading } from '@devalok/shilp-sutra/composed/global-loading'
import { Button } from '@devalok/shilp-sutra/ui/button'

export function GlobalLoadingHero() {
  const [loading, setLoading] = useState(false)
  return (
    <>
      <GlobalLoading isLoading={loading} />
      <Button variant="soft" onClick={() => setLoading((on) => !on)}>
        {loading ? 'Stop loading' : 'Show the bar at the top of the page'}
      </Button>
    </>
  )
}
