import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import Icon from '../../components/Icon'
import OfficeMap from '../../components/OfficeMap'
import type { ApiError } from '../../lib/api'
import { useReloadSettings } from '../../lib/settings'
import { adminApi, type AdminSettings } from '../adminApi'
import { useAdminAuth } from '../auth'
import { PageHeader, Toggle } from '../ui'

type Section = 'brand' | 'contact' | 'map' | 'email'

export default function Settings() {
  const reloadSite = useReloadSettings()
  const { user } = useAdminAuth()
  const [s, setS] = useState<AdminSettings | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [saving, setSaving] = useState<Section | null>(null)
  const [saved, setSaved] = useState<Section | null>(null)
  const [logoBusy, setLogoBusy] = useState(false)
  const [testTo, setTestTo] = useState('')
  const [testMsg, setTestMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [testing, setTesting] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    adminApi
      .settings()
      .then((d) => setS({ ...d, mail_password: '' }))
      .catch((e: Error) => setError(e.message))
  }, [])

  useEffect(() => {
    if (user && !testTo) setTestTo(user.email)
  }, [user, testTo])

  if (error) return <p className="adm-alert adm-alert--error">{error}</p>
  if (!s) return <div className="adm-skel" />

  const set = <K extends keyof AdminSettings>(k: K, v: AdminSettings[K]) => {
    setS((x) => (x ? { ...x, [k]: v } : x))
    setSaved(null)
    if (errors[k as string]) setErrors(({ [k as string]: _, ...rest }) => rest)
  }

  const fields: Record<Section, (keyof AdminSettings)[]> = {
    brand: ['name', 'short_name', 'tagline'],
    contact: ['phone', 'extra_phones', 'whatsapp', 'email', 'hours', 'gstin'],
    map: ['address', 'map_enabled', 'map_lat', 'map_lng', 'map_label', 'map_address'],
    email: ['mail_enabled', 'mail_host', 'mail_port', 'mail_username', 'mail_password', 'mail_encryption', 'mail_from_address', 'mail_from_name', 'notify_emails'],
  }

  async function save(section: Section, e?: FormEvent) {
    e?.preventDefault()
    if (!s) return
    setSaving(section)
    setErrors({})
    try {
      const payload = Object.fromEntries(fields[section].map((k) => [k, s[k]])) as Partial<AdminSettings>
      const res = await adminApi.saveSettings(payload)
      // Saving one panel must not discard an office pin or edits in another panel.
      const updated = Object.fromEntries(fields[section].map((k) => [k, res.data[k]]))
      if (section === 'email') Object.assign(updated, { mail_password: '', has_mail_password: res.data.has_mail_password })
      setS((current) => current && { ...current, ...updated })
      setSaved(section)
      reloadSite() // header/footer pick up the change straight away
    } catch (err) {
      setErrors((err as ApiError).fields ?? {})
    } finally {
      setSaving(null)
    }
  }

  function showLogoError(err: unknown) {
    const failure = err as ApiError
    const message = failure.status === 413 ? 'The server rejected the file size. Choose a logo up to 1 MB.'
      : failure.fields?.logo?.[0] || failure.message || 'Could not update the logo. Please try again.'
    setErrors({ logo: [message] })
  }

  async function onLogo(file: File | undefined) {
    if (!file) return
    if (file.size > 1024 * 1024) {
      setErrors({ logo: ['Logo must be 1 MB or smaller.'] })
      if (fileRef.current) fileRef.current.value = ''
      return
    }
    setLogoBusy(true)
    setErrors({})
    try {
      const d = await adminApi.uploadLogo(file)
      setS((x) => (x ? { ...x, logo_url: d.logo_url } : x))
      reloadSite()
    } catch (err) {
      showLogoError(err)
    } finally {
      setLogoBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  async function removeLogo() {
    if (!window.confirm('Remove the logo? The default icon will be shown.')) return
    setLogoBusy(true)
    setErrors({})
    try {
      const d = await adminApi.deleteLogo()
      setS((x) => (x ? { ...x, logo_url: d.logo_url } : x))
      reloadSite()
    } catch (err) {
      showLogoError(err)
    } finally {
      setLogoBusy(false)
    }
  }

  async function sendTest() {
    setTesting(true)
    setTestMsg(null)
    try {
      const r = await adminApi.testEmail(testTo)
      setTestMsg({ ok: true, text: r.message })
    } catch (err) {
      setTestMsg({ ok: false, text: (err as Error).message })
    } finally {
      setTesting(false)
    }
  }

  const err = (k: string) => errors[k]?.[0]

  const phones = s.extra_phones ?? []
  const setPhone = (i: number, key: 'label' | 'number', v: string) =>
    set('extra_phones', phones.map((p, j) => (j === i ? { ...p, [key]: v } : p)))
  const addPhone = () => set('extra_phones', [...phones, { label: '', number: '' }])
  const removePhone = (i: number) => {
    set('extra_phones', phones.filter((_, j) => j !== i))
    setErrors({}) // row numbers in old errors no longer match
  }

  const lat = String(s.map_lat ?? '').trim()
  const lng = String(s.map_lng ?? '').trim()
  const pinOk = lat !== '' && lng !== '' && Math.abs(Number(lat)) <= 90 && Math.abs(Number(lng)) <= 180
  const publicAddress = s.address?.trim() || (s.map_enabled && s.map_address?.trim())

  // Pasting "19.1136, 72.8697" (as copied from Google Maps) into either box fills both.
  const onCoord = (k: 'map_lat' | 'map_lng', v: string) => {
    const m = v.match(/^\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*$/)
    if (m) {
      set('map_lat', m[1])
      set('map_lng', m[2])
    } else {
      set(k, v.replace(/[^\d.\-]/g, ''))
    }
  }

  return (
    <>
      <PageHeader title="Settings" sub="Changes show on the website immediately." />

      {/* Brand */}
      <form className="adm-panel adm-settings" onSubmit={(e) => save('brand', e)}>
        <SectionHead icon="box" title="Logo & name" text="Shown in the website header, footer, browser tab and emails." />
        <div className="adm-logo">
          <div className="adm-logo__preview">
            {s.logo_url ? <img src={s.logo_url} alt="Current logo" /> : <Icon name="box" size={34} />}
          </div>
          <div>
            <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => onLogo(e.target.files?.[0])} />
            <button type="button" className="adm-btn adm-btn--ghost" onClick={() => fileRef.current?.click()} disabled={logoBusy}>
              {logoBusy ? 'Uploading…' : s.logo_url ? 'Change logo' : 'Upload logo'}
            </button>
            {s.logo_url && (
              <button type="button" className="adm-btn adm-btn--danger-link" onClick={removeLogo} disabled={logoBusy}>
                Remove
              </button>
            )}
            <p className="adm-muted adm-small">PNG, JPG or WEBP, up to 1 MB. A square or wide logo with a transparent background works best.</p>
            {err('logo') && <p role="alert" className="adm-alert adm-alert--error">{err('logo')}</p>}
          </div>
        </div>
        <div className="adm-form__row">
          <Field label="Company name" error={err('name')}>
            <input value={s.name} onChange={(e) => set('name', e.target.value)} />
          </Field>
          <Field label="Short name (header)" error={err('short_name')}>
            <input value={s.short_name} onChange={(e) => set('short_name', e.target.value)} maxLength={40} />
          </Field>
        </div>
        <Field label="Tagline" error={err('tagline')}>
          <input value={s.tagline ?? ''} onChange={(e) => set('tagline', e.target.value)} />
        </Field>
        <SaveBar saving={saving === 'brand'} saved={saved === 'brand'} />
      </form>

      {/* Contact */}
      <form className="adm-panel adm-settings" onSubmit={(e) => save('contact', e)}>
        <SectionHead icon="phone" title="Contact details" text="Callback number, WhatsApp, email and opening hours shown across the website." />
        <div className="adm-form__row">
          <Field label="Callback / phone number" error={err('phone')} hint="Shown on the Call buttons, e.g. +91 98200 12345">
            <input value={s.phone} onChange={(e) => set('phone', e.target.value)} inputMode="tel" />
          </Field>
          <Field label="WhatsApp number" error={err('whatsapp')} hint="With country code, e.g. 919820012345">
            <input value={s.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} inputMode="tel" />
          </Field>
        </div>
        <div className="adm-phones">
          <span className="adm-phones__title">More calling numbers</span>
          <small className="adm-muted">Shown on the Contact page and in the footer. The main number above is still used for the Call buttons.</small>
          {phones.map((p, i) => (
            <div className="adm-phones__row" key={i}>
              <Field label="Label (optional)" error={err(`extra_phones.${i}.label`)}>
                <input value={p.label ?? ''} onChange={(e) => setPhone(i, 'label', e.target.value)} placeholder="e.g. Sales, Office landline" maxLength={40} />
              </Field>
              <Field label="Number" error={err(`extra_phones.${i}.number`)}>
                <input value={p.number} onChange={(e) => setPhone(i, 'number', e.target.value)} placeholder="+91 98200 12345" inputMode="tel" />
              </Field>
              <button type="button" className="adm-btn adm-btn--danger-link" onClick={() => removePhone(i)} aria-label={`Remove number ${i + 1}`}>
                Remove
              </button>
            </div>
          ))}
          {err('extra_phones') && <p className="adm-alert adm-alert--error">{err('extra_phones')}</p>}
          {phones.length < 5 && (
            <button type="button" className="adm-btn adm-btn--ghost adm-phones__add" onClick={addPhone}>
              + Add another number
            </button>
          )}
        </div>
        <div className="adm-form__row">
          <Field label="Contact email (shown on website)" error={err('email')}>
            <input type="email" value={s.email} onChange={(e) => set('email', e.target.value)} />
          </Field>
          <Field label="Opening hours" error={err('hours')} hint="e.g. Open 24/7">
            <input value={s.hours ?? ''} onChange={(e) => set('hours', e.target.value)} />
          </Field>
        </div>
        <div className="adm-form__row">
          <Field label="GSTIN (optional)" error={err('gstin')}>
            <input value={s.gstin ?? ''} onChange={(e) => set('gstin', e.target.value.toUpperCase())} maxLength={20} />
          </Field>
          <div />
        </div>
        <SaveBar saving={saving === 'contact'} saved={saved === 'contact'} />
      </form>

      {/* Map */}
      <form className="adm-panel adm-settings" onSubmit={(e) => save('map', e)}>
        <SectionHead
          icon="pin"
          title="Office address and map"
          text="Save the address and pin together. The office address appears on Contact and in every public page footer."
        />
        <Field label="Office address" error={err('address')} hint="This address stays public even when the map is off.">
          <textarea rows={2} value={s.address ?? ''} onChange={(e) => set('address', e.target.value)} maxLength={300} />
        </Field>
        <label className="adm-inline adm-settings__toggle">
          <Toggle checked={s.map_enabled} onChange={(v) => set('map_enabled', v)} label="Show map" />
          Show a map on the Contact page
        </label>
        <div className="adm-form__row">
          <Field label="Latitude" error={err('map_lat')} hint="e.g. 19.1136 - or paste “19.1136, 72.8697” here">
            <input value={s.map_lat ?? ''} onChange={(e) => onCoord('map_lat', e.target.value)} inputMode="decimal" placeholder="19.1136" />
          </Field>
          <Field label="Longitude" error={err('map_lng')} hint="e.g. 72.8697">
            <input value={s.map_lng ?? ''} onChange={(e) => onCoord('map_lng', e.target.value)} inputMode="decimal" placeholder="72.8697" />
          </Field>
        </div>
        <p className="adm-muted adm-small">
          To get these: open Google Maps, right-click your office, and click the numbers at the top of the menu to copy them.
        </p>
        <Field label="Name on map pin" error={err('map_label')} hint={`Shown above the red pin. Leave empty to use “${s.name}”.`}>
          <input value={s.map_label ?? ''} onChange={(e) => set('map_label', e.target.value)} placeholder={s.name} maxLength={120} />
        </Field>
        <Field label="Map address (optional)" error={err('map_address')} hint="Used for directions without a pin. Also shown publicly if the map is on and Office address is blank.">
          <input value={s.map_address ?? ''} onChange={(e) => set('map_address', e.target.value)} placeholder="e.g. Solitaire Corporate Park, Andheri East, Mumbai" />
        </Field>
        <p className="adm-small"><strong>Public address</strong> · {publicAddress || 'Hidden'}</p>
        {s.map_enabled ? (
          <div className="adm-map">
            <span className="adm-muted adm-small">
              {pinOk ? 'Click to move the pin, then save.' : 'No exact pin yet. Zoom in, click the office entrance and save. Without a pin, Google Maps searches by address.'}
            </span>
            <OfficeMap className="adm-map__frame" pin={pinOk ? { lat: Number(lat), lng: Number(lng) } : null}
              label={s.map_label?.trim() || s.name}
              onPick={(latitude, longitude) => {
                set('map_lat', latitude.toFixed(6))
                set('map_lng', longitude.toFixed(6))
              }}
            />
            {(lat || lng) && <button type="button" className="adm-btn adm-btn--ghost" onClick={() => {
              set('map_lat', '')
              set('map_lng', '')
            }}>Clear pin</button>}
          </div>
        ) : (
          <p className="adm-muted adm-small">The map is hidden on the website.</p>
        )}
        <SaveBar saving={saving === 'map'} saved={saved === 'map'} />
      </form>

      {/* Email */}
      <form className="adm-panel adm-settings" onSubmit={(e) => save('email', e)}>
        <SectionHead icon="mail" title="Email notifications" text="Get an email for every new quote request and contact message. Uses your email provider's SMTP settings." />
        <label className="adm-inline adm-settings__toggle">
          <Toggle checked={s.mail_enabled} onChange={(v) => set('mail_enabled', v)} label="Email me new leads" />
          Email me when a new lead or message arrives
        </label>
        <Field label="Send alerts to" error={err('notify_emails')} hint="One or more emails, separated by commas">
          <input value={s.notify_emails ?? ''} onChange={(e) => set('notify_emails', e.target.value)} placeholder="sales@yourcompany.in, owner@yourcompany.in" />
        </Field>
        <div className="adm-form__row adm-form__row--3">
          <Field label="SMTP host" error={err('mail_host')} hint="Gmail: smtp.gmail.com">
            <input value={s.mail_host ?? ''} onChange={(e) => set('mail_host', e.target.value)} placeholder="smtp.gmail.com" />
          </Field>
          <Field label="Port" error={err('mail_port')}>
            <input type="number" value={s.mail_port ?? ''} onChange={(e) => set('mail_port', Number(e.target.value))} />
          </Field>
          <Field label="Security" error={err('mail_encryption')}>
            <select
              value={s.mail_encryption}
              onChange={(e) => {
                const v = e.target.value as AdminSettings['mail_encryption']
                set('mail_encryption', v)
                if (v === 'ssl' && s.mail_port === 587) set('mail_port', 465)
                if (v === 'tls' && s.mail_port === 465) set('mail_port', 587)
              }}
            >
              <option value="tls">TLS (587)</option>
              <option value="ssl">SSL (465)</option>
              <option value="none">None</option>
            </select>
          </Field>
        </div>
        <div className="adm-form__row">
          <Field label="SMTP username" error={err('mail_username')}>
            <input value={s.mail_username ?? ''} onChange={(e) => set('mail_username', e.target.value)} autoComplete="off" />
          </Field>
          <Field
            label="SMTP password"
            error={err('mail_password')}
            hint={s.has_mail_password ? 'Saved. Leave empty to keep it.' : 'For Gmail, use an App Password.'}
          >
            <input
              type="password"
              value={s.mail_password ?? ''}
              onChange={(e) => set('mail_password', e.target.value)}
              placeholder={s.has_mail_password ? '••••••••' : ''}
              autoComplete="new-password"
            />
          </Field>
        </div>
        <div className="adm-form__row">
          <Field label="From email" error={err('mail_from_address')} hint="Usually the same as the username">
            <input type="email" value={s.mail_from_address ?? ''} onChange={(e) => set('mail_from_address', e.target.value)} />
          </Field>
          <Field label="From name" error={err('mail_from_name')}>
            <input value={s.mail_from_name ?? ''} onChange={(e) => set('mail_from_name', e.target.value)} />
          </Field>
        </div>
        <SaveBar saving={saving === 'email'} saved={saved === 'email'} />

        <div className="adm-test">
          <strong>Send a test email</strong>
          <p className="adm-muted adm-small">Save first, then send a test to check the settings.</p>
          <div className="adm-test__row">
            <input className="adm-input" type="email" value={testTo} onChange={(e) => setTestTo(e.target.value)} aria-label="Test email address" />
            <button type="button" className="adm-btn adm-btn--ghost" onClick={sendTest} disabled={testing || !testTo}>
              {testing ? 'Sending…' : 'Send test'}
            </button>
          </div>
          {testMsg && <p className={`adm-alert ${testMsg.ok ? 'adm-alert--ok' : 'adm-alert--error'}`}>{testMsg.text}</p>}
        </div>
      </form>
    </>
  )
}

function SectionHead({ icon, title, text }: { icon: string; title: string; text: string }) {
  return (
    <div className="adm-settings__head">
      <span className="adm-card__icon">
        <Icon name={icon} size={20} />
      </span>
      <div>
        <h2>{title}</h2>
        <p className="adm-muted adm-small">{text}</p>
      </div>
    </div>
  )
}

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="adm-field">
      <span>{label}</span>
      {children}
      {error ? <em>{error}</em> : hint ? <small className="adm-muted">{hint}</small> : null}
    </label>
  )
}

function SaveBar({ saving, saved }: { saving: boolean; saved: boolean }) {
  return (
    <div className="adm-settings__save">
      {saved && <span className="adm-saved"><Icon name="check" size={16} /> Saved</span>}
      <button className="adm-btn adm-btn--primary" disabled={saving}>
        {saving ? 'Saving…' : 'Save'}
      </button>
    </div>
  )
}
