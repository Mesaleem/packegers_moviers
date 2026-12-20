import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import Brand from '../components/Brand'
import Icon from '../components/Icon'
import { useSettings } from '../lib/settings'
import { adminApi, type Counts } from './adminApi'
import { useAdminAuth } from './auth'

const POLL_MS = 30000
const ALERTS_KEY = 'se_admin_alerts'

const alertsWanted = () => {
  try {
    return localStorage.getItem(ALERTS_KEY) === '1'
  } catch {
    return false
  }
}
const canNotify = () => typeof Notification !== 'undefined'

/** Desktop notification + short beep for new leads (only if the admin turned alerts on). */
function notifyNewLeads(n: number) {
  if (!alertsWanted()) return
  try {
    const ctx = new AudioContext()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.frequency.value = 880
    gain.gain.setValueAtTime(0.15, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4)
    osc.connect(gain).connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.4)
  } catch {
    /* sound blocked */
  }
  if (canNotify() && Notification.permission === 'granted') {
    const note = new Notification(`${n} new ${n === 1 ? 'lead' : 'leads'}`, { body: 'Open the admin panel to call back.', tag: 'new-leads' })
    note.onclick = () => {
      window.focus()
      window.location.assign('/admin/leads?status=new')
    }
  }
}

export default function AdminLayout() {
  const { user, logout } = useAdminAuth()
  const site = useSettings()
  const [open, setOpen] = useState(false)
  const [counts, setCounts] = useState<Counts | null>(null)
  const [fresh, setFresh] = useState(0) // leads that arrived while this tab was open
  const lastId = useRef<number | null>(null)
  const { pathname } = useLocation()
  const [alertsOn, setAlertsOn] = useState(() => alertsWanted() && (!canNotify() || Notification.permission === 'granted'))

  async function toggleAlerts() {
    const next = !alertsOn
    if (next && canNotify() && Notification.permission !== 'granted') {
      const p = await Notification.requestPermission()
      if (p !== 'granted') return // browser refused; leave alerts off
    }
    try {
      localStorage.setItem(ALERTS_KEY, next ? '1' : '0')
    } catch {
      /* ignore */
    }
    setAlertsOn(next)
  }

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  // Poll for new leads so the team sees them without refreshing.
  useEffect(() => {
    let alive = true
    const load = () =>
      adminApi
        .counts()
        .then((c) => {
          if (!alive) return
          if (lastId.current !== null && c.latest_lead_id > lastId.current) {
            const n = c.latest_lead_id - lastId.current
            setFresh((x) => x + n)
            notifyNewLeads(n)
          }
          lastId.current = c.latest_lead_id
          setCounts(c)
        })
        .catch(() => {})
    load()
    const t = setInterval(load, POLL_MS)
    return () => {
      alive = false
      clearInterval(t)
    }
  }, [])

  useEffect(() => {
    if (pathname.startsWith('/admin/leads')) setFresh(0)
  }, [pathname])

  useEffect(() => {
    const due = counts?.calls_due ?? 0
    document.title = `${due ? `(${due}) ` : ''}Admin | ${site.short_name}`
  }, [counts, site.short_name])

  const nav = [
    { to: '/admin', label: 'Dashboard', icon: 'home', end: true },
    { to: '/admin/leads', label: 'Leads', icon: 'users', badge: counts?.new_leads },
    { to: '/admin/messages', label: 'Messages', icon: 'mail', badge: counts?.unread_messages },
    { to: '/admin/reports', label: 'Reports', icon: 'chart' },
    { to: '/admin/services', label: 'Services', icon: 'box' },
    { to: '/admin/testimonials', label: 'Testimonials', icon: 'star' },
    ...(user?.is_super_admin ? [{ to: '/admin/seo', label: 'SEO', icon: 'globe' }] : []),
    { to: '/admin/settings', label: 'Settings', icon: 'shield' },
    { to: '/admin/profile', label: 'Profile & password', icon: 'users' },
    ...(user?.is_super_admin
      ? [
          { to: '/admin/users', label: 'Users', icon: 'users' },
          { to: '/admin/activity', label: 'Activity', icon: 'clock' },
          { to: '/admin/deploy', label: 'Deploy', icon: 'truck' },
        ]
      : []),
  ]

  return (
    <div className="adm">
      <aside className={`adm-side ${open ? 'is-open' : ''}`}>
        <Link to="/admin" className="adm-brand">
          <Brand variant="light" sub={user?.is_super_admin ? 'Super Admin' : 'Admin'} />
        </Link>
        <nav className="adm-nav">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `adm-nav__link ${isActive ? 'is-active' : ''}`}>
              <Icon name={n.icon} size={19} />
              {n.label}
              {!!n.badge && <span className="adm-nav__badge">{n.badge}</span>}
            </NavLink>
          ))}
        </nav>
        <a href="/" target="_blank" rel="noreferrer" className="adm-nav__link adm-nav__site">
          <Icon name="globe" size={19} /> View website
        </a>
      </aside>
      {open && <div className="adm-scrim" onClick={() => setOpen(false)} />}

      <div className="adm-main">
        <header className="adm-top">
          <button className="adm-menu" onClick={() => setOpen(true)} aria-label="Open menu">
            <Icon name="menu" />
          </button>
          {!!counts?.calls_due && (
            <Link to="/admin/leads?callback=due" className="adm-due">
              <span className="adm-due__dot" />
              {counts.calls_due}
              <span className="adm-hide-sm">&nbsp;{counts.calls_due === 1 ? 'customer is' : 'customers are'} waiting for a call</span>
              <span className="adm-show-sm">&nbsp;to call</span>
            </Link>
          )}
          <div className="adm-top__user">
            <button
              className={`adm-btn adm-btn--ghost adm-alerts-btn ${alertsOn ? 'is-on' : ''}`}
              onClick={toggleAlerts}
              aria-pressed={alertsOn}
              title={alertsOn ? 'You get a notification and a sound for new leads while the admin panel is open' : 'Get a notification and a sound when a new lead arrives'}
            >
              <span aria-hidden="true">{alertsOn ? '🔔' : '🔕'}</span>
              <span className="adm-hide-sm">{alertsOn ? 'Alerts on' : 'Turn on alerts'}</span>
            </button>
            <Link to="/admin/profile" className="adm-top__profile" title="Profile and password">
              <span className="adm-avatar">{user?.name.slice(0, 1).toUpperCase()}</span>
              <span className="adm-top__name">
                <strong>{user?.name}</strong>
                <small>{user?.email}</small>
              </span>
              <span className="adm-top__plink">Profile</span>
            </Link>
            <button className="adm-btn adm-btn--ghost" onClick={logout}>
              Log out
            </button>
          </div>
        </header>
        {fresh > 0 && (
          <Link to="/admin/leads?status=new" className="adm-toast" onClick={() => setFresh(0)}>
            <Icon name="phone" size={18} /> {fresh} new {fresh === 1 ? 'lead' : 'leads'} just came in - view
          </Link>
        )}
        <div className="adm-content">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
