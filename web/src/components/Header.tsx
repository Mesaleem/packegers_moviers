import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useNavigationData } from '../lib/hooks'
import { telHref, useSettings, waHref } from '../lib/settings'
import Brand from './Brand'
import Icon from './Icon'

const links = [
  { to: '/', label: 'Home' },
  { to: '/services', label: 'Services' },
  { to: '/moving-charges-mumbai', label: 'Prices' },
  { to: '/locations', label: 'Areas' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export default function Header() {
  const s = useSettings()
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { data: navigation } = useNavigationData()

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  return (
    <header className="header">
      <div className="topbar">
        <div className="container topbar__inner">
          <span>
            <Icon name="clock" size={15} /> {s.hours}
          </span>
          {s.whatsapp && (
            <a href={waHref(s.whatsapp)} target="_blank" rel="noreferrer" className="hide-sm">
              <Icon name="whatsapp" size={15} /> WhatsApp: +{s.whatsapp}
            </a>
          )}
          {s.email && (
            <a href={`mailto:${s.email}`} className="hide-sm">
              <Icon name="mail" size={15} /> {s.email}
            </a>
          )}
        </div>
      </div>

      <div className="container header__inner">
        <Link to="/" aria-label={`${s.name} home`}>
          <Brand />
        </Link>

        <nav className={`nav ${open ? 'nav--open' : ''}`} aria-label="Main">
          {links.filter((l) => l.to !== '/locations' || navigation?.groups.locations).map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} className={({ isActive }) => `nav__link ${isActive ? 'is-active' : ''}`}>
              {l.label}
            </NavLink>
          ))}
          <Link to="/get-quote" className="btn btn--primary nav__cta-mobile">
            Get Free Quote
          </Link>
        </nav>

        <div className="header__actions">
          {s.phone && (
            <a href={telHref(s.phone)} className="header__call">
              <span className="header__call-icon">
                <Icon name="phone" size={18} />
              </span>
              <span className="header__call-text">
                <small>Call for a quick callback</small>
                <strong>{s.phone}</strong>
              </span>
            </a>
          )}
          <Link to="/get-quote" className="btn btn--primary hide-sm">
            Get Free Quote
          </Link>
          <button className="menu-btn" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}>
            <Icon name={open ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
    </header>
  )
}
