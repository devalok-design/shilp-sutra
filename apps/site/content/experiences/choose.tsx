import type { ReactNode } from 'react'

/** "What do you need?" with an answer and something to press, for components that are easy to mix up. */
export function Choose({ label, rows }: { label: string; rows: { need: string; use: ReactNode; why: ReactNode; action: ReactNode }[] }) {
  return (
    <table aria-label={label} className="w-full text-ds-md">
      <thead className="sr-only sm:not-sr-only">
        <tr className="text-left text-surface-fg">
          <th scope="col" className="py-ds-03 pr-ds-05 font-semibold">You need</th>
          <th scope="col" className="py-ds-03 pr-ds-05 font-semibold">Use</th>
          <th scope="col" className="py-ds-03"><span className="sr-only">Try it</span></th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.need} className="border-t border-surface-border-subtle align-top max-sm:grid max-sm:gap-ds-02 max-sm:py-ds-04">
            <th scope="row" className="text-left font-normal text-surface-fg sm:w-1/3 sm:py-ds-04 sm:pr-ds-05">{r.need}</th>
            <td className="text-surface-fg-muted sm:py-ds-04 sm:pr-ds-05">
              <span className="block font-semibold text-surface-fg">{r.use}</span>
              {r.why}
            </td>
            <td className="max-sm:pt-ds-02 sm:py-ds-04 sm:text-right">{r.action}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function SectionTitle({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-24 text-heading-md text-surface-fg">
      {children}
    </h2>
  )
}
