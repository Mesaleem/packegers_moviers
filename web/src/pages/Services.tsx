import { CoverageLinks } from '../components/CoverageLinks'
import { CtaBanner, ServicesGrid } from '../components/Blocks'
import PageHero from '../components/PageHero'

export default function Services() {
  return (
    <>
      <PageHero
        eyebrow="Our services"
        title="Moving Services in Mumbai"
        text="Whatever you are moving and wherever it is going, we have a service and a crew for it."
      />
      <section className="section">
        <div className="container">
          <ServicesGrid />
        </div>
      </section>
      <CoverageLinks />
      <CtaBanner />
    </>
  )
}
