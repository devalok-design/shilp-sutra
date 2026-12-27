import { Fragment } from 'react'
import { DocLink, Markdown } from '@/components/markdown'
import { splitProps, type PropRow } from '@/lib/doc-sections'

/** Lets a long camelCase name wrap between its words on a phone. */
function breakable(name: string) {
  return name.split(/(?<=[a-z])(?=[A-Z])/).map((word, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {word}
    </Fragment>
  ))
}

/** Plain text with `code` and [links](/docs/customize-brand) in it. */
function inlineMarkdown(text: string) {
  return text.split(/(`[^`]+`|\[[^\]]+\]\([^)\s]+\))/).map((piece, i) => {
    if (i % 2 === 0) return piece
    const link = piece.match(/^\[(.+)\]\((.+)\)$/)
    return link ? (
      <DocLink key={i} href={link[2]}>
        {link[1]}
      </DocLink>
    ) : (
      <code key={i} className="font-mono text-surface-fg">
        {piece.slice(1, -1)}
      </code>
    )
  })
}

function PropsTable({ label, rows }: { label: string; rows: PropRow[] }) {
  const cell = 'px-ds-04 py-ds-03 align-top border-b border-surface-border-subtle group-last:border-b-0'
  const head = 'px-ds-04 py-ds-03 text-left font-medium text-surface-fg border-b border-surface-border'
  return (
    <div className="my-ds-05 rounded-control border border-surface-border">
      <table aria-label={label} className="w-full text-ds-sm">
        <thead>
          <tr>
            <th scope="col" className={head}>Prop</th>
            <th scope="col" className={head}>Type</th>
            {/* A phone has room for two columns; there the default is a line under the type. */}
            <th scope="col" className={`${head} hidden sm:table-cell`}>Default</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name} className="group">
              <th scope="row" className={`${cell} text-left font-normal`}>
                <code className="font-mono font-medium text-surface-fg">{breakable(row.name)}</code>
                {row.required && <span className="block text-surface-fg-muted">Required</span>}
              </th>
              <td className={`${cell} text-surface-fg-muted`}>
                <code className="font-mono text-surface-fg wrap-anywhere">{row.type}</code>
                {row.note && <p className="mt-ds-02 wrap-anywhere">{inlineMarkdown(row.note)}</p>}
                {row.default !== undefined && (
                  <p className="mt-ds-02 sm:hidden">
                    Default: <code className="font-mono text-surface-fg wrap-anywhere">{row.default}</code>
                  </p>
                )}
              </td>
              <td className={`${cell} hidden sm:table-cell`}>
                {row.default === undefined ? (
                  // The docs give no default. That is not the same as "there is none".
                  <>
                    <span aria-hidden className="text-surface-fg-subtle">–</span>
                    <span className="sr-only">Not given</span>
                  </>
                ) : (
                  // Not wrap-anywhere: the column would shrink and split "semibold" in two.
                  <code className="font-mono text-surface-fg wrap-break-word">{row.default}</code>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** The `## Props` section of a component page: each list of props as a table, prose as it is. */
export function PropsSection({ body, defaults, name }: { body: string; defaults: string; name: string }) {
  return (
    <>
      <Markdown source="## Props" />
      {splitProps(body, defaults).map((segment, i) =>
        segment.kind === 'markdown' ? (
          <Markdown key={i} source={segment.source} />
        ) : (
          <Fragment key={i}>
            {segment.rows.length > 0 && <PropsTable label={`${segment.part ?? name} props`} rows={segment.rows} />}
            {segment.extra.map((line) => (
              <Markdown key={line} source={line} />
            ))}
          </Fragment>
        ),
      )}
    </>
  )
}
