import { Link } from 'react-router-dom'
import guide from '../../../api/resources/seo/mumbai-charges.json'
import pages from '../../../api/resources/seo/pages.json'
import PageHero from '../components/PageHero'
import { inr } from '../lib/api'
import { useNavigationData, useServices } from '../lib/hooks'

export default function MovingCharges() {
  const [title, text] = pages['/moving-charges-mumbai']
  const { data, error } = useNavigationData()
  const { data: services, error: serviceError } = useServices()
  const rates = data?.localRates

  return <>
    <PageHero title={title} text={text} crumb="Moving charges" />
    <section className="container section prose charges">
      {(error || serviceError) && <p role="alert">Prices are temporarily unavailable. Request a written quote below.</p>}
      {rates && <>
        <h2>Local home shifting charges</h2>
        <p>Indicative prices for standard packing and local moves up to {rates.distance} km within Mumbai, Thane and Navi Mumbai. We confirm the final price after a survey.</p>
        <div className="rate-grid">
          {Object.entries(rates.sizes).map(([size, rate]) => <article key={size}>
            <h3>{rate.label} shifting</h3>
            <strong>{rate.range.map(inr).join(' – ')}</strong>
            <p>{guide.sizes[size as keyof typeof guide.sizes]}</p>
            <Link to={'/get-quote?size=' + size}>Get a {rate.label} quote</Link>
          </article>)}
        </div>
      </>}
      {!!services?.length && <>
        <h2>Starting prices by service</h2>
        <ul className="service-rates">
          {services.map(service => <li key={service.id}>
            <Link to={'/services/' + service.slug}>{service.name}</Link>
            <strong>{service.starting_price ? 'From ' + inr(service.starting_price) : 'On request'}</strong>
          </li>)}
        </ul>
      </>}
      {guide.questions.map(question => <div key={question.title}>
        <h2>{question.title}</h2>
        <p>{question.text}</p>
      </div>)}
      <Link to="/get-quote" className="btn btn--primary">Get a free moving quote</Link>
    </section>
  </>
}
