import { useState, type FormEvent } from 'react'
import Icon from '../components/Icon'
import OfficeMap from '../components/OfficeMap'
import PageHero from '../components/PageHero'
import { ApiError, api, type ContactInput } from '../lib/api'
import { usePageMeta } from '../lib/hooks'
import { mapDirectionsUrl, mapEmbedUrl, telHref, useSettings, waHref } from '../lib/settings'

const empty: ContactInput = { name: '', phone: '', email: '', subject: '', message: '', website: '' }

export default function Contact() {
  const s = useSettings()
  usePageMeta(`Contact Us | ${s.name}`, `Call, WhatsApp or email ${s.name}.`)
  const [form, setForm] = useState(empty)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [sending, setSending] = useState(false)

  const set = (k: keyof ContactInput, v: string) => setForm((f) => ({ ...f, [k]: v }))

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSending(true)
    setMsg(null)
    try {
      const res = await api.contact({ ...form, email: form.email || undefined })
      setMsg({ ok: true, text: res.message })
      setForm(empty)
      setErrors({})
    } catch (err) {
      const apiErr = err as ApiError
      setErrors(apiErr.fields)
      setMsg({ ok: false, text: apiErr.message })
    } finally {
      setSending(false)
    }
  }

  const err = (k: string) => errors[k]?.[0]

  return (
    <>
      <PageHero eyebrow="Contact" title="Talk to a move consultant" text="Call, WhatsApp or send us a message - we usually reply within the hour." />
      <section className="section">
        <div className="container split">
          <div className="contact-tiles">
            <a className="contact-tile" href={telHref(s.phone)}>
              <Icon name="phone" />
              <span><strong>{s.phone}</strong><small>{s.hours}</small></span>
            </a>
            {s.extra_phones.map((p, i) => (
              <a className="contact-tile" href={telHref(p.number)} key={i}>
                <Icon name="phone" />
                <span><strong>{p.number}</strong><small>{p.label || 'Call us'}</small></span>
              </a>
            ))}
            <a className="contact-tile" href={waHref(s.whatsapp)} target="_blank" rel="noreferrer">
              <Icon name="whatsapp" />
              <span><strong>WhatsApp</strong><small>Quick replies, share photos</small></span>
            </a>
            <a className="contact-tile" href={`mailto:${s.email}`}>
              <Icon name="mail" />
              <span><strong>{s.email}</strong><small>For corporate and detailed enquiries</small></span>
            </a>
            <div className="contact-tile">
              <Icon name="pin" />
              <span><strong>Office</strong><small>{s.address}</small></span>
            </div>
          </div>

          <form className="quote-card" onSubmit={submit} noValidate>
            <h3 className="quote-card__title">Send us a message</h3>
            <div className="form-grid">
              <label className={`field ${err('name') ? 'has-error' : ''}`}>
                <span className="field__label">Name</span>
                <input value={form.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" />
                {err('name') && <span className="field__error">{err('name')}</span>}
              </label>
              <label className={`field ${err('phone') ? 'has-error' : ''}`}>
                <span className="field__label">Mobile</span>
                <input value={form.phone} onChange={(e) => set('phone', e.target.value)} inputMode="tel" autoComplete="tel-national" />
                {err('phone') && <span className="field__error">{err('phone')}</span>}
              </label>
              <label className={`field ${err('email') ? 'has-error' : ''}`}>
                <span className="field__label">Email (optional)</span>
                <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" />
                {err('email') && <span className="field__error">{err('email')}</span>}
              </label>
              <label className="field">
                <span className="field__label">Subject</span>
                <input value={form.subject} onChange={(e) => set('subject', e.target.value)} />
              </label>
              <label className={`field field--wide ${err('message') ? 'has-error' : ''}`}>
                <span className="field__label">Message</span>
                <textarea rows={5} value={form.message} onChange={(e) => set('message', e.target.value)} />
                {err('message') && <span className="field__error">{err('message')}</span>}
              </label>
            </div>
            <input className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={(e) => set('website', e.target.value)} />
            {msg && <p className={msg.ok ? 'form-success' : 'form-error'} role="status">{msg.text}</p>}
            <button className="btn btn--primary btn--block btn--lg" disabled={sending}>
              {sending ? 'Sending…' : 'Send message'}
            </button>
          </form>
        </div>
      </section>

      {s.map_query && (
        <section className="section contact-map">
          <div className="container">
            <div className="contact-map__head">
              <div>
                <h2>Visit our office</h2>
                <p className="muted">{s.address}</p>
              </div>
              <a className="btn btn--ghost" href={mapDirectionsUrl(s.map_query)} target="_blank" rel="noreferrer">
                <Icon name="pin" size={18} /> Get directions
              </a>
            </div>
            {s.map ? (
              // Exact pin: red marker with the company name on hover.
              <OfficeMap className="contact-map__frame" lat={s.map.lat} lng={s.map.lng} label={s.map.label} />
            ) : (
              // Address only: let Google Maps find it.
              <iframe
                className="contact-map__frame"
                src={mapEmbedUrl(s.map_query)}
                title={`Map showing ${s.name} office`}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            )}
          </div>
        </section>
      )}
    </>
  )
}
