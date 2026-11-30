import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Brand from '../../components/Brand'
import type { ApiError } from '../../lib/api'
import { adminApi } from '../adminApi'
import PasswordField from '../PasswordField'

/** Step 1: ask for a reset link by email. */
export function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    document.title = 'Forgot password'
  }, [])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      setSent((await adminApi.forgotPassword(email)).message)
    } catch (err) {
      const apiErr = err as ApiError
      setError(apiErr.fields?.email?.[0] ?? apiErr.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="adm-login">
      <form className="adm-login__card" onSubmit={submit} noValidate>
        <div className="adm-brand adm-brand--dark"><Brand sub="Admin panel" /></div>
        <h1>Forgot password</h1>
        {sent ? (
          <>
            <p className="adm-alert adm-alert--ok" role="status">{sent}</p>
            <p className="adm-muted adm-small">Check your inbox and spam folder. The link opens a page where you choose a new password.</p>
          </>
        ) : (
          <>
            <p className="adm-muted adm-small">Enter the email you sign in with. We'll email you a link to choose a new password.</p>
            <div className="adm-field">
              <label htmlFor="fp-email">Email</label>
              <input id="fp-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required autoFocus />
            </div>
            {error && <p className="adm-alert adm-alert--error">{error}</p>}
            <button className="adm-btn adm-btn--primary adm-btn--block" disabled={busy || !email}>
              {busy ? 'Sending…' : 'Send reset link'}
            </button>
          </>
        )}
        <p className="adm-login__alt"><Link to="/admin/login">← Back to sign in</Link></p>
      </form>
    </div>
  )
}

/** Step 2: the page the emailed link opens. */
export function ResetPassword() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const token = params.get('token') ?? ''
  const email = params.get('email') ?? ''
  const [pw, setPw] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const mismatch = confirm.length > 0 && pw !== confirm

  useEffect(() => {
    document.title = 'Choose a new password'
  }, [])

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (mismatch) return
    setBusy(true)
    setError(null)
    setErrors({})
    try {
      setDone((await adminApi.resetPassword(email, token, pw, confirm)).message)
      setTimeout(() => navigate('/admin/login', { replace: true }), 2500)
    } catch (err) {
      const apiErr = err as ApiError
      setErrors(apiErr.fields ?? {})
      setError(apiErr.fields?.token?.[0] ?? (Object.keys(apiErr.fields ?? {}).length ? null : apiErr.message))
    } finally {
      setBusy(false)
    }
  }

  const broken = !token || !email

  return (
    <div className="adm-login">
      <form className="adm-login__card" onSubmit={submit} noValidate>
        <div className="adm-brand adm-brand--dark"><Brand sub="Admin panel" /></div>
        <h1>Choose a new password</h1>
        {broken ? (
          <p className="adm-alert adm-alert--error">This link is incomplete. Open the link from the email again, or ask for a new one.</p>
        ) : done ? (
          <p className="adm-alert adm-alert--ok" role="status">{done} Taking you to sign in…</p>
        ) : (
          <>
            <p className="adm-muted adm-small">For {email}. At least 10 characters, with letters and numbers.</p>
            <PasswordField id="rp-new" label="New password" value={pw} onChange={setPw} autoComplete="new-password" error={errors.password?.[0]} showStrength />
            <PasswordField id="rp-confirm" label="Confirm new password" value={confirm} onChange={setConfirm} autoComplete="new-password" error={mismatch ? 'The new passwords do not match.' : undefined} />
            {error && <p className="adm-alert adm-alert--error">{error}</p>}
            <button className="adm-btn adm-btn--primary adm-btn--block" disabled={busy || !pw || !confirm || mismatch}>
              {busy ? 'Saving…' : 'Save new password'}
            </button>
          </>
        )}
        <p className="adm-login__alt">
          {broken || error ? <Link to="/admin/forgot-password">Ask for a new link</Link> : <Link to="/admin/login">← Back to sign in</Link>}
        </p>
      </form>
    </div>
  )
}
