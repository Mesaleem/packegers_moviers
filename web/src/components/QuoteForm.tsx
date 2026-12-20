import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ApiError, api, type Captcha, type QuoteInput, type QuoteResult } from '../lib/api'
import { telHref, useSettings } from '../lib/settings'
import Icon from './Icon'

type Props = {
  source?: string
  initial?: Partial<QuoteInput>
  title?: ReactNode
}

const empty: Omit<QuoteInput, 'captcha_key'> = {
  name: '',
  phone: '',
  from_location: '',
  to_location: '',
  move_type: 'home',
  house_size: '',
  distance_km: null,
  needs_vehicle_transport: false,
  needs_storage: false,
  notes: '',
  callback_type: 'now',
  callback_at: '',
  consent: false, // must be an active choice (DPDP Act good practice)
  captcha: '',
  website: '',
}

/** Local "YYYY-MM-DDTHH:mm" for <input type="datetime-local"> min value. */
const localNow = (addMinutes = 0) => {
  const d = new Date(Date.now() + addMinutes * 60000)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

export default function QuoteForm({ source = 'website', initial, title }: Props) {
  const s = useSettings()
  const [form, setForm] = useState({ ...empty, ...initial })
  const [captcha, setCaptcha] = useState<Captcha | null>(null)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [message, setMessage] = useState<string | null>(null)
  const [result, setResult] = useState<QuoteResult | null>(null)

  const formRef = useRef<HTMLFormElement>(null)
  const successRef = useRef<HTMLDivElement>(null)
  const [captchaState, setCaptchaState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const challenge = useRef(0)
  const loadCaptcha = useCallback(() => {
    const id = ++challenge.current
    setCaptcha(null)
    setCaptchaState('loading')
    setForm((f) => ({ ...f, captcha: '' }))
    api.captcha().then(data => {
      if (id !== challenge.current) return
      setCaptcha(data)
      setCaptchaState('ready')
    }).catch(() => {
      if (id === challenge.current) setCaptchaState('failed')
    })
  }, [])

  useEffect(() => {
    if (!formRef.current || !('IntersectionObserver' in window)) {
      loadCaptcha()
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      observer.disconnect()
      loadCaptcha()
    }, { rootMargin: '350px' })
    observer.observe(formRef.current)
    return () => observer.disconnect()
  }, [loadCaptcha])

  useEffect(() => {
    if (status === 'done') successRef.current?.focus()
    if (status === 'idle') {
      formRef.current?.querySelector<HTMLElement>('.has-error :is(input, textarea, select)')?.focus()
    }
  }, [status])

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) setErrors(previous => {
      const next = { ...previous }
      delete next[key]
      return next
    })
  }

  const needsSize = ['home', 'intercity', 'storage'].includes(form.move_type)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (status !== 'idle') return
    for (const key of ['from_location', 'to_location'] as const) {
      if (Array.from(form[key].trim()).length > 200) {
        setErrors(prev => ({ ...prev, [key]: ['Please shorten this address to 200 characters.'] }))
        formRef.current?.querySelector<HTMLInputElement>('[name="' + key + '"]')?.focus()
        return
      }
    }
    if (!form.notes?.trim()) {
      setErrors(prev => ({ ...prev, notes: ['Please list what you need to move.'] }))
      e.currentTarget.querySelector('textarea')?.focus()
      return
    }
    if (Array.from(form.notes).length > 10000) {
      setErrors(prev => ({ ...prev, notes: ['Please keep the list to 10,000 characters or fewer.'] }))
      e.currentTarget.querySelector('textarea')?.focus()
      return
    }
    setStatus('sending')
    setMessage(null)
    try {
      const res = await api.quote({
        ...form,
        house_size: needsSize ? form.house_size || undefined : undefined,
        distance_km: form.distance_km || undefined,
        notes: form.notes.trim(),
        // datetime-local has no timezone; send it with the browser's offset.
        callback_at:
          form.callback_type === 'scheduled' && form.callback_at ? new Date(form.callback_at).toISOString() : undefined,
        captcha_key: captcha?.key ?? '',
        source,
      })
      setResult(res)
      setStatus('done')
      window.dispatchEvent(new Event('quote-received'))
    } catch (err) {
      const apiErr = err as ApiError
      setErrors(apiErr.fields ?? {})
      setMessage(apiErr.message)
      setStatus('idle')
      loadCaptcha() // captchas are single-use
    }
  }

  if (status === 'done' && result) {
    return (
      <div ref={successRef} tabIndex={-1} className="quote-card quote-success" role="status">
        <div className="quote-success__icon">
          <Icon name="check" size={32} />
        </div>
        <h3>Request received!</h3>
        <p>{result.message}</p>
        <p className="quote-success__ref">
          Your reference: <strong>{result.data.reference}</strong>
        </p>
        {s.phone && (
          <p className="muted">
            Can't wait? Call us at <a href={telHref(s.phone)}><strong>{s.phone}</strong></a>
          </p>
        )}
        <button
          className="btn btn--ghost"
          onClick={() => {
            setForm({ ...empty, ...initial })
            setResult(null)
            setStatus('idle')
            loadCaptcha()
          }}
        >
          Submit another request
        </button>
      </div>
    )
  }

  const err = (k: string) => errors[k]?.[0]

  return (
    <form ref={formRef} className="quote-card" onSubmit={submit}>
      {title && <h3 className="quote-card__title">{title}</h3>}

      <div className="form-grid">
        {/* From → To drawn as a route line (the move slip's signature) */}
        <div className="route">
          <Field label="Pickup address *" error={err('from_location')}>
            <input name="from_location" required value={form.from_location} onChange={(e) => set('from_location', e.target.value)} placeholder="e.g. Flat 12, Park View, Bhandup, Mumbai" list="mumbai-areas" />
          </Field>
          <Field label="Delivery address *" error={err('to_location')}>
            <input name="to_location" required value={form.to_location} onChange={(e) => set('to_location', e.target.value)} placeholder="e.g. Office 4, Indira Nagar, Thane 400604" list="mumbai-areas" />
          </Field>
        </div>

        <small className="field--wide">Enter an area or a full address. Include the building, landmark and PIN code if available. Up to 200 characters per address.</small>

        <Field label="Full name *" error={err('name')}>
          <input required maxLength={100} value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Full name" autoComplete="name" />
        </Field>

        <Field label="Mobile no. *" error={err('phone')}>
          <div className="input-prefix">
            <span>+91</span>
            <input
              required value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
              placeholder="98XXXXXXXX"
              inputMode="tel"
              autoComplete="tel-national"
              maxLength={14}
            />
          </div>
        </Field>

        <Field label="Type of move" error={err('move_type')} wide={!needsSize}>
          <select value={form.move_type} onChange={e => set('move_type', e.target.value)}>
            {s.move_types.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
        </Field>
        {needsSize && (
          <Field label="Home size (optional)" error={err('house_size')}>
            <select value={form.house_size} onChange={e => set('house_size', e.target.value)}>
              <option value="">Not sure / Discuss on call</option>
              {s.house_sizes.filter(h => h.value !== 'office').map(h => (
                <option key={h.value} value={h.value}>{h.label}</option>
              ))}
            </select>
          </Field>
        )}
        <Field label={form.move_type === 'office' ? 'Office items to move *' : 'Items to move *'} error={err('notes')} wide>
          <textarea required rows={form.move_type === 'office' ? 5 : 3}
            aria-invalid={!!err('notes')}
            value={form.notes ?? ''} onChange={e => set('notes', e.target.value)}
            placeholder={form.move_type === 'office'
              ? 'e.g. 20 desks, 30 chairs, 12 computers, server rack, files. Include floor, lift access and preferred moving hours.'
              : form.move_type === 'vehicle' ? 'e.g. 1 Honda Activa and 1 car. Include make and model.'
              : 'e.g. 1 fridge, 2 beds and 5 boxes. Include heavy items, floor numbers and lift access.'}
          />
          {(form.notes?.length ?? 0) > 1500 && <small>{Array.from(form.notes ?? '').length} / 10,000 characters</small>}
        </Field>

        <Field label="Approx. distance in km (optional)" error={err('distance_km')} wide>
          <input
            type="number"
            min={0}
            value={form.distance_km ?? ''}
            onChange={(e) => set('distance_km', e.target.value ? Number(e.target.value) : null)}
            placeholder="e.g. 150 for Mumbai–Pune"
          />
        </Field>

        <div className="field field--checks">
          <label className="check">
            <input type="checkbox" checked={form.needs_vehicle_transport} onChange={(e) => set('needs_vehicle_transport', e.target.checked)} />
            Also move my car / bike
          </label>
          <label className="check">
            <input type="checkbox" checked={form.needs_storage} onChange={(e) => set('needs_storage', e.target.checked)} />
            I need storage
          </label>
        </div>

        <div className="field field--wide callback">
          <span className="field__label">Preferred callback time</span>
          <div className="callback__opts">
            <label className={`radio ${form.callback_type === 'now' ? 'is-on' : ''}`}>
              <input type="radio" name="callback_type" checked={form.callback_type === 'now'} onChange={() => set('callback_type', 'now')} />
              Call me now
            </label>
            <span className="callback__or">OR</span>
            <label className={`radio ${form.callback_type === 'scheduled' ? 'is-on' : ''}`}>
              <input type="radio" name="callback_type" checked={form.callback_type === 'scheduled'} onChange={() => set('callback_type', 'scheduled')} />
              Schedule a callback
            </label>
          </div>
          {form.callback_type === 'scheduled' && (
            <input
              required type="datetime-local"
              min={localNow(30)}
              value={form.callback_at}
              onChange={(e) => set('callback_at', e.target.value)}
              aria-label="Callback date and time"
            />
          )}
          {err('callback_at') && <span className="field__error">{err('callback_at')}</span>}
        </div>

        <div className={`field field--wide ${err('captcha') ? 'has-error' : ''}`}>
          <span className="field__label">Captcha *</span>
          <div className="captcha">
            <input
              required value={form.captcha}
              onChange={(e) => set('captcha', e.target.value.replace(/\D/g, '').slice(0, 5))}
              inputMode="numeric"
              placeholder="Enter the number"
              aria-label="Captcha"
              autoComplete="off"
            />
            {captcha ? <img src={captcha.image} alt="Captcha number" width={120} height={40} /> : <span className="captcha__ph" />}
            <button type="button" disabled={captchaState === 'loading'} className="captcha__refresh" onClick={loadCaptcha} aria-label="New captcha" title="New captcha">
              ↻
            </button>
          </div>
          {captchaState === 'failed' && <span role="alert" className="field__error">Could not load the number. Tap ↻ to retry or call us.</span>}
          {err('captcha') && <span className="field__error">{err('captcha')}</span>}
        </div>
      </div>

      {/* Honeypot: hidden from people, bots fill it and get rejected. */}
      <input className="hp" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => set('website', e.target.value)} aria-hidden="true" name="website" />

      <label className={`check consent ${err('consent') ? 'has-error' : ''}`}>
        <input required type="checkbox" checked={form.consent} onChange={(e) => set('consent', e.target.checked)} />
        <span>
          I agree to be contacted by {s.short_name} by call / WhatsApp about my move, as described in the{' '}
          <Link to="/privacy" target="_blank">privacy policy</Link>.
        </span>
      </label>
      {err('consent') && <p className="field__error">{err('consent')}</p>}

      {message && !Object.keys(errors).length && <p className="form-error" role="alert">{message}</p>}

      <button className="btn btn--primary btn--block btn--lg" disabled={status === 'sending' || !captcha}>
        {status === 'sending' ? 'Sending…' : 'Get a free quote'}
        {status !== 'sending' && <Icon name="arrow" size={18} />}
      </button>
    </form>
  )
}

function Field({ label, error, wide, children }: { label: string; error?: string; wide?: boolean; children: ReactNode }) {
  return (
    <label className={`field ${wide ? 'field--wide' : ''} ${error ? 'has-error' : ''}`}>
      <span className="field__label">{label}</span>
      {children}
      {error && <span className="field__error">{error}</span>}
    </label>
  )
}
