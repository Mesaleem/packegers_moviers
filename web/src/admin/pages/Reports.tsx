import { useEffect, useMemo, useState, type ReactNode } from 'react'
import Icon from '../../components/Icon'
import { inr } from '../../lib/api'
import { adminApi, moveTypeLabel, sizeLabel, statusLabel, type CountRow, type Kpis, type Report, type ReportPeriod } from '../adminApi'
import { PageHeader } from '../ui'

const PERIODS: { value: ReportPeriod; label: string }[] = [
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' },
  { value: 'last30', label: 'Last 30 days' },
  { value: 'last90', label: 'Last 90 days' },
  { value: 'year', label: 'This year' },
  { value: 'custom', label: 'Custom' },
]

const today = () => new Date().toISOString().slice(0, 10)
const monthAgo = () => new Date(Date.now() - 29 * 864e5).toISOString().slice(0, 10)

const fmtMinutes = (m: number | null) => {
  if (m === null) return '—'
  if (m < 60) return `${m} min`
  if (m < 1440) return `${(m / 60).toFixed(1)} h`
  return `${(m / 1440).toFixed(1)} days`
}
const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const pct = (n: number, total: number) => (total ? Math.round((n / total) * 1000) / 10 : 0)

export default function Reports() {
  const [period, setPeriod] = useState<ReportPeriod>('month')
  const [from, setFrom] = useState(monthAgo())
  const [to, setTo] = useState(today())
  const [report, setReport] = useState<Report | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (period === 'custom' && (!from || !to || from > to)) return
    let alive = true
    setLoading(true)
    setError(null)
    adminApi
      .report(period, from, to)
      .then((r) => alive && setReport(r))
      .catch((e: Error) => alive && setError(e.message))
      .finally(() => alive && setLoading(false))
    return () => {
      alive = false
    }
  }, [period, from, to])

  return (
    <>
      <PageHeader
        title="Reports"
        sub={report ? `${report.period.label}: ${fmtDate(report.period.from)} – ${fmtDate(report.period.to)} · compared with ${fmtDate(report.period.previous.from)} – ${fmtDate(report.period.previous.to)}` : 'Leads, bookings and response times'}
        actions={
          <button className="adm-btn adm-btn--ghost" onClick={() => report && exportCsv(report)} disabled={!report}>
            <Icon name="arrow" size={16} /> Export CSV
          </button>
        }
      />

      {/* Filters: one row above all charts */}
      <div className="rep-filters" role="group" aria-label="Report period">
        <div className="rep-seg">
          {PERIODS.map((p) => (
            <button key={p.value} className={period === p.value ? 'is-active' : ''} aria-pressed={period === p.value} onClick={() => setPeriod(p.value)}>
              {p.label}
            </button>
          ))}
        </div>
        {period === 'custom' && (
          <div className="rep-dates">
            <label>
              From <input type="date" className="adm-input" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
            </label>
            <label>
              To <input type="date" className="adm-input" value={to} min={from} max={today()} onChange={(e) => setTo(e.target.value)} />
            </label>
          </div>
        )}
        {loading && <span className="adm-muted adm-small">Loading…</span>}
      </div>

      {error && <p className="adm-alert adm-alert--error">{error}</p>}
      {!report ? (
        <div className="adm-skel" />
      ) : (
        <div className={loading ? 'rep-dim' : ''}>
          <KpiGrid cur={report.kpis.current} prev={report.kpis.previous} />

          <div className="rep-grid-2">
            <Panel title="Leads received" note={`Per ${report.period.group}`}>
              <BarChart data={report.trend.map((t) => ({ key: t.key, value: t.leads }))} group={report.period.group} format={(v) => `${v} lead${v === 1 ? '' : 's'}`} />
            </Panel>
            <Panel title="Booked value" note="Final price of booked and completed leads, by the date the lead came in">
              <BarChart data={report.trend.map((t) => ({ key: t.key, value: t.value }))} group={report.period.group} format={inr} compact />
            </Panel>
          </div>

          <div className="rep-grid-3">
            <Panel title="Pipeline" note="Where this period's leads are now">
              <BarList rows={report.status.map((r) => ({ ...r, key: statusLabel[r.key as keyof typeof statusLabel] ?? r.key }))} keepOrder />
            </Panel>
            <Panel title="Where leads came from">
              <BarList rows={report.source} />
            </Panel>
            <Panel title="Response time" note="From lead received to first contact">
              <div className="rep-stats">
                <Stat label="Average" value={fmtMinutes(report.response.avg_minutes)} />
                <Stat label="Median" value={fmtMinutes(report.response.median_minutes)} />
                <Stat label="Within 1 hour" value={report.response.within_1h === null ? '—' : `${report.response.within_1h}%`} />
                <Stat label="Within 24 hours" value={report.response.within_24h === null ? '—' : `${report.response.within_24h}%`} />
                <Stat label="Contacted" value={String(report.response.contacted)} />
                <Stat label="Not contacted yet" value={String(report.response.not_contacted)} />
              </div>
            </Panel>
          </div>

          <div className="rep-grid-3">
            <Panel title="Type of move">
              <BarList rows={report.move_type.map((r) => ({ ...r, key: moveTypeLabel[r.key] ?? r.key }))} />
            </Panel>
            <Panel title="Home / office size">
              <BarList rows={report.house_size.map((r) => ({ ...r, key: sizeLabel[r.key] ?? r.key }))} keepOrder />
            </Panel>
            <Panel title="Distance">
              <BarList rows={report.distance} keepOrder />
            </Panel>
          </div>

          <div className="rep-grid-3">
            <Panel title="Top pickup areas">
              <BarList rows={report.top_from} />
            </Panel>
            <Panel title="Top destinations">
              <BarList rows={report.top_to} />
            </Panel>
            <Panel title="Top routes">
              <BarList rows={report.top_routes} />
            </Panel>
          </div>

          <div className="rep-grid-2">
            <Panel title="Busiest days and times" note="Leads received, by weekday and 2-hour slot (India time)">
              <Heatmap grid={report.heatmap} />
            </Panel>
            <Panel title="Callback preference and extras">
              <BarList
                rows={[
                  { key: 'Call me now', count: report.callback.find((c) => c.key === 'now')?.count ?? 0 },
                  { key: 'Scheduled callback', count: report.callback.find((c) => c.key === 'scheduled')?.count ?? 0 },
                ]}
                keepOrder
              />
              <div className="rep-stats" style={{ marginTop: 16 }}>
                <Stat label="Also moving a car / bike" value={`${pct(report.addons.vehicle, report.addons.total)}%`} sub={`${report.addons.vehicle} of ${report.addons.total}`} />
                <Stat label="Need storage" value={`${pct(report.addons.storage, report.addons.total)}%`} sub={`${report.addons.storage} of ${report.addons.total}`} />
              </div>
            </Panel>
          </div>
        </div>
      )}
    </>
  )
}

/* ---------- KPI tiles ---------- */
function KpiGrid({ cur, prev }: { cur: Kpis; prev: Kpis }) {
  const items: { label: string; value: string; delta: ReactNode }[] = [
    { label: 'Leads', value: String(cur.leads), delta: <Delta now={cur.leads} before={prev.leads} /> },
    { label: 'Booked', value: String(cur.booked), delta: <Delta now={cur.booked} before={prev.booked} /> },
    { label: 'Conversion', value: `${cur.conversion}%`, delta: <Delta now={cur.conversion} before={prev.conversion} points /> },
    { label: 'Booked value', value: inr(cur.booked_value), delta: <Delta now={cur.booked_value} before={prev.booked_value} /> },
    { label: 'Average booking', value: cur.avg_booking ? inr(cur.avg_booking) : '—', delta: <Delta now={cur.avg_booking} before={prev.avg_booking} /> },
    { label: 'Lost', value: String(cur.lost), delta: <Delta now={cur.lost} before={prev.lost} lowerIsBetter /> },
    { label: 'Avg. first response', value: fmtMinutes(cur.avg_response_minutes), delta: <Delta now={cur.avg_response_minutes ?? 0} before={prev.avg_response_minutes ?? 0} lowerIsBetter hideIfMissing={cur.avg_response_minutes === null || prev.avg_response_minutes === null} /> },
    { label: 'Contact messages', value: String(cur.messages), delta: <Delta now={cur.messages} before={prev.messages} /> },
  ]
  return (
    <div className="rep-kpis">
      {items.map((k) => (
        <div key={k.label} className="rep-kpi">
          <span className="rep-kpi__label">{k.label}</span>
          <strong className="rep-kpi__value">{k.value}</strong>
          <span className="rep-kpi__delta">{k.delta}</span>
        </div>
      ))}
    </div>
  )
}

function Delta({ now, before, points, lowerIsBetter, hideIfMissing }: { now: number; before: number; points?: boolean; lowerIsBetter?: boolean; hideIfMissing?: boolean }) {
  if (hideIfMissing) return <>No comparison</>
  if (!before && !now) return <>No change</>
  if (!before) return <>New this period</>
  const diff = points ? Math.round((now - before) * 10) / 10 : Math.round(((now - before) / before) * 100)
  if (diff === 0) return <>No change vs previous</>
  const up = diff > 0
  const good = lowerIsBetter ? !up : up
  return (
    <span className={good ? 'rep-up' : 'rep-down'}>
      {up ? '▲' : '▼'} {Math.abs(diff)}
      {points ? ' pts' : '%'} vs previous
    </span>
  )
}

/* ---------- Building blocks ---------- */
function Panel({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className="adm-panel rep-panel">
      <h2>{title}</h2>
      {note && <p className="adm-muted adm-small rep-note">{note}</p>}
      {children}
    </section>
  )
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rep-stat">
      <span>{label}</span>
      <strong>{value}</strong>
      {sub && <small>{sub}</small>}
    </div>
  )
}

/** Horizontal bars, one hue; the numbers are always printed so the list doubles as a table. */
function BarList({ rows, keepOrder }: { rows: CountRow[]; keepOrder?: boolean }) {
  const total = rows.reduce((s, r) => s + r.count, 0)
  const list = keepOrder ? rows : [...rows].sort((a, b) => b.count - a.count)
  const max = Math.max(1, ...list.map((r) => r.count))
  if (!total) return <p className="adm-muted adm-small">No leads in this period.</p>
  return (
    <ul className="rep-bars">
      {list.map((r) => (
        <li key={r.key} title={`${r.key}: ${r.count} (${pct(r.count, total)}%)`}>
          <span className="rep-bars__label">{r.key}</span>
          <span className="rep-bars__track" aria-hidden="true">
            <span className="rep-bars__fill" style={{ width: `${(r.count / max) * 100}%` }} />
          </span>
          <span className="rep-bars__value">
            {r.count} <small>{pct(r.count, total)}%</small>
          </span>
        </li>
      ))}
    </ul>
  )
}

/** Vertical single-series bar chart with gridlines, thinned x labels and a hover tooltip. */
function BarChart({ data, group, format, compact }: { data: { key: string; value: number }[]; group: 'day' | 'week' | 'month'; format: (v: number) => string; compact?: boolean }) {
  const [hover, setHover] = useState<number | null>(null)
  const [asTable, setAsTable] = useState(false)
  const max = Math.max(...data.map((d) => d.value), 0)
  const niceMax = useMemo(() => {
    if (!max) return 1
    const p = Math.pow(10, Math.floor(Math.log10(max)))
    return Math.ceil(max / p) * p
  }, [max])
  const label = (k: string, long = false) => {
    if (group === 'month') return new Date(k + '-01').toLocaleDateString('en-IN', { month: 'short', ...(long ? { year: 'numeric' } : {}) })
    const d = new Date(k)
    if (group === 'week') return (long ? 'Week of ' : '') + d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    return d.toLocaleDateString('en-IN', { day: 'numeric', ...(long || data.length <= 14 ? { month: 'short' } : {}) })
  }
  const every = Math.max(1, Math.ceil(data.length / 12))
  const ticks = [niceMax, niceMax / 2, 0]
  const tickFmt = (v: number) => (compact ? (v >= 100000 ? `₹${(v / 100000).toFixed(v % 100000 ? 1 : 0)}L` : v >= 1000 ? `₹${Math.round(v / 1000)}k` : `₹${v}`) : String(Math.round(v)))

  if (!max) return <p className="adm-muted adm-small">No data in this period.</p>

  return (
    <div>
      <button className="adm-btn adm-btn--link rep-toggle" onClick={() => setAsTable((t) => !t)}>
        {asTable ? 'Show chart' : 'Show as table'}
      </button>
      {asTable ? (
        <div className="adm-table-wrap rep-table">
          <table className="adm-table">
            <thead>
              <tr>
                <th>{group === 'month' ? 'Month' : group === 'week' ? 'Week' : 'Day'}</th>
                <th style={{ textAlign: 'right' }}>Value</th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.key}>
                  <td>{label(d.key, true)}</td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{format(d.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="rep-chart" role="img" aria-label={`Bar chart, highest value ${format(max)}`} onMouseLeave={() => setHover(null)}>
          <div className="rep-chart__y" aria-hidden="true">
            {ticks.map((t) => (
              <span key={t}>{tickFmt(t)}</span>
            ))}
          </div>
          <div className="rep-chart__plot">
            {ticks.map((t) => (
              <span key={t} className="rep-chart__grid" style={{ bottom: `${(t / niceMax) * 100}%` }} />
            ))}
            <div className="rep-chart__bars">
              {data.map((d, i) => (
                <div
                  key={d.key}
                  className={`rep-chart__col ${hover === i ? 'is-hover' : ''}`}
                  onMouseEnter={() => setHover(i)}
                  onFocus={() => setHover(i)}
                  onBlur={() => setHover(null)}
                  tabIndex={0}
                  aria-label={`${label(d.key, true)}: ${format(d.value)}`}
                >
                  <span className="rep-chart__bar" style={{ height: `${(d.value / niceMax) * 100}%` }} />
                  {hover === i && (
                    <span className={`rep-tip ${i > data.length * 0.66 ? 'rep-tip--left' : ''}`}>
                      <b>{label(d.key, true)}</b>
                      {format(d.value)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="rep-chart__x" aria-hidden="true">
            {data.map((d, i) => (
              <span key={d.key}>{i % every === 0 ? label(d.key) : ''}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const SLOTS = ['12a', '2a', '4a', '6a', '8a', '10a', '12p', '2p', '4p', '6p', '8p', '10p']
const slotName = (i: number) => {
  const h = i * 2
  const f = (x: number) => `${x % 12 === 0 ? 12 : x % 12}${x < 12 || x === 24 ? ' am' : ' pm'}`
  return `${f(h)}–${f(h + 2)}`
}

/** Sequential heatmap: one hue, light to dark; every cell has a tooltip with the exact count. */
function Heatmap({ grid }: { grid: number[][] }) {
  const max = Math.max(1, ...grid.flat())
  const total = grid.flat().reduce((a, b) => a + b, 0)
  if (!total) return <p className="adm-muted adm-small">No leads in this period.</p>
  return (
    <div className="adm-table-wrap">
      <table className="rep-heat">
        <thead>
          <tr>
            <th />
            {SLOTS.map((s) => (
              <th key={s} scope="col">
                {s}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.map((row, d) => (
            <tr key={DAYS[d]}>
              <th scope="row">{DAYS[d]}</th>
              {row.map((v, s) => (
                <td key={s} title={`${DAYS[d]} ${slotName(s)}: ${v} lead${v === 1 ? '' : 's'}`} style={{ ['--a' as string]: v ? 0.15 + 0.85 * (v / max) : 0 }}>
                  <span className="sr">{v}</span>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="rep-heat__legend" aria-hidden="true">
        <span>Fewer</span>
        {[0.15, 0.36, 0.57, 0.79, 1].map((a) => (
          <i key={a} style={{ ['--a' as string]: a }} />
        ))}
        <span>More</span>
      </div>
    </div>
  )
}

/* ---------- CSV export of the whole report ---------- */
function exportCsv(r: Report) {
  const rows: (string | number)[][] = []
  const section = (title: string, head: string[], body: (string | number)[][]) => {
    rows.push([title], head, ...body, [])
  }
  const c = r.kpis.current
  const p = r.kpis.previous
  rows.push([`Report: ${r.period.label}`, r.period.from, r.period.to], [`Compared with`, r.period.previous.from, r.period.previous.to], [])
  section('Summary', ['Measure', 'This period', 'Previous period'], [
    ['Leads', c.leads, p.leads],
    ['Booked', c.booked, p.booked],
    ['Conversion %', c.conversion, p.conversion],
    ['Booked value (INR)', c.booked_value, p.booked_value],
    ['Average booking (INR)', c.avg_booking, p.avg_booking],
    ['Lost', c.lost, p.lost],
    ['Avg. first response (minutes)', c.avg_response_minutes ?? '', p.avg_response_minutes ?? ''],
    ['Contact messages', c.messages, p.messages],
  ])
  section(`Trend by ${r.period.group}`, ['Period', 'Leads', 'Booked', 'Booked value (INR)'], r.trend.map((t) => [t.key, t.leads, t.booked, t.value]))
  const list = (title: string, data: CountRow[], map?: (k: string) => string) => section(title, ['Item', 'Leads'], data.map((d) => [map ? map(d.key) : d.key, d.count]))
  list('Pipeline', r.status, (k) => statusLabel[k as keyof typeof statusLabel] ?? k)
  list('Source', r.source)
  list('Type of move', r.move_type, (k) => moveTypeLabel[k] ?? k)
  list('Home / office size', r.house_size, (k) => sizeLabel[k] ?? k)
  list('Distance', r.distance)
  list('Callback preference', r.callback)
  list('Top pickup areas', r.top_from)
  list('Top destinations', r.top_to)
  list('Top routes', r.top_routes)
  section('Response time', ['Measure', 'Value'], [
    ['Average (minutes)', r.response.avg_minutes ?? ''],
    ['Median (minutes)', r.response.median_minutes ?? ''],
    ['Within 1 hour %', r.response.within_1h ?? ''],
    ['Within 24 hours %', r.response.within_24h ?? ''],
    ['Contacted', r.response.contacted],
    ['Not contacted yet', r.response.not_contacted],
  ])
  section('Leads by weekday and time (2-hour slots)', ['Day', ...SLOTS], r.heatmap.map((row, i) => [DAYS[i], ...row]))

  // Prefix cells Excel would treat as formulas (customer-entered areas can start with = + - @).
  const safe = (v: string | number) => {
    const s = String(v)
    return typeof v === 'string' && /^[=+\-@\t\r]/.test(s) ? `'${s}` : s
  }
  const csv = '﻿' + rows.map((row) => row.map((v) => `"${safe(v).replace(/"/g, '""')}"`).join(',')).join('\r\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `report-${r.period.from}-to-${r.period.to}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
