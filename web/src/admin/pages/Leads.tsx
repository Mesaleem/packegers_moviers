import { useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Icon from '../../components/Icon'
import AddLeadForm from '../AddLeadForm'
import { useSettings, waHref } from '../../lib/settings'
import { inr } from '../../lib/api'
import {
  adminApi,
  fmtDateTime,
  LEAD_STATUSES,
  moveTypeLabel,
  sizeLabel,
  statusLabel,
  type Lead,
  type LeadFilters,
  type Paginated,
} from '../adminApi'
import { CallbackTag, Empty, PageHeader, Pagination, StatusBadge } from '../ui'

export default function Leads() {
  // Filters live in the URL so they survive refresh and the back button.
  const [params, setParams] = useSearchParams()
  const filters: LeadFilters = {
    status: params.get('status') ?? '',
    callback: params.get('callback') ?? '',
    move_type: params.get('move_type') ?? '',
    q: params.get('q') ?? '',
    from: params.get('from') ?? '',
    to: params.get('to') ?? '',
    page: Number(params.get('page') ?? 1),
  }
  const key = params.toString()

  const [page, setPage] = useState<Paginated<Lead> | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState(filters.q ?? '')
  const [exporting, setExporting] = useState(false)
  const [adding, setAdding] = useState(false)
  const navigate = useNavigate()
  const site = useSettings()

  useEffect(() => {
    let alive = true
    setError(null)
    const load = () =>
      adminApi
        .leads(filters)
        .then((p) => alive && setPage(p))
        .catch((e: Error) => alive && setError(e.message))
    load()
    const t = setInterval(load, 30000) // pick up new leads without a refresh
    return () => {
      alive = false
      clearInterval(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])

  // Debounced search box -> URL.
  useEffect(() => {
    const t = setTimeout(() => {
      if ((filters.q ?? '') !== search) update({ q: search })
    }, 350)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search])

  function update(changes: Partial<LeadFilters>) {
    const next = new URLSearchParams(params)
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, String(v)) : next.delete(k)))
    if (!('page' in changes)) next.delete('page')
    setParams(next)
  }

  async function exportCsv() {
    setExporting(true)
    try {
      await adminApi.exportLeads(filters)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setExporting(false)
    }
  }

  const hasFilters = !!(filters.status || filters.callback || filters.move_type || filters.q || filters.from || filters.to)

  return (
    <>
      <PageHeader
        title="Leads"
        sub="Quote requests from the website, plus leads added by your team"
        actions={
          <>
            <button className="adm-btn adm-btn--ghost" onClick={exportCsv} disabled={exporting}>
              <Icon name="arrow" size={16} /> {exporting ? 'Exporting…' : 'Export CSV'}
            </button>
            <button className="adm-btn adm-btn--primary" onClick={() => setAdding(true)}>
              + Add lead
            </button>
          </>
        }
      />
      {adding && (
        <AddLeadForm
          onClose={() => setAdding(false)}
          onSaved={(lead) => {
            setAdding(false)
            navigate(`/admin/leads/${lead.id}`)
          }}
        />
      )}

      <div className="adm-tabs" role="tablist">
        <button
          role="tab"
          aria-selected={!filters.status && !filters.callback}
          className={!filters.status && !filters.callback ? 'is-active' : ''}
          onClick={() => update({ status: '', callback: '' })}
        >
          All
        </button>
        <button
          role="tab"
          aria-selected={filters.callback === 'due'}
          className={`adm-tab--due ${filters.callback === 'due' ? 'is-active' : ''}`}
          onClick={() => update({ status: '', callback: 'due' })}
        >
          Waiting for call
        </button>
        {LEAD_STATUSES.map((s) => (
          <button key={s} role="tab" aria-selected={filters.status === s} className={filters.status === s ? 'is-active' : ''} onClick={() => update({ status: s, callback: '' })}>
            {statusLabel[s]}
          </button>
        ))}
      </div>

      <div className="adm-filters">
        <input
          className="adm-input adm-input--search"
          placeholder="Search name, phone, reference, area…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search leads"
        />
        <select className="adm-input" value={filters.move_type} onChange={(e) => update({ move_type: e.target.value })} aria-label="Move type">
          <option value="">All move types</option>
          {Object.entries(moveTypeLabel).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </select>
        <label className="adm-date">
          From <input type="date" className="adm-input" value={filters.from} onChange={(e) => update({ from: e.target.value })} />
        </label>
        <label className="adm-date">
          To <input type="date" className="adm-input" value={filters.to} onChange={(e) => update({ to: e.target.value })} />
        </label>
        {hasFilters && (
          <button
            className="adm-btn adm-btn--link"
            onClick={() => {
              setSearch('')
              setParams(new URLSearchParams())
            }}
          >
            Clear
          </button>
        )}
      </div>

      {error && <p className="adm-alert adm-alert--error">{error}</p>}

      <section className="adm-panel adm-panel--flush">
        {!page ? (
          <div className="adm-skel" />
        ) : page.data.length === 0 ? (
          <Empty>No leads match these filters.</Empty>
        ) : (
          <div className="adm-table-wrap">
            <table className="adm-table adm-table--hover">
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Move</th>
                  <th>Route</th>
                  <th>Callback</th>
                  <th>Estimate</th>
                  <th>Status</th>
                  <th>Received</th>
                </tr>
              </thead>
              <tbody>
                {page.data.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <Link to={`/admin/leads/${l.id}`} className="adm-strong adm-rowlink">
                        {l.name}
                      </Link>
                      <div className="adm-muted adm-small">
                        <a href={`tel:+91${l.phone.slice(-10)}`}>{l.phone}</a> · {l.reference}
                      </div>
                    </td>
                    <td>
                      {moveTypeLabel[l.move_type] ?? l.move_type}
                      {l.house_size && <div className="adm-muted adm-small">{sizeLabel[l.house_size] ?? l.house_size}</div>}
                    </td>
                    <td>
                      {l.from_location} → {l.to_location}
                      {l.distance_km ? <div className="adm-muted adm-small">{l.distance_km} km</div> : null}
                    </td>
                    <td className="adm-nowrap">
                      <CallbackTag lead={l} />
                    </td>
                    <td className="adm-nowrap">
                      {l.final_price ? (
                        <strong>{inr(l.final_price)}</strong>
                      ) : l.estimate_min ? (
                        <span className="adm-muted">
                          {inr(l.estimate_min)}–{inr(l.estimate_max ?? l.estimate_min)}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td>
                      <StatusBadge status={l.status} />
                    </td>
                    <td className="adm-muted adm-nowrap">{fmtDateTime(l.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {/* Phones: cards with one-tap Call / WhatsApp instead of a wide table */}
        {page && page.data.length > 0 && (
          <ul className="adm-leadcards">
            {page.data.map((l) => {
              const p10 = l.phone.slice(-10)
              return (
                <li key={l.id}>
                  <div className="adm-leadcards__top">
                    <Link to={`/admin/leads/${l.id}`} className="adm-strong">
                      {l.name}
                    </Link>
                    <StatusBadge status={l.status} />
                  </div>
                  <div className="adm-leadcards__meta">
                    <CallbackTag lead={l} />
                    <span className="adm-muted adm-small">{fmtDateTime(l.created_at)}</span>
                  </div>
                  <div className="adm-small">
                    {l.from_location} → {l.to_location} · {moveTypeLabel[l.move_type] ?? l.move_type}
                    {l.house_size ? `, ${sizeLabel[l.house_size] ?? l.house_size}` : ''}
                  </div>
                  <div className="adm-leadcards__actions">
                    <a className="adm-btn adm-btn--primary" href={`tel:+91${p10}`}>
                      <Icon name="phone" size={16} /> Call {l.phone}
                    </a>
                    <a className="adm-btn adm-btn--wa" href={waHref(`91${p10}`, `Hi ${l.name}, this is ${site.name} about your moving enquiry (${l.reference}).`)} target="_blank" rel="noreferrer">
                      <Icon name="whatsapp" size={16} />
                      <span className="sr-only">WhatsApp {l.name}</span>
                    </a>
                    <Link className="adm-btn adm-btn--ghost" to={`/admin/leads/${l.id}`}>
                      Open
                    </Link>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
        {page && <Pagination page={page} onPage={(p) => update({ page: p })} />}
      </section>
    </>
  )
}
