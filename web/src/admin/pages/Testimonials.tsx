import { useEffect, useState, type FormEvent } from 'react'
import Icon from '../../components/Icon'
import type { ApiError } from '../../lib/api'
import { adminApi, fmtDate, type AdminTestimonial } from '../adminApi'
import { Empty, Modal, PageHeader, Toggle } from '../ui'

export default function Testimonials() {
  const [items, setItems] = useState<AdminTestimonial[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState<Partial<AdminTestimonial> | null>(null)

  useEffect(() => {
    adminApi.testimonials().then(setItems).catch((e: Error) => setError(e.message))
  }, [])

  const replace = (t: AdminTestimonial) =>
    setItems((list) => {
      if (!list) return [t]
      return list.some((x) => x.id === t.id) ? list.map((x) => (x.id === t.id ? t : x)) : [t, ...list]
    })

  async function remove(t: AdminTestimonial) {
    if (!window.confirm(`Delete the review from ${t.name}? This cannot be undone.`)) return
    await adminApi.deleteTestimonial(t.id)
    setItems((list) => list?.filter((x) => x.id !== t.id) ?? null)
  }

  return (
    <>
      <PageHeader
        title="Testimonials"
        sub="Customer reviews shown on the home page (latest 12 published). Only add real reviews, with the customer's permission."
        actions={
          <button className="adm-btn adm-btn--primary" onClick={() => setEditing({ rating: 5, is_published: true })}>
            + Add review
          </button>
        }
      />
      {error && <p className="adm-alert adm-alert--error">{error}</p>}
      {!items ? (
        <div className="adm-skel" />
      ) : items.length === 0 ? (
        <Empty>No reviews yet.</Empty>
      ) : (
        <div className="adm-reviews">
          {items.map((t) => (
            <article key={t.id} className={`adm-review ${t.is_published ? '' : 'is-off'}`}>
              <div className="adm-review__stars" aria-label={`${t.rating} of 5`}>
                {Array.from({ length: 5 }, (_, i) => (
                  <Icon key={i} name="star" size={15} filled={i < t.rating} />
                ))}
              </div>
              <p>{t.message}</p>
              <div className="adm-review__who">
                <strong>{t.name}</strong>
                <span className="adm-muted adm-small">{[t.move_type, t.location, fmtDate(t.created_at)].filter(Boolean).join(' · ')}</span>
              </div>
              <div className="adm-review__actions">
                <label className="adm-inline adm-small">
                  <Toggle
                    checked={t.is_published}
                    onChange={async (v) => replace(await adminApi.saveTestimonial({ id: t.id, is_published: v }))}
                    label="Published"
                  />
                  {t.is_published ? 'Published' : 'Hidden'}
                </label>
                <button className="adm-btn adm-btn--ghost" onClick={() => setEditing(t)}>
                  Edit
                </button>
                <button className="adm-btn adm-btn--danger-link" onClick={() => remove(t)}>
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {editing && (
        <ReviewForm
          draft={editing}
          onClose={() => setEditing(null)}
          onSaved={(t) => {
            replace(t)
            setEditing(null)
          }}
        />
      )}
    </>
  )
}

function ReviewForm({
  draft,
  onClose,
  onSaved,
}: {
  draft: Partial<AdminTestimonial>
  onClose: () => void
  onSaved: (t: AdminTestimonial) => void
}) {
  const [d, setD] = useState(draft)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [saving, setSaving] = useState(false)
  const set = <K extends keyof AdminTestimonial>(k: K, v: AdminTestimonial[K]) => setD((x) => ({ ...x, [k]: v }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      onSaved(await adminApi.saveTestimonial(d))
    } catch (err) {
      setErrors((err as ApiError).fields ?? {})
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={d.id ? 'Edit review' : 'Add review'} onClose={onClose}>
      <form onSubmit={submit} className="adm-form">
        <div className="adm-form__row">
          <label className="adm-field">
            <span>Customer name</span>
            <input className="adm-input" value={d.name ?? ''} onChange={(e) => set('name', e.target.value)} required />
            {errors.name && <em>{errors.name[0]}</em>}
          </label>
          <label className="adm-field">
            <span>Route / location</span>
            <input className="adm-input" value={d.location ?? ''} onChange={(e) => set('location', e.target.value)} placeholder="Andheri to Powai" />
          </label>
        </div>
        <div className="adm-form__row">
          <label className="adm-field">
            <span>Move type</span>
            <input className="adm-input" value={d.move_type ?? ''} onChange={(e) => set('move_type', e.target.value)} placeholder="2 BHK home" />
          </label>
          <div className="adm-field">
            <span>Rating</span>
            <div className="adm-stars-pick">
              {[1, 2, 3, 4, 5].map((n) => (
                <button type="button" key={n} onClick={() => set('rating', n)} aria-label={`${n} stars`}>
                  <Icon name="star" size={24} filled={n <= (d.rating ?? 0)} />
                </button>
              ))}
            </div>
          </div>
        </div>
        <label className="adm-field">
          <span>Review</span>
          <textarea className="adm-input" rows={4} maxLength={1000} value={d.message ?? ''} onChange={(e) => set('message', e.target.value)} required />
          {errors.message && <em>{errors.message[0]}</em>}
        </label>
        <div className="adm-form__foot">
          <label className="adm-inline">
            <Toggle checked={!!d.is_published} onChange={(v) => set('is_published', v)} label="Published" /> Published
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
