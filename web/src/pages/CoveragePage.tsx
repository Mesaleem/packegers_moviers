import { Link, useLocation } from 'react-router-dom'
import { AreaDirectory, CoverageLinks, MovePlan } from '../components/CoverageLinks'
import MovingDetails from '../components/MovingDetails'
import { CtaBanner } from '../components/Blocks'
import Icon from '../components/Icon'
import PageHero from '../components/PageHero'
import QuoteForm from '../components/QuoteForm'
import { api, initialSite, type Coverage, type CoverageKind } from '../lib/api'
import { useFetch, useNavigationData } from '../lib/hooks'
import NotFound from './NotFound'

export default function CoveragePage() {
  const path = useLocation().pathname.replace(/\/+$/, '')
  const { data, loading, error } = useNavigationData()
  if (!data) return <p className="container section">{loading ? 'Loading…' : error}</p>
  const entry = data.items[path]
  if (entry) return <Detail key={path} path={path} entry={entry} />
  const group = data.groups[path.slice(1) as CoverageKind]
  if (!group) return <NotFound />
  const items = Object.entries(data.items).filter(([, item]) => '/' + item.kind === path)
  return (
    <>
      <PageHero title={group[0]} text={group[1]} />
      {path === '/locations' && <AreaDirectory data={data} />}
      {!!items.length && <section className="section container grid grid--3">
        {items.map(([href, item]) => (
          <Link key={href} to={href} className="service-card">
            <span className="eyebrow">{item.origin}{item.destination && ' → ' + item.destination}</span>
            <h2>{item.heading}</h2>
            <p>{item.summary}</p>
            <span className="service-card__foot">View details <Icon name="arrow" size={18} /></span>
          </Link>
        ))}
      </section>}
      <CtaBanner />
    </>
  )
}

function Detail({ path, entry }: { path: string; entry: Coverage }) {
  const { data: body, loading, error } = useFetch(() => api.coverage(path), [],
    initialSite.path === path ? initialSite.body : null)
  const route = entry.kind === 'routes'
  return (
    <>
      <PageHero title={entry.heading} text={entry.summary} eyebrow={route ? 'Intercity routes' : 'Service areas'}
        crumb={route ? entry.origin + ' to ' + entry.destination : entry.origin} parent={entry.kind} />
      <section className="section container split">
        <article className="prose">
          <MovePlan />
          {body ? <MovingDetails body={body} /> : <p>{loading ? 'Loading…' : error}</p>}
          <Link to="/services" className="btn btn--ghost">Explore moving services</Link>
        </article>
        <aside><QuoteForm source={(entry.kind + '/' + entry.slug).slice(0, 40)} initial={{
          from_location: entry.origin, to_location: entry.destination ?? '', move_type: route ? 'intercity' : entry.slug === 'bkc' ? 'office' : 'home',
        }} /></aside>
      </section>
      <CoverageLinks entry={entry.kind} />
    </>
  )
}
