import { useEffect, type ReactNode } from 'react'
import Icon from '../components/Icon'
import { callbackInfo, statusLabel, type Lead, type LeadStatus, type Paginated } from './adminApi'

/** "Call now" (red, blinking while unanswered) or the scheduled callback time. */
export function CallbackTag({ lead }: { lead: Pick<Lead, 'callback_type' | 'callback_at' | 'status'> }) {
  const c = callbackInfo(lead)
  return (
    <span className={`adm-cb ${c.urgent ? 'adm-cb--urgent' : ''} ${c.scheduled ? 'adm-cb--sched' : ''}`}>
      <Icon name={c.scheduled ? 'clock' : 'phone'} size={14} />
      {c.label}
    </span>
  )
}

export function StatusBadge({ status }: { status: LeadStatus }) {
  return <span className={`adm-badge adm-badge--${status}`}>{statusLabel[status] ?? status}</span>
}

export function PageHeader({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="adm-head">
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {actions && <div className="adm-head__actions">{actions}</div>}
    </div>
  )
}

export function Pagination<T>({ page, onPage }: { page: Paginated<T>; onPage: (p: number) => void }) {
  if (page.last_page <= 1) return null
  return (
    <div className="adm-pager">
      <span>
        {page.from}–{page.to} of {page.total}
      </span>
      <div>
        <button className="adm-btn adm-btn--ghost" disabled={page.current_page <= 1} onClick={() => onPage(page.current_page - 1)}>
          Previous
        </button>
        <button
          className="adm-btn adm-btn--ghost"
          disabled={page.current_page >= page.last_page}
          onClick={() => onPage(page.current_page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  )
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="adm-modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={onClose}>
      <div className="adm-modal__card" onMouseDown={(e) => e.stopPropagation()}>
        <div className="adm-modal__head">
          <h2>{title}</h2>
          <button className="adm-icon-btn" onClick={onClose} aria-label="Close">
            <Icon name="close" size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <div className="adm-empty">{children}</div>
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`adm-toggle ${checked ? 'is-on' : ''}`}
      onClick={() => onChange(!checked)}
    >
      <span />
    </button>
  )
}
