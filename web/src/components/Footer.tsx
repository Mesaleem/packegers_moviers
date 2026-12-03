import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { useFetch } from '../lib/hooks'
import { telHref, useSettings, waHref } from '../lib/settings'
import Brand from './Brand'
import Icon from './Icon'

export default function Footer() {
  const s = useSettings()
  const { data: services } = useFetch(api.services)
  const year = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <Brand variant="light" />
          <p className="footer__about">{s.tagline}</p>
          <div className="footer__contact">
            <a href={telHref(s.phone)}>
              <Icon name="phone" size={18} /> {s.phone}
            </a>
            {s.extra_phones.map((p, i) => (
              <a href={telHref(p.number)} key={i}>
                <Icon name="phone" size={18} /> {p.number}
                {p.label ? ` (${p.label})` : ''}
              </a>
            ))}
            <a href={waHref(s.whatsapp)} target="_blank" rel="noreferrer">
              <Icon name="whatsapp" size={18} /> WhatsApp: +{s.whatsapp}
            </a>
            <a href={`mailto:${s.email}`}>
              <Icon name="mail" size={18} /> {s.email}
            </a>
            <span>
              <Icon name="pin" size={18} /> {s.address}
            </span>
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
            <li><Link to="/contact">Contact</Link></li>
            <li><Link to="/privacy">Privacy policy</Link></li>
          </ul>
        </div>

      </div>

      <div className="footer__bottom">
        <div className="container footer__bottom-inner">
          <span>
            &copy; {year} {s.name}. All rights reserved.
          </span>
          {s.gstin && <span>GSTIN: {s.gstin}</span>}
        </div>
      </div>
    </footer>
  )
}
