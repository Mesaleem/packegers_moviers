import { useState, type FormEvent } from 'react'
import type { ApiError } from '../../lib/api'
import { adminApi } from '../adminApi'
import { useAdminAuth } from '../auth'
import { PageHeader } from '../ui'
import PasswordField from '../PasswordField'

export default function Profile() {
  const { user } = useAdminAuth()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)
  const [saving, setSaving] = useState(false)

  const mismatch = confirm.length > 0 && next !== confirm

  async function submit(e: FormEvent) {
    e.preventDefault()
    setMsg(null)
    setErrors({})
    if (mismatch) return
    setSaving(true)
    try {
      const r = await adminApi.changePassword(current, next, confirm)
      setMsg({ ok: true, text: r.message })
      setCurrent('')
      setNext('')
      setConfirm('')
    } catch (err) {
      const apiErr = err as ApiError
      setErrors(apiErr.fields ?? {})
      if (!Object.keys(apiErr.fields ?? {}).length) setMsg({ ok: false, text: apiErr.message })
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <PageHeader title="Profile" sub="Your admin account" />
      <div className="adm-profile">
        <section className="adm-panel">
          <h2>Account</h2>
          <dl className="adm-dl adm-dl--single">
            <div><dt>Name</dt><dd>{user?.name}</dd></div>
            <div><dt>Email (used to sign in)</dt><dd>{user?.email}</dd></div>
          </dl>
        </section>

        <form className="adm-panel" onSubmit={submit} noValidate>
          <h2>Change password</h2>
          <p className="adm-muted adm-small">At least 10 characters, with letters and numbers. Other devices signed in to this account will be signed out.</p>
          <PasswordField id="pw-current" label="Current password" value={current} onChange={setCurrent} autoComplete="current-password" error={errors.current_password?.[0]} />
          <PasswordField id="pw-new" label="New password" value={next} onChange={setNext} autoComplete="new-password" error={errors.password?.[0]} showStrength />
          <PasswordField
            id="pw-confirm"
            label="Confirm new password"
            value={confirm}
            onChange={setConfirm}
            autoComplete="new-password"
            error={mismatch ? 'The new passwords do not match.' : undefined}
          />
          {msg && <p className={`adm-alert ${msg.ok ? 'adm-alert--ok' : 'adm-alert--error'}`} role="status">{msg.text}</p>}
          <button className="adm-btn adm-btn--primary" disabled={saving || !current || !next || !confirm || mismatch}>
            {saving ? 'Saving…' : 'Change password'}
          </button>
        </form>
      </div>
    </>
  )
}
