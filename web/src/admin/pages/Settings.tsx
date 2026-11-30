import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import Icon from '../../components/Icon'
import type { ApiError } from '../../lib/api'
import { useReloadSettings } from '../../lib/settings'
import { adminApi, type AdminSettings } from '../adminApi'
import { useAdminAuth } from '../auth'
import { PageHeader, Toggle } from '../ui'

type Section = 'brand' | 'contact' | 'email'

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
    contact: ['phone', 'whatsapp', 'email', 'address', 'hours', 'gstin'],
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
      setS({ ...res.data, mail_password: '' })
      setSaved(section)
      reloadSite() // header/footer pick up the change straight away
    } catch (err) {
      setErrors((err as ApiError).fields ?? {})
    } finally {
      setSaving(null)
    }
  }

  async function onLogo(file: File | undefined) {
    if (!file) return
    setLogoBusy(true)
    setErrors({})
    try {
      const d = await adminApi.uploadLogo(file)
      setS((x) => (x ? { ...x, logo_url: d.logo_url } : x))
      reloadSite()
    } catch (err) {
      setErrors((err as ApiError).fields ?? { logo: [(err as Error).message] })
    } finally {
      setLogoBusy(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  async function removeLogo() {
    if (!window.confirm('Remove the logo? The default icon will be shown.')) return
    const d = await adminApi.deleteLogo()
    setS((x) => (x ? { ...x, logo_url: d.logo_url } : x))
    reloadSite()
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
              <button type="button" className="adm-btn adm-btn--danger-link" onClick={removeLogo}>
                Remove
              </button>
            )}
            <p className="adm-muted adm-small">PNG, JPG or WEBP, up to 1 MB. A square or wide logo with a transparent background works best.</p>
            {err('logo') && <p className="adm-alert adm-alert--error">{err('logo')}</p>}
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
        <SectionHead icon="phone" title="Contact details" text="Callback number, WhatsApp, email, address and opening hours shown across the website." />
        <div className="adm-form__row">
          <Field label="Callback / phone number" error={err('phone')} hint="Shown on the Call buttons, e.g. +91 98200 12345">
            <input value={s.phone} onChange={(e) => set('phone', e.target.value)} inputMode="tel" />
          </Field>
          <Field label="WhatsApp number" error={err('whatsapp')} hint="With country code, e.g. 919820012345">
            <input value={s.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} inputMode="tel" />
          </Field>
        </div>
        <div className="adm-form__row">
          <Field label="Contact email (shown on website)" error={err('email')}>
            <input type="email" value={s.email} onChange={(e) => set('email', e.target.value)} />
          </Field>
          <Field label="Opening hours" error={err('hours')} hint="e.g. Mon-Sun, 8:00 AM - 9:00 PM">
            <input value={s.hours ?? ''} onChange={(e) => set('hours', e.target.value)} />
          </Field>
        </div>
        <Field label="Office address" error={err('address')}>
          <textarea rows={2} value={s.address ?? ''} onChange={(e) => set('address', e.target.value)} />
        </Field>
        <div className="adm-form__row">
          <Field label="GSTIN (optional)" error={err('gstin')}>
            <input value={s.gstin ?? ''} onChange={(e) => set('gstin', e.target.value.toUpperCase())} maxLength={20} />
          </Field>
          <div />
        </div>
        <SaveBar saving={saving === 'contact'} saved={saved === 'contact'} />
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
