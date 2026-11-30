import { Link } from 'react-router-dom'
import Icon from '../../components/Icon'
import { inr } from '../../lib/api'
import { useFetch } from '../../lib/hooks'
import { adminApi, moveTypeLabel, statusLabel, timeAgo } from '../adminApi'
import { CallbackTag, PageHeader, StatusBadge } from '../ui'

export default function Dashboard() {
  const { data, error, loading } = useFetch(adminApi.dashboard)
  const { data: due } = useFetch(() => adminApi.leads({ callback: 'due', page: 1 }).then((p) => ({ ...p, data: p.data.slice(0, 5) })))

  if (error) return <p className="adm-alert adm-alert--error">{error}</p>
  if (loading || !data) return <div className="adm-skel" />

  const { totals, by_status, by_move_type, trend, recent } = data
  const maxTrend = Math.max(1, ...trend.map((t) => t.total))
  const maxStatus = Math.max(1, ...by_status.map((s) => s.total))

  const cards = [
    { label: 'Total leads', value: totals.leads, icon: 'users', to: '/admin/leads' },
    { label: 'New - not called yet', value: totals.new, icon: 'phone', to: '/admin/leads?status=new', highlight: totals.new > 0 },
    { label: 'Leads today', value: totals.today, icon: 'clock' },
    { label: 'Booked moves', value: totals.booked, icon: 'check', sub: `${totals.conversion}% conversion` },
    { label: 'Booked value', value: inr(totals.revenue), icon: 'rupee' },
    { label: 'Unread messages', value: totals.unread_messages, icon: 'mail', to: '/admin/messages', highlight: totals.unread_messages > 0 },
  ]

  return (
    <>
      <PageHeader title="Dashboard" sub="Overview of enquiries and bookings" />

      {/* The job comes first: who to call right now */}
      {due && due.data.length > 0 && (
        <section className="adm-panel adm-callnow">
          <div className="adm-panel__head">
            <h2>Call these customers now</h2>
            {due.total > due.data.length && (
              <Link to="/admin/leads?callback=due" className="adm-link">
                All {due.total} →
              </Link>
            )}
          </div>
          <ul>
            {due.data.map((l) => (
              <li key={l.id}>
                <div>
                  <Link to={`/admin/leads/${l.id}`} className="adm-strong">
                    {l.name}
                  </Link>{' '}
                  <CallbackTag lead={l} />
                  <div className="adm-muted adm-small">
                    {l.from_location} → {l.to_location} · {timeAgo(l.created_at)}
                  </div>
                </div>
                <a className="adm-btn adm-btn--primary" href={`tel:+91${l.phone.slice(-10)}`}>
                  <Icon name="phone" size={16} /> {l.phone}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="adm-cards">
        {cards.map((c) => {
          const body = (
            <>
              <span className="adm-card__icon">
                <Icon name={c.icon} size={20} />
              </span>
              <span className="adm-card__label">{c.label}</span>
              <strong className="adm-card__value">{c.value}</strong>
              {c.sub && <small className="adm-card__sub">{c.sub}</small>}
            </>
          )
          const cls = `adm-card ${c.highlight ? 'adm-card--hl' : ''}`
          return c.to ? (
            <Link key={c.label} to={c.to} className={cls}>
              {body}
            </Link>
          ) : (
            <div key={c.label} className={cls}>
              {body}
            </div>
          )
        })}
      </div>

      <div className="adm-grid-2">
        <section className="adm-panel">
          <h2>Leads - last 14 days</h2>
          <div className="adm-bars" role="img" aria-label="Leads per day for the last 14 days">
            {trend.map((t) => {
              const d = new Date(t.date)
              return (
                <div key={t.date} className="adm-bars__col" title={`${d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}: ${t.total}`}>
                  <span className="adm-bars__val">{t.total || ''}</span>
                  <span className="adm-bars__bar" style={{ height: `${(t.total / maxTrend) * 100}%` }} />
                  <span className="adm-bars__lbl">{d.getDate()}</span>
                </div>
              )
            })}
          </div>
        </section>

        <section className="adm-panel">
          <h2>Pipeline</h2>
          <ul className="adm-funnel">
            {by_status.map((s) => (
              <li key={s.status}>
                <Link to={`/admin/leads?status=${s.status}`}>
                  <span className="adm-funnel__label">{statusLabel[s.status]}</span>
                  <span className="adm-funnel__track">
                    <span className={`adm-funnel__fill adm-fill--${s.status}`} style={{ width: `${(s.total / maxStatus) * 100}%` }} />
                  </span>
                  <strong>{s.total}</strong>
                </Link>
              </li>
            ))}
          </ul>
          {by_move_type.length > 0 && (
            <p className="adm-muted adm-small">
              By type:{' '}
              {by_move_type.map((m) => `${moveTypeLabel[m.move_type] ?? m.move_type} ${m.total}`).join(' · ')}
            </p>
          )}
        </section>
      </div>

      <section className="adm-panel">
        <div className="adm-panel__head">
          <h2>Latest leads</h2>
          <Link to="/admin/leads" className="adm-link">
            View all →
          </Link>
        </div>
        <div className="adm-table-wrap">
          <table className="adm-table">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Route</th>
                <th>Type</th>
                <th>Callback</th>
                <th>Status</th>
                <th>Received</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((r) => (
                <tr key={r.id}>
                  <td>
                    <Link to={`/admin/leads/${r.id}`} className="adm-strong">
                      {r.name}
                    </Link>
                    <div className="adm-muted adm-small">{r.phone}</div>
                  </td>
                  <td>
                    {r.from_location} → {r.to_location}
                  </td>
                  <td>{moveTypeLabel[r.move_type] ?? r.move_type}</td>
                  <td className="adm-nowrap">
                    <CallbackTag lead={r} />
                  </td>
                  <td>
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="adm-muted">{timeAgo(r.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  )
}
