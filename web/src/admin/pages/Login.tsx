import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Brand from '../../components/Brand'
import type { ApiError } from '../../lib/api'
import { useAdminAuth } from '../auth'
import PasswordField from '../PasswordField'

export default function Login() {
  const { user, login } = useAdminAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    document.title = 'Admin login'
  }, [])

  const from = (location.state as { from?: string } | null)?.from ?? '/admin'
  if (user) return <Navigate to={from} replace />

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await login(email, password)
      navigate(from, { replace: true })
    } catch (err) {
      const apiErr = err as ApiError
      setError(apiErr.fields?.email?.[0] ?? apiErr.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="adm-login">
      <form className="adm-login__card" onSubmit={submit}>
        <div className="adm-brand adm-brand--dark">
          <Brand sub="Admin panel" />
        </div>
        <h1>Sign in</h1>
        <label className="adm-field">
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required autoFocus />
        </label>
        <PasswordField id="login-pw" label="Password" value={password} onChange={setPassword} autoComplete="current-password" />
        {error && <p className="adm-alert adm-alert--error">{error}</p>}
        <button className="adm-btn adm-btn--primary adm-btn--block" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <p className="adm-login__alt"><Link to="/admin/forgot-password">Forgot password?</Link></p>
      </form>
    </div>
  )
}
