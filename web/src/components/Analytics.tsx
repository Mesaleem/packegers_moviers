import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const preference = 'gharshift.analytics.v1'
type Choice = 'allow' | 'decline' | null

function readChoice(): Choice {
  try {
    const choice = localStorage.getItem(preference)
    return choice === 'allow' || choice === 'decline' ? choice : null
  } catch {
    return null
  }
}

declare global {
  interface Window {
    dataLayer?: IArguments[]
    [key: `ga-disable-${string}`]: boolean
  }
}

function tag(..._args: unknown[]) {
  ;(window.dataLayer ??= []).push(arguments)
}

// Never put query strings, form fields or customer contact data in events.
const landingPage = location.origin + location.pathname
let vitalsStarted = false
let reportTo: string | null = null

// Core Web Vitals describe a document load, including any later client-side navigation.
async function observeVitals() {
  if (vitalsStarted) return
  const { onCLS, onLCP, onINP } = await import('web-vitals')
  if (!reportTo || vitalsStarted) return
  vitalsStarted = true
  const report = ({ name, value, rating }: import('web-vitals').Metric) => {
    if (!reportTo || window[`ga-disable-${reportTo}`]) return
    tag('event', 'web_vital', {
      send_to: reportTo, page_location: landingPage, page_referrer: '',
      metric_name: name, metric_value: Number(value.toFixed(4)), metric_rating: rating,
    })
  }
  onLCP(report)
  onINP(report)
  onCLS(report)
}

export default function Analytics({ measurement }: { measurement: string }) {
  const { pathname } = useLocation()
  const [choice, setChoice] = useState(readChoice)
  const [open, setOpen] = useState(!choice)
  const valid = /^G-[A-Z0-9]{6,20}$/.test(measurement)

  function choose(value: 'allow' | 'decline') {
    try { localStorage.setItem(preference, value) } catch { /* session only */ }
    setChoice(value)
    setOpen(false)
  }

  useEffect(() => {
    const show = () => setOpen(true)
    window.addEventListener('analytics-choice', show)
    return () => window.removeEventListener('analytics-choice', show)
  }, [])

  useEffect(() => {
    if (!valid || choice !== 'allow') return
    const disable = `ga-disable-${measurement}` as const
    window[disable] = false
    if (!document.getElementById('ga-tag')) {
      const script = document.createElement('script')
      script.id = 'ga-tag'
      script.async = true
      script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurement
      tag('set', 'send_page_view', false)
      tag('js', new Date())
      document.head.append(script)
    }
    const track = (name: string) => tag('event', name, { send_to: measurement })
    // Wait for the layout to set this route's title. Ignore cancelled effects.
    let cancelled = false
    queueMicrotask(() => {
      if (cancelled) return
      tag('config', measurement, {
        send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
        page_location: location.origin + pathname, page_title: document.title, page_referrer: '',
      })
      track('page_view')
    })
    reportTo = measurement
    void observeVitals().catch(() => { /* optional metrics must never interrupt enquiries */ })
    const lead = () => track('generate_lead')
    const contact = () => track('contact_submit')
    const click = (event: MouseEvent) => {
      const href = event.target instanceof Element ? event.target.closest('a')?.href : ''
      if (href?.startsWith('tel:')) track('phone_click')
      if (href?.startsWith('https://wa.me/')) track('whatsapp_click')
    }
    window.addEventListener('quote-received', lead)
    window.addEventListener('message-received', contact)
    document.addEventListener('click', click)
    return () => {
      cancelled = true
      reportTo = null
      window[disable] = true
      window.removeEventListener('quote-received', lead)
      window.removeEventListener('message-received', contact)
      document.removeEventListener('click', click)
    }
  }, [choice, measurement, pathname, valid])

  if (!open || !valid) return null
  return (
    <aside className="analytics-notice" aria-label="Analytics preferences">
      <strong>Allow optional analytics?</strong>
      <p>Help us measure site speed, visits and enquiries with Google Analytics. <Link to="/privacy">Privacy policy</Link></p>
      <button className="btn btn--ghost" onClick={() => choose('decline')}>Decline</button>
      <button className="btn btn--primary" onClick={() => choose('allow')}>Allow</button>
    </aside>
  )
}
