/** Heading text to a URL fragment, so every section can be linked to. */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export type Section = { id: string; label: string }

/** The `##` headings of a markdown page, in order, without the ones inside code fences. */
export function sectionsOf(source: string): Section[] {
  const out: Section[] = []
  for (const [, title] of source.replace(/^```[\s\S]*?^```/gm, '').matchAll(/^## (.+)$/gm)) {
    const label = title.replace(/[`*]/g, '').trim()
    const id = slugify(label)
    if (!out.some((s) => s.id === id)) out.push({ id, label })
  }
  return out
}

export type PropRow = { name: string; type: string; required: boolean; default?: string; note?: string }

/** Splits on `separator` where it is outside brackets and quotes. */
function splitTopLevel(text: string, separator: string): string[] {
  const parts: string[] = []
  let depth = 0
  let quote = ''
  let start = 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (quote) {
      if (c === quote) quote = ''
    } else if (c === '"' || c === '`' || (c === "'" && !/\w/.test(text[i - 1] ?? ''))) quote = c
    else if ('([{'.includes(c)) depth++
    else if (')]}'.includes(c)) depth--
    else if (depth === 0 && text.startsWith(separator, i)) {
      parts.push(text.slice(start, i))
      start = i + separator.length
    }
  }
  parts.push(text.slice(start))
  return parts.map((p) => p.trim()).filter(Boolean)
}

/** Where the bracket that closes `text` opens, or -1 when the text does not end in one. */
function trailingParenStart(text: string): number {
  if (!text.endsWith(')')) return -1
  let depth = 0
  for (let i = text.length - 1; i >= 0; i--) {
    if (text[i] === ')') depth++
    else if (text[i] === '(' && --depth === 0) return i
  }
  return -1
}

/**
 * One line of a `## Props` list, `name: type (default: X)`, as a table row.
 * Null when the line is something else, such as "(plus standard input attributes)".
 */
export function parsePropLine(line: string): PropRow | null {
  const m = line.trim().match(/^((?:"[^"]+"|'[^']+'|[A-Za-z][\w.-]*)(?:\s*[/,]\s*[A-Za-z][\w.-]*)*)(\?)?:\s*(\S.*)$/)
  if (!m) return null
  const [first, ...rest] = splitTopLevel(m[3], ' — ')
  const row: PropRow = { name: m[1], type: first, required: false }
  const notes: string[] = []

  for (;;) {
    const open = trailingParenStart(row.type)
    const before = open > 0 ? row.type.slice(0, open) : ''
    // `(a) => (b)` and `x: (a, b)` end in a bracket that belongs to the type.
    if (!/\S\s+$/.test(before) || /(?:=>|[:|,&])\s*$/.test(before)) break
    const kept: string[] = []
    for (const part of splitTopLevel(row.type.slice(open + 1, -1), ',')) {
      // `default: true — when false, ...` is a value and then a remark about it.
      const def = part.match(/^default(?::| is)?\s+(?!=)(.+?)(?:(?: — |; |\. )(.+))?$/)
      if (part === 'REQUIRED' || part === 'required') row.required = true
      else if (def && row.default === undefined) {
        row.default = def[1]
        if (def[2]) kept.push(def[2])
      }
      else kept.push(part)
    }
    if (kept.length > 0) notes.unshift(kept.join(', '))
    row.type = before.trim()
  }
  notes.push(...rest)
  if (notes.length > 0) row.note = notes.join('. ')
  return row
}

export type PropsSegment =
  | { kind: 'markdown'; source: string }
  | { kind: 'props'; part: string | null; rows: PropRow[]; extra: string[] }

/** Splits the body of a `## Props` section into prop lists and the prose around them. */
export function splitProps(body: string, defaults: string): PropsSegment[] {
  const out: PropsSegment[] = []
  let part: string | null = null
  // A run of indented lines, which may have blank lines inside it.
  for (const chunk of body.split(/((?:^(?: {4}|\t).*\n?(?:[ \t]*\n(?=(?: {4}|\t)))*)+)/m)) {
    if (!chunk.trim()) continue
    const heading = [...chunk.matchAll(/^###+ (.+)$/gm)].pop()
    if (heading) part = heading[1].trim()
    const lines = chunk.split('\n').filter((l) => l.trim())
    if (!lines.every((l) => /^(?: {4}|\t)/.test(l))) {
      out.push({ kind: 'markdown', source: chunk })
      continue
    }
    const rows: PropRow[] = []
    const extra: string[] = []
    for (const line of lines) {
      const row = parsePropLine(line)
      if (row) rows.push(row)
      else extra.push(line.trim())
    }
    // A list of functions, not props: it stays a code block.
    if (rows.length === 0 && extra.length > 1) out.push({ kind: 'markdown', source: `\n${chunk}` })
    else out.push({ kind: 'props', part, rows, extra })
  }

  // `## Defaults` names no part, so it can fill the table only when there is one.
  const tables = out.filter((s) => s.kind === 'props')
  if (tables.length === 1) {
    for (const [, name, value] of defaults.matchAll(/(\w+)=(\{[^}]*\}|"[^"]*"|'[^']*'|[^,\s]+)/g)) {
      const row = tables[0].rows.find((r) => r.name === name)
      if (row && row.default === undefined && !row.required) row.default = value.replace(/^\{(.*)\}$/, '$1')
    }
  }
  return out
}
