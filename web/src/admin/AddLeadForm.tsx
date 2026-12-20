import { useState, type FormEvent, type ReactNode } from 'react'
import type { ApiError } from '../lib/api'
import { useSettings } from '../lib/settings'
import { adminApi, LEAD_CHANNELS, LEAD_STATUSES, statusLabel, type Lead, type NewLead } from './adminApi'
import { Modal } from './ui'

const empty: NewLead = {
  name: '',
  phone: '',
  email: '',
  channel: 'Phone call',
  from_location: '',
  to_location: '',
  move_type: 'home',
  house_size: '',
  distance_km: null,
  move_date: '',
  needs_vehicle_transport: false,
  needs_storage: false,
  callback_type: 'now',
  callback_at: '',
  status: 'new',
  notes: '',
  admin_notes: '',
}

/** Modal form for leads that came in by phone, WhatsApp, walk-in, etc. */
export default function AddLeadForm({ onClose, onSaved }: { onClose: () => void; onSaved: (lead: Lead) => void }) {
  const s = useSettings()
  const [f, setF] = useState<NewLead>(empty)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [message, setMessage] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const set = <K extends keyof NewLead>(k: K, v: NewLead[K]) => {
    setF((x) => ({ ...x, [k]: v }))
    if (errors[k as string]) setErrors(({ [k as string]: _, ...rest }) => rest)
  }
  const needsSize = ['home', 'intercity', 'storage'].includes(f.move_type)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMessage(null)
    try {
      const lead = await adminApi.createLead({
        ...f,
        email: f.email || undefined,
        house_size: needsSize ? f.house_size || undefined : undefined,
        distance_km: f.distance_km || undefined,
        move_date: f.move_date || undefined,
        callback_at: f.callback_type === 'scheduled' && f.callback_at ? new Date(f.callback_at).toISOString() : undefined,
        notes: f.notes || undefined,
        admin_notes: f.admin_notes || undefined,
      })
      onSaved(lead)
    } catch (err) {
      const apiErr = err as ApiError
      setErrors(apiErr.fields ?? {})
      setMessage(apiErr.message)
    } finally {
      setSaving(false)
    }
  }

  const err = (k: string) => errors[k]?.[0]

  return (
    <Modal title="Add lead" onClose={onClose}>
      <form onSubmit={submit} className="adm-form" noValidate>
        <p className="adm-muted adm-small" style={{ marginTop: -6 }}>
          For enquiries that came by phone, WhatsApp, walk-in or referral. Fields marked * are required.
        </p>

        <div className="adm-form__row">
          <Field label="Customer name *" error={err('name')}>
            <input value={f.name} onChange={(e) => set('name', e.target.value)} autoFocus />
          </Field>
          <Field label="Mobile *" error={err('phone')}>
            <input value={f.phone} onChange={(e) => set('phone', e.target.value)} inputMode="tel" placeholder="10-digit mobile" />
          </Field>
        </div>

        <div className="adm-form__row">
          <Field label="Came in by *" error={err('channel')}>
            <select value={f.channel} onChange={(e) => set('channel', e.target.value as NewLead['channel'])}>
              {LEAD_CHANNELS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Email" error={err('email')}>
            <input type="email" value={f.email} onChange={(e) => set('email', e.target.value)} />
          </Field>
        </div>

        <div className="adm-form__row">
          <Field label="Moving from *" error={err('from_location')}>
            <input value={f.from_location} onChange={(e) => set('from_location', e.target.value)} placeholder="e.g. Andheri West" />
          </Field>
          <Field label="Moving to *" error={err('to_location')}>
            <input value={f.to_location} onChange={(e) => set('to_location', e.target.value)} placeholder="e.g. Powai or Pune" />
          </Field>
        </div>

        <div className="adm-form__row">
          <Field label="Type of move" error={err('move_type')}>
            <select value={f.move_type} onChange={(e) => set('move_type', e.target.value)}>
              {s.move_types.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </Field>
          {needsSize ? (
            <Field label="Home size (optional)" error={err('house_size')}>
              <select value={f.house_size} onChange={(e) => set('house_size', e.target.value)}>
                <option value="">Not sure / Discuss on call</option>
                {s.house_sizes.filter(h => h.value !== 'office').map((h) => (
                  <option key={h.value} value={h.value}>
                    {h.label}
                  </option>
                ))}
              </select>
            </Field>
          ) : (
            <div />
          )}
        </div>

        <div className="adm-form__row">
          <Field label="Approx. distance (km)" error={err('distance_km')}>
            <input type="number" min={0} value={f.distance_km ?? ''} onChange={(e) => set('distance_km', e.target.value ? Number(e.target.value) : null)} />
          </Field>
          <Field label="Move date" error={err('move_date')}>
            <input type="date" value={f.move_date} onChange={(e) => set('move_date', e.target.value)} />
          </Field>
        </div>

        <div className="adm-checks">
          <label className="adm-inline">
            <input type="checkbox" checked={f.needs_vehicle_transport} onChange={(e) => set('needs_vehicle_transport', e.target.checked)} /> Car / bike too
          </label>
          <label className="adm-inline">
            <input type="checkbox" checked={f.needs_storage} onChange={(e) => set('needs_storage', e.target.checked)} /> Needs storage
          </label>
        </div>

        <div className="adm-form__row">
          <Field label="Callback" error={err('callback_type')}>
            <select value={f.callback_type} onChange={(e) => set('callback_type', e.target.value as NewLead['callback_type'])}>
              <option value="now">Call as soon as possible</option>
              <option value="scheduled">At a set time</option>
            </select>
          </Field>
          {f.callback_type === 'scheduled' ? (
            <Field label="Callback date & time *" error={err('callback_at')}>
              <input type="datetime-local" value={f.callback_at} onChange={(e) => set('callback_at', e.target.value)} />
            </Field>
          ) : (
            <Field label="Status" error={err('status')}>
              <StatusSelect value={f.status} onChange={(v) => set('status', v)} />
            </Field>
          )}
        </div>
        {f.callback_type === 'scheduled' && (
          <div className="adm-form__row">
            <Field label="Status" error={err('status')}>
              <StatusSelect value={f.status} onChange={(v) => set('status', v)} />
            </Field>
            <div />
          </div>
        )}

        <Field label="Customer's requirements" error={err('notes')}>
          <textarea rows={4} maxLength={10000} value={f.notes} onChange={(e) => set('notes', e.target.value)} placeholder={f.move_type === 'office' ? 'Desks, computers, files, special handling, preferred timing…' : 'Items, floor, lift, preferred timing…'} />
        </Field>
        <Field label="Internal notes" error={err('admin_notes')}>
          <textarea rows={2} value={f.admin_notes} onChange={(e) => set('admin_notes', e.target.value)} placeholder="Only visible to your team" />
        </Field>

        {message && !Object.keys(errors).length && <p className="adm-alert adm-alert--error">{message}</p>}

        <div className="adm-form__foot">
          <span />
          <button type="button" className="adm-btn adm-btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="adm-btn adm-btn--primary" disabled={saving}>
            {saving ? 'Saving…' : 'Add lead'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function StatusSelect({ value, onChange }: { value: NewLead['status']; onChange: (v: NewLead['status']) => void }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value as NewLead['status'])}>
      {LEAD_STATUSES.map((st) => (
        <option key={st} value={st}>
          {statusLabel[st]}
        </option>
      ))}
    </select>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="adm-field">
      <span>{label}</span>
      {children}
      {error && <em>{error}</em>}
    </label>
  )
}
