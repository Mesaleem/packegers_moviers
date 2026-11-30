import { CtaBanner, ServicesGrid } from '../components/Blocks'
import PageHero from '../components/PageHero'
import { usePageMeta } from '../lib/hooks'
import { useSettings } from '../lib/settings'

export default function Services() {
  const s = useSettings()
  usePageMeta(`Moving Services in Mumbai | ${s.name}`, 'Home shifting, office relocation, intercity moving, car and bike transport, storage and international relocation from Mumbai.')

  return (
    <>
      <PageHero
        eyebrow="Our services"
        title="Packing and moving services in Mumbai"
        text="Whatever you are moving and wherever it is going, we have a service and a crew for it."
      />
      <section className="section">
        <div className="container">
          <ServicesGrid />
        </div>
      </section>
      <CtaBanner />
    </>
  )
}
