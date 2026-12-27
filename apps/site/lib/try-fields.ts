/** The settings of a live example, and how they are written in a link. */
export type TryValue = string | boolean
export type TryValues = Record<string, TryValue>

export type TryField = {
  key: string
  label: string
  /** Shown only when this is true, such as a setting that one kind of picker has. */
  when?: (values: TryValues) => boolean
} & (
  | { type: 'switch'; default: boolean }
  | { type: 'choice'; default: string; options: { id: string; text: string }[] }
)

export function defaultsOf(fields: TryField[]): TryValues {
  return Object.fromEntries(fields.map((f) => [f.key, f.default]))
}

/** Only what differs from the start, as `kind.range_months.2`. Empty when nothing does. */
export function encodeTry(values: TryValues, fields: TryField[]): string {
  return fields
    .filter((f) => values[f.key] !== f.default && (f.when?.(values) ?? true))
    .map((f) => `${f.key}.${values[f.key]}`)
    .join('_')
}

/** Reads a link. Anything that is not a known setting with a known value is left out. */
export function decodeTry(text: string | null, fields: TryField[]): TryValues {
  const values = defaultsOf(fields)
  for (const pair of (text ?? '').split('_')) {
    const dot = pair.indexOf('.')
    const field = fields.find((f) => f.key === pair.slice(0, dot))
    const value = pair.slice(dot + 1)
    if (field?.type === 'switch' && (value === 'true' || value === 'false')) values[field.key] = value === 'true'
    if (field?.type === 'choice' && field.options.some((o) => o.id === value)) values[field.key] = value
  }
  return values
}
