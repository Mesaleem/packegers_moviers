import { useParams } from 'react-router-dom'
import { CtaBanner, Faq, ServiceCard } from '../components/Blocks'
import Icon from '../components/Icon'
import PageHero from '../components/PageHero'
import QuoteForm from '../components/QuoteForm'
import { api, inr } from '../lib/api'
import { useFetch, usePageMeta } from '../lib/hooks'
import { useSettings } from '../lib/settings'
import NotFound from './NotFound'

const moveTypeFor: Record<string, string> = {
  'home-shifting': 'home',
  'office-relocation': 'office',
  'intercity-moving': 'intercity',
  'car-bike-transport': 'vehicle',
  storage: 'storage',
  'international-relocation': 'international',
  'packing-only': 'home',
}

export default function ServiceDetail() {
  const { slug = '' } = useParams()
  const s = useSettings()
  const { data: service, error, loading } = useFetch(() => api.service(slug), [slug])
  const { data: all } = useFetch(api.services)

  usePageMeta(service ? `${service.name} in Mumbai | ${s.name}` : s.name, service?.summary)

  if (error) return <NotFound />
  if (loading || !service) return <div className="container section"><div className="skeleton skeleton--tall" /></div>

  const others = all?.filter((x) => x.slug !== slug).slice(0, 3) ?? []

  return (
    <>
      <PageHero eyebrow="Service" title={`${service.name} in Mumbai`} text={service.summary} crumb={service.name}>
        {service.starting_price && (
          <p className="page-hero__price">
            Starting from <strong>{inr(service.starting_price)}</strong>
          </p>
        )}
      </PageHero>

      <section className="section">
        <div className="container split">
          <div className="prose">
            <h2>What's included</h2>
            <p>{service.description}</p>
            {service.highlights && (
              <ul className="ticks">
                {service.highlights.map((h) => (
                  <li key={h}>
                    <Icon name="check" size={18} /> {h}
                  </li>
                ))}
              </ul>
            )}
            <h2>Common questions</h2>
            <Faq />
          </div>
          <aside className="split__aside">
            <QuoteForm
              title={`Quote for ${service.name.toLowerCase()}`}
              source={`service-${slug}`}
              initial={{ move_type: moveTypeFor[slug] ?? 'home' }}
            />
          </aside>
        </div>
      </section>

      {others.length > 0 && (
        <section className="section section--tint">
          <div className="container">
            <h2 className="center">Other services</h2>
            <div className="grid grid--3">
              {others.map((o) => (
                <ServiceCard key={o.slug} service={o} />
              ))}
            </div>
          </div>
        </section>
      )}
      <CtaBanner />
    </>
  )
}
