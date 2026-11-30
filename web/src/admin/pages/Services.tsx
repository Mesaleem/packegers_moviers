import { useEffect, useState, type FormEvent } from 'react'
import Icon from '../../components/Icon'
import { inr, type ApiError } from '../../lib/api'
import { adminApi, type AdminService } from '../adminApi'
import { Empty, Modal, PageHeader, Toggle } from '../ui'

const ICONS = ['home', 'building', 'truck', 'car', 'warehouse', 'globe', 'box', 'shield', 'users']

type Draft = Partial<AdminService> & { highlightsText?: string }

export default function Services() {
  const [items, setItems] = useState<AdminService[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<Draft | null>(null)

  useEffect(() => {
    adminApi.services().then(setItems).catch((e: Error) => setError(e.message))
  }, [])

  const replace = (s: AdminService) =>
    setItems((list) => {
      if (!list) return [s]
      const exists = list.some((x) => x.id === s.id)
      return (exists ? list.map((x) => (x.id === s.id ? s : x)) : [...list, s]).sort((a, b) => a.sort_order - b.sort_order)
    })

  async function toggle(s: AdminService) {
    replace(await adminApi.saveService({ id: s.id, is_active: !s.is_active }))
  }

  async function move(s: AdminService, dir: -1 | 1) {
    if (!items) return
    const i = items.findIndex((x) => x.id === s.id)
    const other = items[i + dir]
    if (!other) return
    const [a, b] = await Promise.all([
      adminApi.saveService({ id: s.id, sort_order: other.sort_order }),
      adminApi.saveService({ id: other.id, sort_order: s.sort_order }),
    ])
    replace(a)
    replace(b)
  }

  async function remove(s: AdminService) {
    if (!window.confirm(`Delete "${s.name}"? Its page will disappear from the website. This cannot be undone. (Tip: switch it off instead to hide it.)`)) return
    await adminApi.deleteService(s.id)
    setItems((list) => list?.filter((x) => x.id !== s.id) ?? null)
  }

  return (
    <>
      <PageHeader
        title="Services"
        sub="Shown on the website's Services pages. Switch off to hide without deleting."
        actions={
          <button className="adm-btn adm-btn--primary" onClick={() => setEditing({ icon: 'box', is_active: true, highlightsText: '' })}>
            + Add service
          </button>
        }
      />
      {error && <p className="adm-alert adm-alert--error">{error}</p>}
      <section className="adm-panel adm-panel--flush">
        {!items ? (
          <div className="adm-skel" />
        ) : items.length === 0 ? (
          <Empty>No services yet.</Empty>
        ) : (
          <ul className="adm-list">
            {items.map((s, i) => (
              <li key={s.id} className={s.is_active ? '' : 'is-off'}>
                <span className="adm-list__icon">
                  <Icon name={s.icon} size={22} />
                </span>
                <div className="adm-list__main">
                  <strong>{s.name}</strong>
                  <span className="adm-muted adm-small">
                    /services/{s.slug} · {s.starting_price ? `from ${inr(s.starting_price)}` : 'custom quote'}
                  </span>
                </div>
                <div className="adm-list__actions">
                  <button className="adm-icon-btn" onClick={() => move(s, -1)} disabled={i === 0} aria-label="Move up">
                    ↑
                  </button>
                  <button className="adm-icon-btn" onClick={() => move(s, 1)} disabled={i === items.length - 1} aria-label="Move down">
                    ↓
                  </button>
                  <Toggle checked={s.is_active} onChange={() => toggle(s)} label={`Show ${s.name} on website`} />
                  <button className="adm-btn adm-btn--ghost" onClick={() => setEditing({ ...s, highlightsText: (s.highlights ?? []).join('\n') })}>
                    Edit
                  </button>
                  <button className="adm-btn adm-btn--danger-link" onClick={() => remove(s)}>
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {editing && (
        <ServiceForm
          draft={editing}
          onClose={() => setEditing(null)}
          onSaved={(s) => {
            replace(s)
            setEditing(null)
          }}
        />
      )}
    </>
  )
}

function ServiceForm({ draft, onClose, onSaved }: { draft: Draft; onClose: () => void; onSaved: (s: AdminService) => void }) {
  const [d, setD] = useState<Draft>(draft)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [saving, setSaving] = useState(false)
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((x) => ({ ...x, [k]: v }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const { highlightsText, ...rest } = d
      const saved = await adminApi.saveService({
        ...rest,
        highlights: (highlightsText ?? '').split('\n').map((h) => h.trim()).filter(Boolean),
        starting_price: rest.starting_price || null,
      })
      onSaved(saved)
    } catch (err) {
      setErrors((err as ApiError).fields ?? {})
    } finally {
      setSaving(false)
    }
  }

  const err = (k: string) => errors[k]?.[0]

  return (
    <Modal title={d.id ? `Edit ${draft.name}` : 'Add service'} onClose={onClose}>
      <form onSubmit={submit} className="adm-form">
        <label className="adm-field">
          <span>Name</span>
          <input className="adm-input" value={d.name ?? ''} onChange={(e) => set('name', e.target.value)} required />
          {err('name') && <em>{err('name')}</em>}
        </label>
        <div className="adm-form__row">
          <label className="adm-field">
            <span>URL slug (optional)</span>
            <input className="adm-input" value={d.slug ?? ''} onChange={(e) => set('slug', e.target.value)} placeholder="auto from name" />
            {err('slug') && <em>{err('slug')}</em>}
          </label>
          <label className="adm-field">
            <span>Starting price (₹)</span>
            <input
              type="number"
              min={0}
              className="adm-input"
              value={d.starting_price ?? ''}
              onChange={(e) => set('starting_price', e.target.value ? Number(e.target.value) : null)}
              placeholder="Empty = custom quote"
            />
          </label>
        </div>
        <div className="adm-field">
          <span>Icon</span>
          <div className="adm-icon-pick">
            {ICONS.map((i) => (
              <button type="button" key={i} className={d.icon === i ? 'is-active' : ''} onClick={() => set('icon', i)} aria-label={i}>
                <Icon name={i} size={20} />
              </button>
            ))}
          </div>
        </div>
        <label className="adm-field">
          <span>Short summary (cards)</span>
          <textarea className="adm-input" rows={2} maxLength={300} value={d.summary ?? ''} onChange={(e) => set('summary', e.target.value)} required />
          {err('summary') && <em>{err('summary')}</em>}
        </label>
        <label className="adm-field">
          <span>Full description (service page)</span>
          <textarea className="adm-input" rows={5} value={d.description ?? ''} onChange={(e) => set('description', e.target.value)} required />
          {err('description') && <em>{err('description')}</em>}
        </label>
        <label className="adm-field">
          <span>Highlights - one per line (max 8)</span>
          <textarea className="adm-input" rows={4} value={d.highlightsText ?? ''} onChange={(e) => set('highlightsText', e.target.value)} />
          {(err('highlights') || err('highlights.0')) && <em>{err('highlights') ?? err('highlights.0')}</em>}
        </label>
        <div className="adm-form__foot">
          <label className="adm-inline">
            <Toggle checked={!!d.is_active} onChange={(v) => set('is_active', v)} label="Show on website" /> Show on website
          </label>
          <button type="button" className="adm-btn adm-btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="adm-btn adm-btn--primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
