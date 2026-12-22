import { useParams } from 'react-router-dom'
import questions from '../../../api/resources/seo/service-questions.json'
import { CoverageLinks, MovePlan } from '../components/CoverageLinks'
import { CtaBanner, Faq, ServiceCard } from '../components/Blocks'
import Icon from '../components/Icon'
import PageHero from '../components/PageHero'
import QuoteForm from '../components/QuoteForm'
import { serviceHeading } from '../lib/seo'
import { inr } from '../lib/api'
import { useServices } from '../lib/hooks'
import { telHref, useSettings } from '../lib/settings'
import NotFound from './NotFound'

const moveTypeFor: Record<string, string> = {
  'home-shifting': 'home',
  'office-relocation': 'office',
  'single-item-shifting': 'items',
  'intercity-moving': 'intercity',
  'car-bike-transport': 'vehicle',
  storage: 'storage',
  'international-relocation': 'international',
  'packing-only': 'home',
}

export default function ServiceDetail() {
  const { slug = '' } = useParams()
  const company = useSettings()
  const { data: all, loading, error } = useServices()
  const service = all?.find(item => item.slug === slug)

  if (!service && loading) return <div className="container section"><div className="skeleton skeleton--tall" /></div>

  if (!service && error) return <p className="container section">Services are temporarily unavailable. Please try again.</p>
  if (!service) return <NotFound />

  const items = Object.hasOwn(questions, slug) ? questions[slug as keyof typeof questions] : undefined
  const others = all?.filter((x) => x.slug !== slug).slice(0, 3) ?? []

  return (
    <>
      <PageHero service eyebrow="Service" title={serviceHeading(service)} text={service.summary} crumb={service.name}>
        {company.phone && (
          <p className="service-call">Call <a href={telHref(company.phone)}><strong>{company.short_name} on <span>{company.phone}</span></strong></a></p>
        )}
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
            <MovePlan />
            <h2>Common questions</h2>
            <Faq key={slug} items={items} />
          </div>
          <aside className="split__aside">
            <QuoteForm
              key={slug}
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
      <CoverageLinks service={slug} />
      <CtaBanner />
    </>
  )
}
