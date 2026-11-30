import { useState } from 'react'

type Props = {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  autoComplete: string
  error?: string
  showStrength?: boolean
}

/** Password input with a Show/Hide toggle and optional rule checklist. */
export default function PasswordField({ id, label, value, onChange, autoComplete, error, showStrength }: Props) {
  const [visible, setVisible] = useState(false)
  const rules = [
    { ok: value.length >= 10, text: '10+ characters' },
    { ok: /[a-z]/i.test(value), text: 'a letter' },
    { ok: /\d/.test(value), text: 'a number' },
  ]
  return (
    <div className="adm-field">
      <label htmlFor={id}>{label}</label>
      <div className="adm-pw">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-err` : undefined}
        />
        <button type="button" className="adm-pw__toggle" onClick={() => setVisible((v) => !v)} aria-pressed={visible} aria-label={visible ? 'Hide password' : 'Show password'}>
          {visible ? 'Hide' : 'Show'}
        </button>
      </div>
      {showStrength && value && (
        <ul className="adm-pw__rules" aria-label="Password rules">
          {rules.map((r) => (
            <li key={r.text} className={r.ok ? 'is-ok' : ''}>
              {r.ok ? '✓' : '○'} {r.text}
            </li>
          ))}
        </ul>
      )}
      {error && <em id={`${id}-err`}>{error}</em>}
    </div>
  )
}
