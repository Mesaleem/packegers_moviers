import { useSearchParams } from 'react-router-dom'
import Icon from '../components/Icon'
import PageHero from '../components/PageHero'
import QuoteForm from '../components/QuoteForm'
import { telHref, useSettings, waHref } from '../lib/settings'

export default function Quote() {
  const s = useSettings()
  const [params] = useSearchParams()
  const pickup = params.get('from')?.trim().slice(0, 200) ?? ''
  const size = s.house_sizes.find(item => item.value === params.get('size')
    && ['1rk', '1bhk', '2bhk', '3bhk'].includes(item.value))?.value ?? ''

  const rateSource = params.get('source') === 'home-rates' ? 'home-rates' : 'moving-charges'
  const source = size ? rateSource : pickup ? 'area-directory' : 'quote-page'

  return (
    <>
      <PageHero
        eyebrow="Free quote"
        title="Tell us about your move"
        text="Share a few details and a move consultant will call you back with a clear price."
      />
      <section className="section">
        <div className="container split split--quote">
          <QuoteForm key={JSON.stringify([pickup, size])} source={source}
            initial={{ from_location: pickup, house_size: size }} />
          <aside className="quote-side">
            {(s.phone || s.whatsapp) && <h3>Prefer to talk?</h3>}
            {s.phone && (
              <a className="contact-tile" href={telHref(s.phone)}>
                <Icon name="phone" />
                <span>
                  <strong>{s.phone}</strong>
                  <small>{s.hours}</small>
                </span>
              </a>
            )}
            {s.whatsapp && (
              <a className="contact-tile" href={waHref(s.whatsapp)} target="_blank" rel="noreferrer">
                <Icon name="whatsapp" />
                <span>
                  <strong>WhatsApp us</strong>
                  <small>Send photos or a video of your items</small>
                </span>
              </a>
            )}
            <h3>What happens next</h3>
            <ol className="mini-steps">
              <li>We call you at your preferred time to confirm the move details.</li>
              <li>Free in-person or video survey of your items.</li>
              <li>You get a fixed written quote. No obligation.</li>
            </ol>
          </aside>
        </div>
      </section>
    </>
  )
}
