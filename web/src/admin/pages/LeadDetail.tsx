import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Icon from '../../components/Icon'
import { inr } from '../../lib/api'
import { useSettings, waHref } from '../../lib/settings'
import { adminApi, fmtDateTime, LEAD_STATUSES, moveTypeLabel, sizeLabel, statusLabel, type Lead, type LeadStatus } from '../adminApi'
import { CallbackTag, PageHeader, StatusBadge } from '../ui'

/** Plain-language meaning of each status, shown under the picker for new staff. */
const STATUS_HELP: Record<LeadStatus, string> = {
  new: 'Not called yet.',
  contacted: 'We have spoken to the customer.',
  surveyed: 'Items checked in person or by video; quote being prepared or sent.',
  booked: 'Customer has confirmed the move. Add the final price.',
  completed: 'Move done and paid.',
  lost: 'Customer chose not to book (or could not be reached).',
}

export default function LeadDetail() {
  const site = useSettings()
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [lead, setLead] = useState<Lead | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<LeadStatus>('new')
  const [notes, setNotes] = useState('')
  const [price, setPrice] = useState('')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    adminApi
      .lead(id)
      .then((l) => {
        setLead(l)
        setStatus(l.status)
        setNotes(l.admin_notes ?? '')
        setPrice(l.final_price ? String(l.final_price) : '')
      })
      .catch((e: Error) => setError(e.message))
  }, [id])

  if (error) return <p className="adm-alert adm-alert--error">{error}</p>
  if (!lead) return <div className="adm-skel" />

  const dirty = status !== lead.status || notes !== (lead.admin_notes ?? '') || price !== (lead.final_price ? String(lead.final_price) : '')

  async function save() {
    if (!lead) return
    setSaving(true)
    setSaved(false)
    try {
      const updated = await adminApi.updateLead(lead.id, {
        status,
        admin_notes: notes || null,
        final_price: price ? Number(price) : null,
      })
      setLead(updated)
      setSaved(true)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setSaving(false)
    }
  }

  async function remove() {
    if (!lead || !window.confirm(`Delete lead ${lead.reference}? This cannot be undone.`)) return
    await adminApi.deleteLead(lead.id)
    navigate('/admin/leads', { replace: true })
  }

  const phone10 = lead.phone.slice(-10)
  const rows: [string, React.ReactNode][] = [
    ['Reference', <code key="r">{lead.reference}</code>],
    ['Phone', <a key="p" href={`tel:+91${phone10}`}>{lead.phone}</a>],
    ['Callback', <CallbackTag key="cb" lead={lead} />],
    ['Move type', moveTypeLabel[lead.move_type] ?? lead.move_type],
    ['Size', lead.house_size ? sizeLabel[lead.house_size] ?? lead.house_size : '—'],
    ['From', lead.from_location],
    ['To', lead.to_location],
    ['Distance', lead.distance_km ? `${lead.distance_km} km` : '—'],
    ['Vehicle transport', lead.needs_vehicle_transport ? 'Yes' : 'No'],
    ['Storage', lead.needs_storage ? 'Yes' : 'No'],
    ['Rough guide (not a quote)', lead.estimate_min ? `${inr(lead.estimate_min)} – ${inr(lead.estimate_max ?? lead.estimate_min)}` : '—'],
    ['Source', lead.source ?? '—'],
    ['Received', fmtDateTime(lead.created_at)],
    ['First contacted', lead.contacted_at ? fmtDateTime(lead.contacted_at) : 'Not yet'],
  ]

  return (
    <>
      <Link to="/admin/leads" className="adm-back">
        ← All leads
      </Link>
      <PageHeader
        title={lead.name}
        sub={`${lead.from_location} → ${lead.to_location}`}
        actions={
          <>
            <a className="adm-btn adm-btn--ghost" href={`tel:+91${phone10}`}>
              <Icon name="phone" size={16} /> Call
            </a>
            <a
              className="adm-btn adm-btn--wa"
              href={waHref(`91${phone10}`, `Hi ${lead.name}, this is ${site.name} regarding your moving enquiry (${lead.reference}).`)}
              target="_blank"
              rel="noreferrer"
            >
              <Icon name="whatsapp" size={16} /> WhatsApp
            </a>
          </>
        }
      />

      <div className="adm-detail">
        <section className="adm-panel">
          <div className="adm-panel__head">
            <h2>Move details</h2>
            <StatusBadge status={lead.status} />
          </div>
          <dl className="adm-dl">
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          {/* Always shown, so the team knows to ask about items when it is empty. */}
          <div className={`adm-note ${lead.notes ? '' : 'adm-note--empty'}`}>
            <strong>Items to move / customer's note</strong>
            <p>{lead.notes || 'Not provided - ask the customer on the call.'}</p>
          </div>
        </section>

        <section className="adm-panel adm-detail__side">
          <h2>Follow-up</h2>
          <label className="adm-field">
            <span>Status</span>
            <div className="adm-status-pick">
              {LEAD_STATUSES.map((s) => (
                <button key={s} type="button" className={`adm-chip adm-chip--${s} ${status === s ? 'is-active' : ''}`} onClick={() => setStatus(s)}>
                  {statusLabel[s]}
                </button>
              ))}
            </div>
            <small className="adm-muted">{STATUS_HELP[status]}</small>
          </label>
          <label className="adm-field">
            <span>Final price (₹)</span>
            <input type="number" min={0} className="adm-input" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="After survey" />
          </label>
          <label className="adm-field">
            <span>Internal notes</span>
            <textarea className="adm-input" rows={6} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Call notes, survey time, items, objections…" />
          </label>
          {saved && !dirty && <p className="adm-alert adm-alert--ok">Saved.</p>}
          <button className="adm-btn adm-btn--primary adm-btn--block" onClick={save} disabled={!dirty || saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </button>
          <button className="adm-btn adm-btn--danger-link" onClick={remove}>
            Delete lead
          </button>
          {lead.ip && <p className="adm-muted adm-small">Submitted from IP {lead.ip}</p>}
        </section>
      </div>
    </>
  )
}
