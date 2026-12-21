import { CoverageLinks, MovePlan } from '../components/CoverageLinks'
import { Link } from 'react-router-dom'
import { CtaBanner, Faq, SectionHeading, ServicesGrid, TestimonialsSection } from '../components/Blocks'
import Icon from '../components/Icon'
import QuoteForm from '../components/QuoteForm'
import { img, photo } from '../lib/images'
import { telHref, useSettings, waHref } from '../lib/settings'
import content from '../../../api/resources/seo/mumbai-home.json'
import { useNavigationData, useServices } from '../lib/hooks'
import { inr } from '../lib/api'

const { promises, steps, reasons, packing, moves } = content

export default function Home() {
  const s = useSettings()
  const { data: services } = useServices()
  const { data: navigation } = useNavigationData()
  const available = moves.filter(move => services?.some(service => service.slug === move.slug))
  const rates = navigation?.localRates

  return (
    <>
      <section className="hero">
        <div className="container hero__inner">
          <div className="hero__copy">
            <span className="pill">
              <Icon name="pin" size={16} /> Mumbai · Thane · Navi Mumbai
            </span>
            <h1>
              Packers and Movers <span>in Mumbai</span>
            </h1>
            <p className="hero__lead">
              Get a written quote for home shifting, office relocation or bike transport across Mumbai, Thane and Navi Mumbai.
            </p>
            <ul className="hero__ticks">
              <li><Icon name="check" size={18} /> Same-day local moves</li>
              <li><Icon name="check" size={18} /> Society &amp; lift coordination</li>
              <li><Icon name="check" size={18} /> Pay balance after delivery</li>
            </ul>
            <div className="hero__ctas">
              {!s.phone && <Link to="/get-quote" className="btn btn--light btn--lg">Request a moving quote</Link>}
              {s.phone && (
                <a href={telHref(s.phone)} className="btn btn--light btn--lg">
                  <Icon name="phone" size={18} /> Call {s.short_name} on {s.phone}
                </a>
              )}
              {s.whatsapp && (
                <a href={waHref(s.whatsapp)} target="_blank" rel="noreferrer" className="btn btn--wa btn--lg">
                  <Icon name="whatsapp" size={18} /> WhatsApp us
                </a>
              )}
            </div>
          </div>
          <div className="hero__form">
            <QuoteForm
              title={
                <>
                  Get a free <span className="text-accent">moving</span> quote
                </>
              }
              source="home-hero"
            />
          </div>
          <figure className="evidence hero__proof">
            <img {...photo(img.heroProof, '(max-width: 640px) 92vw, 220px')} loading="lazy" alt="A packer labelling a sealed carton" />
            <figcaption>Every box labelled by room and sealed with tape.</figcaption>
          </figure>
        </div>
      </section>

      <section className="promises">
        <div className="container promises__grid">
          {promises.map((p) => (
            <div key={p.title} className="promise">
              <Icon name={p.icon} size={26} />
              <div>
                <strong>{p.title}</strong>
                <span>{p.text}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {(!!available.length || rates) && (
        <section className="section container move-guide">
          <SectionHeading eyebrow="Mumbai moving guide" title="What are you moving?" />
          <div className="grid grid--3">
            {available.map(move => <article key={move.title}>
              <h3>{move.title}</h3>
              <p>{move.text}</p>
              <Link to={'/services/' + move.slug}>{move.link} <Icon name="arrow" size={16} /></Link>
            </article>)}
          </div>
          <a href="/mumbai-moving-checklist.pdf" download>Download the Mumbai moving checklist (PDF) <Icon name="arrow" size={16} /></a>
          {rates && <div className="move-guide__rates">
            <h3>Local home shifting charges in Mumbai</h3>
            <p>Indicative prices for standard packing up to {rates.distance} km. We confirm your price after a survey.</p>
            <ul>
              {Object.entries(rates.sizes).map(([size, rate]) => <li key={size}>
                <Link to={'/get-quote?source=home-rates&size=' + size}>
                  <strong>{rate.label}</strong> {rate.range.map(inr).join(' – ')}
                  <span>Get a quote <Icon name="arrow" size={14} /></span>
                </Link>
              </li>)}
            </ul>
            <Link to="/moving-charges-mumbai">Compare Mumbai shifting charges and inclusions</Link>
          </div>}
        </section>
      )}

      <section className="section section--tint">
        <div className="container media-split">
          <div className="media-split__photos">
            <img {...photo(img.packingMain, '(max-width: 640px) 92vw, (max-width: 960px) 76vw, 38vw')} alt="Mover handing over a carefully sealed carton" className="media-split__main" loading="lazy" />
            <img {...photo(img.packingSmall, '(max-width: 960px) 42vw, 21vw')} alt="Cartons, bubble wrap and packing material" className="media-split__small" loading="lazy" />
            <span className="media-split__tag">
              <Icon name="shield" size={18} /> Multi-layer packing
            </span>
          </div>
          <div>
            <span className="eyebrow">How we pack</span>
            <h2>{content.packingTitle}</h2>
            <p className="muted">{content.packingIntro}</p>
            <ul className="ticks ticks--stack">
              {packing.map(item => <li key={item.title}>
                <Icon name="check" size={18} />
                <span><strong>{item.title}</strong> — {item.text}</span>
              </li>)}
            </ul>
            <div className="label-card" aria-label="Example carton label">
              <div>FROM</div><div>ANDHERI W</div>
              <div>TO</div><div>POWAI</div>
              <div>ROOM</div><div>KITCHEN</div>
              <div>CARTON</div><div>07 / 42</div>
              <div className="tapebar">FRAGILE</div>
            </div>
            <br />
            {s.phone && (
              <a href={telHref(s.phone)} className="btn btn--primary btn--lg">
                <Icon name="phone" size={18} /> Talk to a moving expert
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="section section--tint">
        <div className="container">
          <SectionHeading
            eyebrow="What we do"
            title="Home and office shifting services in Mumbai"
            text="Choose a service to see what’s included and request a quote for your move."
          />
          <ServicesGrid />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="How it works" title="Four simple steps to your new place" />
          <ol className="steps">
            {steps.map((st, i) => (
              <li key={st.title} className="step step--photo">
                <img {...photo(img.gallery[i].src, '(max-width: 960px) 45vw, 22vw')} alt={img.gallery[i].alt} loading="lazy" />
                <span className="step__num">{i + 1}</span>
                <h3>{st.title}</h3>
                <p>{st.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section section--dark">
        <div className="container">
          <SectionHeading eyebrow="Why us" title={`Why Mumbai families choose ${s.short_name}`} />
          <div className="grid grid--4">
            {reasons.map((r) => (
              <div key={r.title} className="reason">
                <span className="reason__icon">
                  <Icon name={r.icon} size={24} />
                </span>
                <h3>{r.title}</h3>
                <p>{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container section prose move-plan">
        <MovePlan />
      </section>
      <CoverageLinks />
      <TestimonialsSection />

      <section className="section section--tint">
        <div className="container container--narrow">
          <SectionHeading eyebrow="FAQ" title="Questions people ask before moving" />
          <Faq />
        </div>
      </section>

      <CtaBanner />
    </>
  )
}
