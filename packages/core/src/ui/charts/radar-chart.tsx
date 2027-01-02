'use client'

import { curveLinearClosed,lineRadial } from 'd3-shape'
import { motion } from 'framer-motion'
import * as React from 'react'
import { useEffect,useRef, useState } from 'react'

import { motionProps,tweens } from '../lib/motion'
import { cn } from '../lib/utils'
import { useReducedMotion } from './_internal/animation'
import { resolveColor } from './_internal/colors'
import { Legend } from './_internal/legend'
import { ChartTooltip, useChartTooltip } from './_internal/tooltip'

export interface RadarChartProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Data array (one entry per data point / axis) */
  data: Record<string, string | number>[]
  /**
   * Axis labels. Reads best at 3–8; supported up to ~16 — past ~10 labels
   * auto-switch to radial (rotated) orientation and truncate. For very high
   * counts a horizontal bar list is clearer than a radar.
   */
  axes: string[]
  /** Series to plot */
  series: { key: string; label: string; color?: string }[]
  /**
   * Axis-label orientation. `horizontal` (anchored, best ≤8 axes), `radial`
   * (rotated along each spoke, best for many axes), or `auto` (radial past 10).
   * @default 'auto'
   */
  labelMode?: 'auto' | 'horizontal' | 'radial'
  /** Truncate axis labels to N characters (full text stays in the tooltip). Defaults to 16 in radial mode, off otherwise. */
  maxLabelChars?: number
  /** Draw a dashed benchmark/target ring — one value for a uniform target, or one per axis. */
  target?: number | number[]
  /** Called when an axis label or vertex is clicked (drill-down into that dimension). */
  onAxisClick?: (axis: string, index: number) => void
  /** Per-axis descriptions (aligned to `axes`). When set, hovering a label shows the description in a tooltip. */
  axisDescriptions?: string[]
  /** Max value (auto-detect if not set) */
  maxValue?: number
  /** Number of concentric grid rings (default: 5) */
  levels?: number
  /** Fill opacity for the data polygon (default: 0.25) */
  fillOpacity?: number
  /** Show dots at vertices */
  showDots?: boolean
  /** Chart height (default: 300) */
  height?: number
  /** Show tooltip on hover */
  showTooltip?: boolean
  /** Show legend */
  showLegend?: boolean
  /** Animate on mount */
  animate?: boolean
  /** Accessible label for the chart */
  ariaLabel?: string
  className?: string
}

export const RadarChart = React.forwardRef<HTMLDivElement, RadarChartProps>(
  (
    {
      data,
      axes,
      series,
      maxValue: maxValueProp,
      levels = 5,
      fillOpacity = 0.25,
      showDots = false,
      height = 300,
      showTooltip = true,
      showLegend = false,
      animate = true,
      labelMode = 'auto',
      maxLabelChars,
      target,
      onAxisClick,
      axisDescriptions,
      ariaLabel,
      className,
      ...props
    },
    ref,
  ) => {
  const containerRef = useRef<HTMLDivElement>(null)
  const [containerWidth, setContainerWidth] = useState(0)
  const { tooltip, show, hide } = useChartTooltip()
  const reducedMotion = useReducedMotion()
  const shouldAnimate = animate && !reducedMotion

  useEffect(() => {
    if (!containerRef.current) return
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0]
      if (entry) setContainerWidth(entry.contentRect.width)
    })
    observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [])

  // Radar chart is square — use the smaller of width/height
  const svgSize = containerWidth > 0 ? Math.min(containerWidth, height) : height

  // Label layout: past ~10 axes, horizontal labels collide, so switch to
  // radial (rotated along each spoke) and truncate. Margin is derived from the
  // longest displayed label instead of a fixed 40px, so labels never clip.
  const effectiveLabelMode = labelMode === 'auto' ? (axes.length > 10 ? 'radial' : 'horizontal') : labelMode
  const truncLen = maxLabelChars ?? (effectiveLabelMode === 'radial' ? 16 : undefined)
  const displayLabel = (s: string) => (truncLen && s.length > truncLen ? `${s.slice(0, truncLen - 1)}…` : s)
  const longestChars = Math.max(1, ...axes.map((a) => displayLabel(a).length))
  const LABEL_FONT = 11 // ≈ text-body-xs
  const labelPx = longestChars * LABEL_FONT * 0.58
  const labelMargin =
    effectiveLabelMode === 'horizontal'
      ? Math.min(labelPx + 14, svgSize * 0.36)
      : Math.min(labelPx * 0.7 + 18, svgSize * 0.3)
  const radius = Math.max(svgSize / 2 - labelMargin, 48) // leave room for labels

  // Resolve colors for each series
  const colors = series.map((s, i) => resolveColor(s.color, i))

  // Auto-detect maxValue if not provided
  const maxValue =
    maxValueProp ??
    Math.max(
      ...data.flatMap((d) => series.map((s) => Number(d[s.key]) || 0)),
      1,
    )

  // Angle per axis slice
  const angleSlice = (2 * Math.PI) / axes.length

  // D3 radial line generator for the data polygon
  const radarLine = lineRadial<number>()
    .radius((d) => (radius * d) / maxValue)
    .angle((_, i) => i * angleSlice)
    .curve(curveLinearClosed)

  // Convert a data row into an array of values aligned with axes
  const getSeriesValues = (seriesKey: string): number[] =>
    axes.map((_, i) => Number(data[i]?.[seriesKey]) || 0)

  // Optional benchmark/target ring — uniform value or per-axis array.
  const targetValues =
    target == null ? null : axes.map((_, i) => (Array.isArray(target) ? Number(target[i]) || 0 : target))
  const targetPath = targetValues ? radarLine(targetValues) : null

  // Convert polar to cartesian for a given axis index and value
  const polarToXY = (axisIndex: number, value: number) => {
    const angle = angleSlice * axisIndex - Math.PI / 2
    const r = (radius * value) / maxValue
    return {
      x: r * Math.cos(angle),
      y: r * Math.sin(angle),
    }
  }

  return (
    <motion.div
      ref={(node) => {
        (containerRef as React.MutableRefObject<HTMLDivElement | null>).current = node
        if (typeof ref === 'function') ref(node)
        else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node
      }}
      className={cn('relative w-full', className)}
      {...(shouldAnimate
        ? { initial: { opacity: 0, scale: 0.96 }, animate: { opacity: 1, scale: 1 }, transition: tweens.fade }
        : {})}
      {...motionProps(props)}
    >
      {containerWidth > 0 && (
        <>
          <svg
            width={containerWidth}
            height={height}
            // An image hides what is inside it, so clickable labels need a group.
            role={onAxisClick ? 'group' : 'img'}
            aria-label={ariaLabel ?? 'Radar chart'}
          >
            <g transform={`translate(${containerWidth / 2},${height / 2})`}>
              {/* Concentric grid polygons */}
              {Array.from({ length: levels }, (_, i) => {
                const levelRadius = (radius / levels) * (i + 1)
                const points = axes
                  .map((_, j) => {
                    const angle = angleSlice * j - Math.PI / 2
                    return `${levelRadius * Math.cos(angle)},${levelRadius * Math.sin(angle)}`
                  })
                  .join(' ')
                return (
                  <polygon
                    key={`grid-${i}`}
                    points={points}
                    fill="none"
                    stroke="var(--color-surface-border)"
                    strokeDasharray="3,3"
                    strokeWidth={1}
                  />
                )
              })}

              {/* Axis lines from center to outer edge */}
              {axes.map((_, i) => {
                const angle = angleSlice * i - Math.PI / 2
                const x = radius * Math.cos(angle)
                const y = radius * Math.sin(angle)
                return (
                  <line
                    key={`axis-${i}`}
                    x1={0}
                    y1={0}
                    x2={x}
                    y2={y}
                    stroke="var(--color-surface-border)"
                    strokeWidth={1}
                  />
                )
              })}

              {/* Axis labels */}
              {axes.map((label, i) => {
                const angle = angleSlice * i - Math.PI / 2
                const display = displayLabel(label)
                const clickable = !!onAxisClick
                const desc = axisDescriptions?.[i]
                const common = {
                  className: cn(
                    'fill-surface-fg-muted text-body-xs',
                    clickable && 'cursor-pointer hover:fill-surface-fg',
                    !clickable && desc && 'cursor-help hover:fill-surface-fg',
                  ),
                  onClick: clickable ? () => onAxisClick(label, i) : undefined,
                  role: clickable ? 'button' : undefined,
                  tabIndex: clickable ? 0 : undefined,
                  onKeyDown: clickable
                    ? (e: React.KeyboardEvent<SVGTextElement>) => {
                        if (e.key !== 'Enter' && e.key !== ' ') return
                        e.preventDefault()
                        if (!e.repeat) onAxisClick(label, i)
                      }
                    : undefined,
                  onMouseMove: desc
                    ? (e: React.MouseEvent<SVGTextElement>) => {
                        const rect = e.currentTarget.closest('div')?.getBoundingClientRect()
                        show(
                          e.clientX - (rect?.left ?? 0),
                          e.clientY - (rect?.top ?? 0),
                          <div>
                            <div className="font-medium">{label}</div>
                            <div className="max-w-[220px] text-surface-fg-muted">{desc}</div>
                          </div>,
                        )
                      }
                    : undefined,
                  onMouseLeave: desc ? hide : undefined,
                }
                const titleEl = display !== label ? <title>{label}</title> : null

                if (effectiveLabelMode === 'radial') {
                  const labelRadius = radius + 10
                  const x = labelRadius * Math.cos(angle)
                  const y = labelRadius * Math.sin(angle)
                  let deg = (angle * 180) / Math.PI
                  let anchor: 'start' | 'end' = 'start'
                  // Flip labels on the left half so they read upright.
                  if (deg > 90 || deg < -90) {
                    deg += 180
                    anchor = 'end'
                  }
                  return (
                    <text
                      key={`label-${i}`}
                      x={x}
                      y={y}
                      textAnchor={anchor}
                      dominantBaseline="central"
                      transform={`rotate(${deg} ${x} ${y})`}
                      {...common}
                    >
                      {titleEl}
                      {display}
                    </text>
                  )
                }

                const labelRadius = radius + 18
                const x = labelRadius * Math.cos(angle)
                const y = labelRadius * Math.sin(angle)
                let textAnchor: 'start' | 'middle' | 'end' = 'middle'
                if (Math.abs(Math.cos(angle)) > 0.1) {
                  textAnchor = Math.cos(angle) > 0 ? 'start' : 'end'
                }
                return (
                  <text key={`label-${i}`} x={x} y={y} textAnchor={textAnchor} dominantBaseline="central" {...common}>
                    {titleEl}
                    {display}
                  </text>
                )
              })}

              {/* Level value labels on the first axis */}
              {Array.from({ length: levels }, (_, i) => {
                const levelValue = Math.round((maxValue / levels) * (i + 1))
                const levelRadius = (radius / levels) * (i + 1)
                const angle = -Math.PI / 2 // first axis is at top
                const x = levelRadius * Math.cos(angle) + 4
                const y = levelRadius * Math.sin(angle)
                return (
                  <text
                    key={`level-label-${i}`}
                    x={x}
                    y={y}
                    textAnchor="start"
                    dominantBaseline="auto"
                    className="fill-surface-fg-subtle text-body-xs"
                  >
                    {levelValue}
                  </text>
                )
              })}

              {/* Target / benchmark ring */}
              {targetPath && (
                <path
                  d={targetPath}
                  fill="none"
                  stroke="var(--color-accent-9)"
                  strokeWidth={1.5}
                  strokeDasharray="4,3"
                  opacity={0.75}
                />
              )}

              {/* Data polygons — one per series */}
              {series.map((s, seriesIdx) => {
                const values = getSeriesValues(s.key)
                const pathD = radarLine(values)
                if (!pathD) return null

                return (
                  <g key={s.key}>
                    <path
                      d={pathD}
                      fill={colors[seriesIdx]}
                      fillOpacity={fillOpacity}
                      stroke={colors[seriesIdx]}
                      strokeWidth={2}
                      strokeLinejoin="round"
                    />

                    {/* Vertex dots */}
                    {showDots &&
                      values.map((v, i) => {
                        const { x, y } = polarToXY(i, v)
                        return (
                          <circle
                            key={`dot-${s.key}-${i}`}
                            cx={x}
                            cy={y}
                            r={4}
                            fill={colors[seriesIdx]}
                            // knockout, so it has to match the ground the chart sits on.
                            // surface-base is DARKER than a card in dark and drew a halo.
                            stroke="var(--color-surface-panel)"
                            strokeWidth={2}
                            className="transition-opacity"
                          />
                        )
                      })}
                  </g>
                )
              })}

              {/* Invisible hover areas at each vertex for tooltips */}
              {showTooltip &&
                axes.map((axisLabel, i) => {
                  // Place a transparent circle at the outermost series point
                  // for hit detection. Use the max value point for the axis.
                  const angle = angleSlice * i - Math.PI / 2
                  const hitX = radius * Math.cos(angle)
                  const hitY = radius * Math.sin(angle)

                  return (
                    <circle
                      key={`hover-${i}`}
                      cx={hitX}
                      cy={hitY}
                      r={16}
                      fill="transparent"
                      className="cursor-pointer"
                      onClick={onAxisClick ? () => onAxisClick(axisLabel, i) : undefined}
                      onMouseMove={(e) => {
                        const rect = e.currentTarget
                          .closest('div')
                          ?.getBoundingClientRect()
                        show(
                          e.clientX - (rect?.left ?? 0),
                          e.clientY - (rect?.top ?? 0),
                          <div>
                            <div className="font-medium">{axisLabel}</div>
                            {series.map((s, sIdx) => {
                              const val = Number(data[i]?.[s.key]) || 0
                              return (
                                <div
                                  key={s.key}
                                  className="flex items-center gap-ds-02"
                                >
                                  <span
                                    className="inline-block h-2 w-2 rounded-pill"
                                    style={{ backgroundColor: colors[sIdx] }}
                                  />
                                  <span className="text-surface-fg-muted">
                                    {s.label}:
                                  </span>{' '}
                                  {val.toLocaleString()}
                                </div>
                              )
                            })}
                          </div>,
                        )
                      }}
                      onMouseLeave={hide}
                    />
                  )
                })}
            </g>
          </svg>

          {/* Tooltip overlay — for vertex values and/or axis descriptions */}
          {(showTooltip || axisDescriptions) && <ChartTooltip state={tooltip} />}
        </>
      )}

      {/* Legend */}
      {showLegend && (
        <Legend
          items={series.map((s, i) => ({
            label: s.label,
            color: colors[i],
          }))}
          className="mt-ds-04"
        />
      )}
    </motion.div>
  )
  },
)
RadarChart.displayName = 'RadarChart'
