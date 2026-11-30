import Icon from '../components/Icon'
import PageHero from '../components/PageHero'
import QuoteForm from '../components/QuoteForm'
import { usePageMeta } from '../lib/hooks'
import { telHref, useSettings, waHref } from '../lib/settings'

export default function Quote() {
  const s = useSettings()
  usePageMeta(`Get a Free Moving Quote | ${s.name}`, 'Request a free, no-obligation quote for home or office shifting in Mumbai.')

  return (
    <>
      <PageHero
        eyebrow="Free quote"
        title="Tell us about your move"
        text="Share a few details and a move consultant will call you back with a clear price."
      />
      <section className="section">
        <div className="container split split--quote">
          <QuoteForm source="quote-page" />
          <aside className="quote-side">
            <h3>Prefer to talk?</h3>
            <a className="contact-tile" href={telHref(s.phone)}>
              <Icon name="phone" />
              <span>
                <strong>{s.phone}</strong>
                <small>{s.hours}</small>
              </span>
            </a>
            <a className="contact-tile" href={waHref(s.whatsapp)} target="_blank" rel="noreferrer">
              <Icon name="whatsapp" />
              <span>
                <strong>WhatsApp us</strong>
                <small>Send photos or a video of your items</small>
              </span>
            </a>
            <h3>What happens next</h3>
            <ol className="mini-steps">
              <li>We call you within 30 minutes (8 AM – 9 PM).</li>
              <li>Free in-person or video survey of your items.</li>
              <li>You get a fixed written quote. No obligation.</li>
            </ol>
          </aside>
        </div>
      </section>
    </>
  )
}
