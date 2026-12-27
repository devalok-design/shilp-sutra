# Charts

- Import: @devalok/shilp-sutra/ui/charts
- Server-safe: No
- Category: ui

Area, bar, line, pie, radar and gauge charts plus sparklines, drawn with D3 and colored from the design tokens.

## Exports
BarChart, LineChart, AreaChart, PieChart, RadarChart, GaugeChart, Sparkline, ChartContainer, Legend

## Props

### Shared by BarChart, LineChart, AreaChart, PieChart and RadarChart
    height: number (default: 300)
    showTooltip: boolean (default: true)
    showLegend: boolean (default: false)
    animate: boolean (default: true)
    ariaLabel: string — what the chart shows; the default is only the chart type, e.g. "Bar chart"
    className: string

### BarChart
    data: { [key: string]: string | number | Date }[] (REQUIRED) — one object per bar or group
    xKey: string (REQUIRED) — field for the category
    yKey: string | string[] (REQUIRED) — field or fields for the values
    seriesLabels: string[] — names for the yKey fields, in the same order
    orientation: "vertical" | "horizontal" (default: "vertical")
    grouped: boolean (default: false)
    stacked: boolean (default: false)
    color: ChartColor | ChartColor[] | string | string[]
    barRadius: number
    showGrid: boolean (default: true)
    xLabel: string
    yLabel: string

### LineChart
    data: { [key: string]: string | number | Date }[] (REQUIRED)
    xKey: string (REQUIRED)
    series: Series[] (REQUIRED) — one line each
    curved: boolean (default: false)
    showDots: boolean (default: false)
    dotSize: number
    strokeWidth: number
    showGrid: boolean (default: true)
    xLabel: string
    yLabel: string

### AreaChart
    data: { [key: string]: string | number | Date }[] (REQUIRED)
    xKey: string (REQUIRED)
    series: Series[] (REQUIRED) — one area each
    stacked: boolean (default: false)
    gradient: boolean (default: false)
    curved: boolean (default: false)
    fillOpacity: number
    strokeWidth: number
    showGrid: boolean (default: true)
    xLabel: string
    yLabel: string

### PieChart
    data: { label: string, value: number, color?: string }[] (REQUIRED)
    variant: "pie" | "donut" (default: "pie")
    centerLabel: ReactNode — text in the middle of a donut
    showLabels: boolean (default: false)
    innerRadius: number
    padAngle: number
    cornerRadius: number

### RadarChart
    axes: string[] (REQUIRED) — axis names, in order
    data: Record<string, string | number>[] (REQUIRED) — one object per axis, same order as axes
    series: Series[] (REQUIRED)
    maxValue: number
    levels: number
    target: number | number[]
    showDots: boolean (default: false)
    fillOpacity: number
    labelMode: "auto" | "horizontal" | "radial" (default: "auto")
    maxLabelChars: number
    axisDescriptions: string[]
    onAxisClick: (axis: string, index: number) => void

### GaugeChart
    value: number (REQUIRED)
    min: number
    max: number
    label: string — also the name screen readers use
    valueLabel: string | ((value: number) => string)
    height: number (default: 200)
    color: string
    trackColor: string
    startAngle: number
    endAngle: number
    thickness: number
    animate: boolean (default: true)

### Sparkline
    data: number[] (REQUIRED)
    variant: "line" | "bar" | "area" (default: "line")
    width: number (default: 120)
    height: number (default: 32)
    color: string
    showLastDot: boolean (default: false)
    strokeWidth: number (default: 1.5)
    animate: boolean (default: true)

### ChartContainer (for a chart you draw yourself)
    children: (dimensions: { width: number, height: number, margin: ChartMargin }) => ReactNode (REQUIRED) — SVG content
    height: number (default: 300)
    margin: Partial<ChartMargin>
    ariaLabel: string (default: "Chart")
    ariaDescription: string

### Legend
    items: { label: string, color: string }[] (REQUIRED)
    position: "top" | "bottom" | "left" | "right" (default: "bottom")

Series: { key: string, label: string, color?: string }
ChartColor: "chart-1" to "chart-8"

## Example
```jsx
import { BarChart, LineChart, PieChart } from '@devalok/shilp-sutra/ui/charts'

const hours = [
  { month: 'Jan', design: 120, build: 80 },
  { month: 'Feb', design: 140, build: 110 },
]

<BarChart
  data={hours}
  xKey="month"
  yKey={['design', 'build']}
  seriesLabels={['Design', 'Build']}
  grouped
  showLegend
  ariaLabel="Hours on design and build, January and February"
/>

<LineChart
  data={hours}
  xKey="month"
  series={[{ key: 'design', label: 'Design' }, { key: 'build', label: 'Build' }]}
/>

<PieChart variant="donut" data={[{ label: 'Design', value: 260 }, { label: 'Build', value: 190 }]} />
```

## Composability
- **Charts size themselves.** Each fills the width of its parent and takes `height` in pixels. Use `ChartContainer` only to draw a chart of your own: it measures the width and passes the inner size to a render function.
- **Legends.** Set `showLegend` on a chart. Use `Legend` on its own for a chart you draw yourself.
- **Data shape.** Bar, line and area charts take rows of any shape, and you name the fields with `xKey` and `yKey` or `series`. PieChart takes `{ label, value }`. Sparkline takes plain numbers.
- **Sparkline is the only chart safe to use inline** — it's a minimal 1-line SVG, no axes, no legend. Use it inside StatCard, tables, tight cells. For anything larger, reach for the full chart types.
- **Entrance animations** — all charts use Framer Motion spring-based entry. Animations respect `prefers-reduced-motion`.
- **Accessibility:** Pass `ariaLabel` (GaugeChart uses `label`) and say what the data shows. For dense data, put the same numbers in a table nearby.

## Gotchas
- Barrel-isolated since v0.5.0 — must use `@devalok/shilp-sutra/ui/charts`, NOT the `ui` barrel
- Requires D3 as an optional peer dependency
- Chart components do NOT auto-generate accessible data tables — add one manually for WCAG compliance on complex charts

## Changes
### v0.18.0
- **Changed** All 8 chart types migrated to Framer Motion entrance animations

### v0.5.0
- **Changed** (BREAKING) All chart components removed from `@devalok/shilp-sutra/ui` barrel export. Must use `@devalok/shilp-sutra/ui/charts` import path.

### v0.1.0
- **Added** Initial release
