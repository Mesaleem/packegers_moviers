import { lazy, Suspense, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useNavigationData } from '../lib/hooks'
import Icon from '../components/Icon'
import PageHero from '../components/PageHero'
import { ApiError, api, type ContactInput } from '../lib/api'
import { mapDirectionsUrl, mapEmbedUrl, telHref, useSettings, waHref } from '../lib/settings'

const OfficeMap = lazy(() => import('../components/OfficeMap'))

const empty: ContactInput = { name: '', phone: '', email: '', subject: '', message: '', website: '' }

export default function Contact() {
  const s = useSettings()
  const { data: navigation } = useNavigationData()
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
      window.dispatchEvent(new Event('message-received'))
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
      <PageHero eyebrow="Contact" title="Contact GharShift Packers and Movers" text="Contact GharShift for packing, transport and shifting across Mumbai, Thane and Navi Mumbai. Call, WhatsApp or request a callback for a moving quote." />
      <section className="section">
        <div className="container split">
          <div className="contact-tiles">
            {!(s.phone || s.email || s.whatsapp || s.address || s.extra_phones.length) && (
              <div className="prose">
                <h2>Planning a move?</h2>
                <p>Include your pickup and delivery areas, moving date and a brief list of items so we can help with your enquiry.</p>
              </div>
            )}
            {s.phone && (
              <a className="contact-tile" href={telHref(s.phone)}>
                <Icon name="phone" />
                <span><strong>{s.phone}</strong><small>{s.hours}</small></span>
              </a>
            )}
            {s.extra_phones.map((p, i) => (
              <a className="contact-tile" href={telHref(p.number)} key={i}>
                <Icon name="phone" />
                <span><strong>{p.number}</strong><small>{p.label || 'Call us'}</small></span>
              </a>
            ))}
            {s.whatsapp && (
              <a className="contact-tile" href={waHref(s.whatsapp)} target="_blank" rel="noreferrer">
                <Icon name="whatsapp" />
                <span><strong>WhatsApp</strong><small>Quick replies, share photos</small></span>
              </a>
            )}
            {s.email && (
              <a className="contact-tile" href={`mailto:${s.email}`}>
                <Icon name="mail" />
                <span><strong>{s.email}</strong><small>For corporate and detailed enquiries</small></span>
              </a>
            )}
            {navigation?.groups.locations && (
              <Link className="contact-tile" to="/locations">
                <Icon name="pin" />
                <span><strong>Pickup areas</strong><small>Mumbai, Thane and Navi Mumbai</small></span>
              </Link>
            )}
            {s.address && (
              <div className="contact-tile">
                <Icon name="pin" />
                <span><strong>Office</strong><small>{s.address}</small></span>
              </div>
            )}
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
                <h2>{s.map ? 'Visit our office' : 'Office location'}</h2>
                {s.address && <p className="muted">{s.address}</p>}
                {!s.map && <small>Map shows the area. Please call to confirm the entrance before visiting.</small>}
              </div>
              <a className="btn btn--ghost" href={mapDirectionsUrl(s.map_query)} target="_blank" rel="noreferrer">
                <Icon name="pin" size={18} /> Get directions
              </a>
            </div>
            {s.map ? (
              <Suspense fallback={<div className="contact-map__frame" />}>
                <OfficeMap className="contact-map__frame" pin={s.map} label={s.map.label} />
              </Suspense>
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
