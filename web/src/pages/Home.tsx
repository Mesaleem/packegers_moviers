import { CoverageLinks, MovePlan } from '../components/CoverageLinks'
import { Link } from 'react-router-dom'
import { CtaBanner, Faq, SectionHeading, ServicesGrid, TestimonialsSection } from '../components/Blocks'
import Icon from '../components/Icon'
import QuoteForm from '../components/QuoteForm'
import { img, photo } from '../lib/images'
import { telHref, useSettings, waHref } from '../lib/settings'

const promises = [
  { icon: 'survey', title: 'Free survey', text: 'In-person or video survey, no charge' },
  { icon: 'rupee', title: 'Fixed written quote', text: 'No surprises on moving day' },
  { icon: 'users', title: 'Own trained crew', text: 'Verified, uniformed staff' },
  { icon: 'shield', title: 'Transit insurance', text: 'Optional cover, terms in writing' },
]

const steps = [
  { title: 'Request a quote', text: 'Fill the form or call us. Takes 30 seconds.' },
  { title: 'Free survey', text: 'We list your items and confirm a fixed price in writing.' },
  { title: 'Pack & move', text: 'Multi-layer packing, careful loading and tracked transport.' },
  { title: 'Unpack & settle', text: 'We unload, re-assemble furniture and take away the waste.' },
]

const reasons = [
  { icon: 'box', title: 'Right material for every item', text: 'Bubble wrap, corrugated sheets, wardrobe cartons, TV boxes and wooden crates for fragile items.' },
  { icon: 'clock', title: 'Built for Mumbai buildings', text: 'We plan around society timings, small lifts, narrow staircases and no-entry hours for trucks.' },
  { icon: 'tracking', title: 'Live updates', text: 'A single move manager and WhatsApp updates from packing to delivery.' },
  { icon: 'check', title: 'GST invoice, no hidden costs', text: 'Every charge - packing, labour, transport, floor charges - is listed before you book.' },
]

export default function Home() {
  const s = useSettings()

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
              Moving a flat in Mumbai, shifting offices in Thane or sending a bike from Navi Mumbai? Tell us what
              needs to move and where. We’ll plan the pickup and give you a written quote after a free survey.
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

      <section className="section">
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
            <h2>Packed like it's our own home</h2>
            <p className="muted">
              Good moves start with good packing. Our crew brings the right material for every item and labels
              every carton room-wise, so unpacking at your new place is quick and easy.
            </p>
            <ul className="ticks ticks--stack">
              <li><Icon name="check" size={18} /> Bubble wrap, foam sheets and corrugated rolls for furniture</li>
              <li><Icon name="check" size={18} /> Wardrobe cartons, TV boxes and wooden crates for fragile items</li>
              <li><Icon name="check" size={18} /> Kitchen and puja items packed separately and carefully</li>
              <li><Icon name="check" size={18} /> Every box labelled by room and sealed with tape</li>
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
            title="Home shifting and transport services in Mumbai"
            text="From a single room to a full office floor - one team, one point of contact."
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
