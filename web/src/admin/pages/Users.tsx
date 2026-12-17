import { useEffect, useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import type { ApiError } from '../../lib/api'
import { adminApi, fmtDateTime, type PanelUser } from '../adminApi'
import { useAdminAuth } from '../auth'
import PasswordField from '../PasswordField'
import { Modal, PageHeader } from '../ui'

const when = (iso: string | null) => (iso ? fmtDateTime(iso) : '—')

export default function Users() {
  const { user } = useAdminAuth()
  const [items, setItems] = useState<PanelUser[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [adding, setAdding] = useState(false)
  const [resetting, setResetting] = useState<PanelUser | null>(null)

  const load = () => adminApi.users().then(setItems).catch((e: Error) => setError(e.message))

  useEffect(() => {
    if (user?.is_super_admin) load()
  }, [user?.is_super_admin])

  if (!user?.is_super_admin) return <Navigate to="/admin" replace />

  async function remove(u: PanelUser) {
    if (!window.confirm(`Delete ${u.email}? They will not be able to sign in again.`)) return
    try {
      await adminApi.deleteUser(u.id)
      setNotice(`${u.email} deleted.`)
      load()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  return (
    <>
      <PageHeader
        title="Users"
        sub="Everyone who can sign in to this panel. Passwords are stored encrypted, so they can be reset but never viewed."
        actions={
          <button className="adm-btn adm-btn--primary" onClick={() => setAdding(true)}>
            + Add user
          </button>
        }
      />
      {error && <p className="adm-alert adm-alert--error">{error}</p>}
      {notice && <p className="adm-alert">{notice}</p>}
      {!items ? (
        <div className="adm-skel" />
      ) : (
        <div className="adm-panel adm-panel--flush">
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Role</th>
                  <th>Created</th>
                  <th>Last sign-in</th>
                  <th>Last active</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {items.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <strong>{u.name}</strong>
                      <div className="adm-muted adm-small">{u.email}</div>
                    </td>
                    <td>{u.is_super_admin ? 'Super admin' : u.is_admin ? 'Admin' : 'No access'}</td>
                    <td>{when(u.created_at)}</td>
                    <td>{when(u.last_login_at)}</td>
                    <td>{when(u.last_seen_at)}</td>
                    <td>
                      {u.id !== user.id && (
                        <button className="adm-btn adm-btn--ghost" onClick={() => setResetting(u)}>
                          Reset password
                        </button>
                      )}
                      {!u.is_super_admin && (
                        <button className="adm-btn adm-btn--danger-link" onClick={() => remove(u)}>
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {adding && (
        <UserForm
          onClose={() => setAdding(false)}
          onSaved={(email) => {
            setAdding(false)
            setNotice(`${email} can now sign in.`)
            load()
          }}
        />
      )}
      {resetting && (
        <ResetForm
          target={resetting}
          onClose={() => setResetting(null)}
          onSaved={(message) => {
            setResetting(null)
            setNotice(message)
          }}
        />
      )}
    </>
  )
}

function UserForm({ onClose, onSaved }: { onClose: () => void; onSaved: (email: string) => void }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string[]>>({})
  const [saving, setSaving] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      await adminApi.createUser({ name, email, password })
      onSaved(email)
    } catch (err) {
      setErrors((err as ApiError).fields ?? {})
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title="Add user" onClose={onClose}>
      <form onSubmit={submit} className="adm-form">
        <label className="adm-field">
          <span>Name</span>
          <input className="adm-input" value={name} onChange={(e) => setName(e.target.value)} required />
          {errors.name && <em>{errors.name[0]}</em>}
        </label>
        <label className="adm-field">
          <span>Email</span>
          <input className="adm-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          {errors.email && <em>{errors.email[0]}</em>}
        </label>
        <label className="adm-field">
          <span>Role</span>
          <input className="adm-input" value="Admin" readOnly />
        </label>
        <PasswordField id="new-user-pw" label="Password" value={password} onChange={setPassword} autoComplete="new-password" error={errors.password?.[0]} showStrength />
        <div className="adm-form__foot">
          <button type="button" className="adm-btn adm-btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="adm-btn adm-btn--primary" disabled={saving}>
            {saving ? 'Saving…' : 'Add user'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function ResetForm({ target, onClose, onSaved }: { target: PanelUser; onClose: () => void; onSaved: (message: string) => void }) {
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string>()
  const [saving, setSaving] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      onSaved((await adminApi.resetUserPassword(target.id, password)).message)
    } catch (err) {
      const a = err as ApiError
      setError(a.fields?.password?.[0] ?? a.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={`Reset password: ${target.email}`} onClose={onClose}>
      <form onSubmit={submit} className="adm-form">
        <PasswordField id="reset-user-pw" label="New password" value={password} onChange={setPassword} autoComplete="new-password" error={error} showStrength />
        <div className="adm-form__foot">
          <button type="button" className="adm-btn adm-btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button className="adm-btn adm-btn--primary" disabled={saving}>
            {saving ? 'Saving…' : 'Reset password'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
