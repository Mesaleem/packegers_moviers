import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, inr, type Service } from '../lib/api'
import { useFetch, useServices } from '../lib/hooks'
import Icon from './Icon'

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
  const { data } = useFetch(api.testimonials)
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

export const faqs = [
  {
    q: 'How much do packers and movers charge in Mumbai?',
    a: 'A local 1 BHK move usually costs between ₹6,000 and ₹11,000, and a 2 BHK between ₹9,000 and ₹16,000, depending on floor, lift access, distance and packing material. Request a callback and we will give you an exact quote after a free survey.',
  },
  {
    q: 'Do you provide a free survey before the move?',
    a: 'Yes. A move consultant visits (or does a video survey) to list your items, check access and give a fixed written quote. There is no charge and no obligation.',
  },
  {
    q: 'Are my goods insured during the move?',
    a: 'We offer transit insurance through a licensed insurer at a small percentage of the declared value. The policy terms and claim process are shared in writing before the move.',
  },
  {
    q: 'How do you handle society permissions and lift booking?',
    a: 'We share our crew details and vehicle number in advance so you can get society NOC, and we plan the move around building timings and lift availability.',
  },
  {
    q: 'How many days does a Mumbai to Pune or Bengaluru move take?',
    a: 'Mumbai to Pune is usually same day or next day. Mumbai to Bengaluru, Hyderabad or Delhi takes 3 to 7 days depending on whether you choose a dedicated or shared truck.',
  },
  {
    q: 'Do I need to pay in advance?',
    a: 'A small booking amount confirms your date. The balance is paid after delivery. We issue a proper GST invoice for every move.',
  },
]

export function Faq({ items = faqs }: { items?: { q: string; a: string }[] }) {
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
