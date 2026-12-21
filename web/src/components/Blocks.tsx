import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, initialSite, inr, type Service } from '../lib/api'
import { useFetch, useServices } from '../lib/hooks'
import Icon from './Icon'
import home from '../../../api/resources/seo/mumbai-home.json'

export function SectionHeading({ eyebrow, title, text, center = true }: { eyebrow?: string; title: string; text?: string; center?: boolean }) {
  return (
    <div className={`section-heading ${center ? 'is-center' : ''}`}>
      {eyebrow && <span className="eyebrow">{eyebrow}</span>}
      <h2>{title}</h2>
      {text && <p>{text}</p>}
    </div>
  )
}

export function ServiceCard({ service }: { service: Service }) {
  return (
    <Link to={`/services/${service.slug}`} className="service-card">
      <span className="service-card__icon">
        <Icon name={service.icon} size={28} />
      </span>
      <h3>{service.name}</h3>
      <p>{service.summary}</p>
      <span className="service-card__foot">
        {service.starting_price ? <>From {inr(service.starting_price)}</> : <>Custom quote</>}
        <Icon name="arrow" size={18} />
      </span>
    </Link>
  )
}

export function ServicesGrid({ limit }: { limit?: number }) {
  const { data, loading, error } = useServices()
  if (error && !data) return <p className="muted center">Services could not be loaded. {error}</p>
  if (loading) return <div className="grid grid--3">{Array.from({ length: 6 }, (_, i) => <div key={i} className="skeleton" />)}</div>
  return (
    <div className="grid grid--3">
      {(limit ? data!.slice(0, limit) : data!).map((s) => (
        <ServiceCard key={s.slug} service={s} />
      ))}
    </div>
  )
}

/** Whole "customer stories" section; hidden entirely until at least one review is published in admin. */
export function TestimonialsSection() {
  const { data } = useFetch(api.testimonials, [], initialSite.path === '/' ? initialSite.testimonials ?? null : null)
  if (!data?.length) return null
  return (
    <section className="section">
      <div className="container">
        <SectionHeading eyebrow="Customer stories" title="What our customers say" />
        <TestimonialList items={data} />
      </div>
    </section>
  )
}

function TestimonialList({ items: data }: { items: NonNullable<ReturnType<typeof useFetch<Awaited<ReturnType<typeof api.testimonials>>>>['data']> }) {
  return (
    <div className="grid grid--3">
      {data.map((t) => (
        <figure key={t.id} className="testimonial">
          <div className="stars" aria-label={`${t.rating} out of 5`}>
            {Array.from({ length: 5 }, (_, i) => (
              <Icon key={i} name="star" size={16} filled={i < t.rating} />
            ))}
          </div>
          <blockquote>{t.message}</blockquote>
          <figcaption>
            <strong>{t.name}</strong>
            <span>
              {[t.move_type, t.location].filter(Boolean).join(' · ')}
            </span>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}

export function Faq({ items = home.faqs }: { items?: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(0)
  return (
    <div className="faq">
      {items.map((f, i) => (
        <div key={f.q} className={`faq__item ${open === i ? 'is-open' : ''}`}>
          <button className="faq__q" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
            {f.q}
            <Icon name="chevron" size={20} />
          </button>
          <p className="faq__a" hidden={open !== i}>{f.a}</p>
        </div>
      ))}
    </div>
  )
}

export function CtaBanner() {
  return (
    <section className="cta">
      <div className="container cta__inner">
        <div>
          <h2>Planning a move? Get your free quote today.</h2>
          <p>Tell us where and when. We'll call you back with a clear, written price.</p>
        </div>
        <Link to="/get-quote" className="btn btn--accent btn--lg">
          Get Free Quote <Icon name="arrow" size={18} />
        </Link>
      </div>
    </section>
  )
}
