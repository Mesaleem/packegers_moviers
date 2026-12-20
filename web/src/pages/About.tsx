import { Link } from 'react-router-dom'
import { CtaBanner, SectionHeading } from '../components/Blocks'
import Icon from '../components/Icon'
import PageHero from '../components/PageHero'
import { img, photo } from '../lib/images'
import { telHref, useSettings } from '../lib/settings'

const values = [
  { icon: 'shield', title: 'Honest pricing', text: 'A written quote with every charge listed. What we quote is what you pay.' },
  { icon: 'users', title: 'Our own crew', text: 'Trained, verified staff on every job - not daily-wage labour picked up that morning.' },
  { icon: 'box', title: 'Proper material', text: 'We never cut corners on packing. Fragile items get extra layers and crates.' },
  { icon: 'clock', title: 'On time', text: 'We arrive in the time slot we promise and keep you updated all day.' },
]

export default function About() {
  const s = useSettings()

  return (
    <>
      <PageHero eyebrow="About us" title={`About ${s.name}`} text={s.tagline} image={img.aboutHero}>
        <Link to="/get-quote" className="btn btn--primary btn--lg">Get Free Quote</Link>
      </PageHero>
      <section className="section">
        <div className="container media-split media-split--story">
          <div className="prose">
            {/* TODO: replace with the company's real story, founding year and team. */}
            <span className="eyebrow">Our story</span>
            <h2>Moving made predictable</h2>
            <p>
              {s.name} is a Mumbai-based moving company that helps families and businesses shift across the city and
              across India. We started with a simple idea: moving should be predictable. That means a free survey,
              a fixed written price and a crew that shows up on time and handles your things with care.
            </p>
            <p>
              Mumbai moves are different - tight lanes, society rules, small lifts and monsoon rain. Our teams know
              these challenges and plan for them, whether you are moving a 1 RK in Girgaon or an office floor in BKC.
            </p>
            {s.phone && (
              <a href={telHref(s.phone)} className="btn btn--primary btn--lg">
                <Icon name="phone" size={18} /> Call {s.phone}
              </a>
            )}
          </div>
          <div className="media-split__photos">
            <img {...photo(img.aboutStory, '(max-width: 640px) 92vw, (max-width: 960px) 76vw, 38vw')} alt="Packed and labelled cartons ready to load" className="media-split__main" loading="lazy" />
            <img {...photo(img.storage, '(max-width: 960px) 42vw, 21vw')} alt="Cartons stacked on a trolley for loading" className="media-split__small" loading="lazy" />
          </div>
        </div>
      </section>

      <section className="section section--tint">
        <div className="container">
          <SectionHeading eyebrow="On the job" title="From packing to delivery" />
          <div className="gallery">
            {img.gallery.map((g) => (
              <figure key={g.label}>
                <img {...photo(g.src, '(max-width: 960px) 45vw, 22vw')} alt={g.alt} loading="lazy" />
                <figcaption>{g.label}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
      <section className="section">
        <div className="container">
          <SectionHeading eyebrow="What we stand for" title="Our promise to you" />
          <div className="grid grid--4">
            {values.map((v) => (
              <div key={v.title} className="reason reason--light">
                <span className="reason__icon">
                  <Icon name={v.icon} size={24} />
                </span>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <CtaBanner />
    </>
  )
}
