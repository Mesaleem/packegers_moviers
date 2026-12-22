import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { inr, type CoverageKind, type Navigation } from '../lib/api'
import { useNavigationData } from '../lib/hooks'
import Icon from './Icon'

const kinds: CoverageKind[] = ['locations', 'routes']

export function MovePlan() {
  const { pathname } = useLocation()
  const { data } = useNavigationData()
  const path = pathname.replace(/\/+$/, '') || '/'
  const plan = data?.plans?.[path]
  const rates = path === '/services/home-shifting' && data?.localRates
  if (!plan) return null
  const links = Object.entries(plan.links)
  return <>
    <h2>{plan.title}</h2>
    {rates && <>
      <p>These ranges cover standard packing for local moves up to {rates.distance} km. Your written quote follows a survey.</p>
      <ul className="service-rates">
        {Object.entries(rates.sizes).map(([size, rate]) => <li key={size}>
          <span>{rate.label} shifting</span><strong>{rate.range.map(inr).join(' – ')}</strong>
        </li>)}
      </ul>
    </>}
    <p>{plan.text}</p>
    {plan.example && <>
      <h3>{plan.example.heading}</h3>
      <p>{plan.example.description}</p>
    </>}
    {!!links.length && <ul className="move-plan-links">
      {links.map(([path, label]) => <li key={path}><Link to={path}>{label}</Link></li>)}
    </ul>}
  </>
}

export function CoverageLinks({ service, entry }: { service?: string; entry?: CoverageKind }) {
  const { pathname } = useLocation()
  const { data } = useNavigationData()
  if (!data) return null
  const sections = kinds.filter(kind => data.groups[kind] && (!service ||
    data.serviceLinks[kind]?.some(item => item.path === '/services/' + service)))
  const services = entry && data.serviceLinks[entry]
  const path = pathname.replace(/\/+$/, '') || '/'
  const linksFor = (kind: CoverageKind) => {
    const related = entry === kind ? data.related?.[path] : undefined
    return related ?? Object.keys(data.items).filter(href =>
      data.items[href].kind === kind && href !== path && !data.plans?.[path]?.links[href]).slice(0, 4)
  }
  if (!sections.length && !services?.length) return null
  if (!entry && !Object.keys(data.items).length && data.areas.length) {
    return (
      <section className="section section--tint">
        <div className="container">
          <h2>Where are you moving from?</h2>
          <p>{data.areas.map(({ zone }) => zone).join(' · ')}</p>
          <Link className="btn btn--ghost" to="/locations">Choose your pickup area <Icon name="arrow" size={16} /></Link>
        </div>
      </section>
    )
  }
  return (
    <section className="coverage-links section section--tint">
      <div className="container">
        <span className="eyebrow">Plan your move</span>
        <h2>Find a service or pickup area</h2>
        <div className="coverage-columns">
          {!!services?.length && <div>
            <h3>Moving services</h3>
            {services.map(item => <Link key={item.path} to={item.path}>{item.name}<Icon name="arrow" size={16} /></Link>)}
          </div>}
          {sections.map(kind => <div key={kind}>
            <h3>{data.groups[kind]![0]}</h3>
            {linksFor(kind).map(href =>
              <Link key={href} to={href}>{data.items[href].heading}<Icon name="arrow" size={16} /></Link>)}
            <Link className="coverage-all" to={'/' + kind}>All {kind === 'routes' ? 'intercity routes' : 'pickup areas'}<Icon name="arrow" size={16} /></Link>
          </div>)}
        </div>
      </div>
    </section>
  )
}

export function AreaDirectory({ data }: { data: Navigation }) {
  const [selected, setSelected] = useState('All areas')
  if (!data.areas.length) return null
  const groups = selected === 'All areas' ? data.areas : data.areas.filter(group =>
    selected === 'Mumbai' ? !['Thane', 'Navi Mumbai'].includes(group.zone) : group.zone === selected)
  return (
    <section className="container section">
      <span className="eyebrow">Mumbai, Thane and Navi Mumbai</span>
      <h2>Choose your pickup area</h2>
      <p>Select a neighbourhood to fill in your pickup location. You can edit it before requesting a quote.</p>
      <div className="area-options" role="group" aria-label="Filter pickup areas">
        {['All areas', 'Mumbai', 'Thane', 'Navi Mumbai'].map(city =>
          <button key={city} type="button" className={`btn ${selected === city ? 'btn--primary' : 'btn--ghost'}`}
            aria-pressed={selected === city} onClick={() => setSelected(city)}>{city}</button>)}
      </div>
      <div className="pickup-zones">
        {groups.map(({ zone, areas }) => <div key={zone}>
          <h3>{zone}</h3>
          <div>
            {areas.map(area => <Link key={area.slug} to={'/get-quote?from=' + encodeURIComponent(area.pickup)}>{area.name}</Link>)}
          </div>
        </div>)}
      </div>
    </section>
  )
}
