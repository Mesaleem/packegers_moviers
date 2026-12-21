import { Link } from 'react-router-dom'
import { useNavigationData, useServices } from '../lib/hooks'
import { mapDirectionsUrl, telHref, useSettings, waHref } from '../lib/settings'
import Brand from './Brand'
import Icon from './Icon'

export default function Footer() {
  const s = useSettings()
  const { data: services } = useServices()
  const { data: navigation } = useNavigationData()
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <Brand variant="light" />
          <p className="footer__about">{s.tagline}</p>
          <div className="footer__contact">
            {s.phone && (
              <a href={telHref(s.phone)}>
                <Icon name="phone" size={18} /> {s.phone}
              </a>
            )}
            {s.extra_phones.map((p, i) => (
              <a href={telHref(p.number)} key={i}>
                <Icon name="phone" size={18} /> {p.number}
                {p.label ? ` (${p.label})` : ''}
              </a>
            ))}
            {s.whatsapp && (
              <a href={waHref(s.whatsapp)} target="_blank" rel="noreferrer">
                <Icon name="whatsapp" size={18} /> WhatsApp: +{s.whatsapp}
              </a>
            )}
            {s.email && (
              <a href={`mailto:${s.email}`}>
                <Icon name="mail" size={18} /> {s.email}
              </a>
            )}
            <span><Icon name="clock" size={18} /> {s.hours}</span>
            {navigation?.groups.locations && (
              <Link to="/locations"><Icon name="pin" size={18} /> Mumbai, Thane and Navi Mumbai</Link>
            )}
            {s.address && (
              s.map_query ? (
                <a href={mapDirectionsUrl(s.map_query)} target="_blank" rel="noreferrer">
                  <Icon name="pin" size={18} /> Office · {s.address}
                </a>
              ) : (
                <span><Icon name="pin" size={18} /> Office · {s.address}</span>
              )
            )}
          </div>
        </div>

        <div>
          <h4>Services</h4>
          <ul>
            {services?.map((sv) => (
              <li key={sv.slug}>
                <Link to={`/services/${sv.slug}`}>{sv.name}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4>Company</h4>
          <ul>
            <li><Link to="/about">About us</Link></li>
            <li><Link to="/get-quote">Get a quote</Link></li>
            <li><Link to="/moving-charges-mumbai">Mumbai moving charges</Link></li>
            <li><Link to="/contact">Contact</Link></li>
            {Object.entries(navigation?.groups ?? {}).map(([kind, group]) => (
              <li key={kind}><Link to={'/' + kind}>{group[0]}</Link></li>
            ))}
            <li><Link to="/privacy">Privacy policy</Link></li>
          </ul>
        </div>

      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <span>
            &copy; {year} {s.name}. All rights reserved.
          </span>
          {navigation?.measurement && (
            <button className="analytics-choice" onClick={() => window.dispatchEvent(new Event('analytics-choice'))}>
              Analytics preferences
            </button>
          )}
          {s.gstin && <span>GSTIN: {s.gstin}</span>}
        </div>
      </div>
    </footer>
  )
}
