'use client'

import {
  AreaChart,
  BarChart,
  GaugeChart,
  LineChart,
  PieChart,
  RadarChart,
  Sparkline,
} from '@devalok/shilp-sutra/ui/charts'

const HOURS = [
  { month: 'Jan', design: 120, build: 80 },
  { month: 'Feb', design: 140, build: 110 },
  { month: 'Mar', design: 100, build: 160 },
  { month: 'Apr', design: 90, build: 190 },
  { month: 'May', design: 130, build: 170 },
]
const SERIES = [
  { key: 'design', label: 'Design' },
  { key: 'build', label: 'Build' },
]

export function ChartsHero() {
  return (
    <BarChart
      className="w-full"
      data={HOURS}
      xKey="month"
      yKey={['design', 'build']}
      seriesLabels={['Design', 'Build']}
      grouped
      showLegend
      height={280}
      ariaLabel="Hours on design and build, January to May"
    />
  )
}

export function ChartsVariants() {
  return (
    <div className="grid grid-cols-1 gap-ds-06 sm:grid-cols-2">
      <Block title="LineChart">
        <LineChart data={HOURS} xKey="month" series={SERIES} showDots height={220} ariaLabel="Hours by month, line" />
      </Block>
      <Block title="AreaChart, stacked">
        <AreaChart data={HOURS} xKey="month" series={SERIES} stacked height={220} ariaLabel="Hours by month, stacked" />
      </Block>
      <Block title='PieChart, variant="donut"'>
        <PieChart
          variant="donut"
          showLegend
          height={220}
          ariaLabel="Hours by type of work"
          data={[
            { label: 'Design', value: 580 },
            { label: 'Build', value: 710 },
            { label: 'Research', value: 210 },
          ]}
        />
      </Block>
      <Block title="RadarChart">
        <RadarChart
          axes={['Speed', 'Access', 'Search', 'Content', 'Design']}
          series={[{ key: 'score', label: 'Score' }]}
          data={[
            { axis: 'Speed', score: 80 },
            { axis: 'Access', score: 92 },
            { axis: 'Search', score: 70 },
            { axis: 'Content', score: 60 },
            { axis: 'Design', score: 88 },
          ]}
          height={280}
          ariaLabel="Site review scores"
        />
      </Block>
      <Block title="GaugeChart">
        <GaugeChart value={72} label="Storage used" valueLabel={(v) => `${Math.round(v)}%`} height={180} />
      </Block>
      <Block title="Sparkline">
        <Sparkline data={[4, 6, 5, 9, 8, 12, 11, 15]} showLastDot aria-label="Weekly signups, rising from 4 to 15" />
        <Sparkline data={[4, 6, 5, 9, 8, 12, 11, 15]} variant="area" aria-label="Weekly signups as an area" />
        <Sparkline data={[4, 6, 5, 9, 8, 12, 11, 15]} variant="bar" aria-label="Weekly signups as bars" />
      </Block>
    </div>
  )
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-ds-03 p-ds-05 rounded-ds-md border border-surface-border-subtle bg-surface-panel">
      <span className="text-ds-xs font-mono text-surface-fg-subtle">{title}</span>
      {children}
    </div>
  )
}
