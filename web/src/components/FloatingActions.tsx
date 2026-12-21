import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { telHref, useSettings, waHref } from '../lib/settings'
import Icon from './Icon'

const BUBBLE_KEY = 'se_call_bubble_closed'

/**
 * Blinking "Call Now" button (with a closable bubble) and WhatsApp button on desktop;
 * sticky Call / WhatsApp / Quote bar on mobile.
 */
export default function FloatingActions() {
  const s = useSettings()
  const [bubble, setBubble] = useState(false)

  // Show the bubble a few seconds after load, unless the visitor closed it this session.
  useEffect(() => {
    let closed = false
    try {
      closed = sessionStorage.getItem(BUBBLE_KEY) === '1'
    } catch {
      /* storage blocked */
    }
    if (closed) return
    const t = setTimeout(() => setBubble(true), 2500)
    return () => clearTimeout(t)
  }, [])

  const closeBubble = () => {
    setBubble(false)
    try {
      sessionStorage.setItem(BUBBLE_KEY, '1')
    } catch {
      /* ignore */
    }
  }

  return (
    <>
      <div className="float-stack">
        {s.whatsapp && (
          <a className="wa-float" href={waHref(s.whatsapp)} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp">
            <Icon name="whatsapp" size={26} />
          </a>
        )}
        <div className="call-float">
          {s.phone && bubble && (
            <div className="call-float__bubble" role="status">
              <a href={telHref(s.phone)}>
                <span aria-hidden="true">👋</span> <strong>Call Now!</strong>
              </a>
              <button onClick={closeBubble} aria-label="Close">
                ×
              </button>
            </div>
          )}
          {s.phone && (
            <a className="call-float__btn" href={telHref(s.phone)} aria-label={`Call ${s.phone}`}>
              <Icon name="phone" size={26} />
            </a>
          )}
        </div>
      </div>

      <div className="mobile-bar">
        {s.phone && (
          <a href={telHref(s.phone)} className="mobile-bar__call">
            <Icon name="phone" size={20} /> Call
          </a>
        )}
        {s.whatsapp && (
          <a href={waHref(s.whatsapp)} target="_blank" rel="noreferrer">
            <Icon name="whatsapp" size={20} /> WhatsApp
          </a>
        )}
        <Link to="/get-quote" className="mobile-bar__primary" onClick={event => {
          // Stay on the current form so a pickup, service or partially filled inventory survives.
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          const pickup = document.querySelector<HTMLInputElement>('form.quote-card input[name="from_location"]')
          if (!pickup) return
          event.preventDefault()
          pickup.focus({ preventScroll: true })
          pickup.scrollIntoView({ block: 'start' })
        }}>
          Free Quote
        </Link>
      </div>
    </>
  )
}
