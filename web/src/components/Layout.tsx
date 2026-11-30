import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { api } from '../lib/api'
import { useFetch } from '../lib/hooks'
import { useSettings } from '../lib/settings'
import FloatingActions from './FloatingActions'
import Footer from './Footer'
import Header from './Header'

export default function Layout() {
  const { pathname } = useLocation()
  const { data: areas } = useFetch(api.areas)
  const s = useSettings()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  // Business details for search engines (schema.org MovingCompany), kept in sync with admin Settings.
  // Only facts the owner enters in Settings are used: no ratings, prices or opening claims.
  useEffect(() => {
    const data = {
      '@context': 'https://schema.org',
      '@type': 'MovingCompany',
      name: s.name,
      telephone: s.phone,
      email: s.email,
      url: window.location.origin,
      ...(s.logo_url ? { logo: s.logo_url, image: s.logo_url } : {}),
      ...(s.address ? { address: { '@type': 'PostalAddress', streetAddress: s.address, addressLocality: 'Mumbai', addressRegion: 'Maharashtra', addressCountry: 'IN' } } : {}),
      ...(s.gstin ? { taxID: s.gstin } : {}),
    }
    let el = document.getElementById('ld-business') as HTMLScriptElement | null
    if (!el) {
      el = document.createElement('script')
      el.type = 'application/ld+json'
      el.id = 'ld-business'
      document.head.appendChild(el)
    }
    el.textContent = JSON.stringify(data)
  }, [s])

  return (
    <>
      <Header />
      <main>
        <Outlet />
      </main>
      <Footer />
      <FloatingActions />
      {/* Suggestions for the "from / to" inputs in every quote form. */}
      <datalist id="mumbai-areas">
        {areas?.map((a) => <option key={a.id} value={`${a.name}, ${a.zone === 'Thane' || a.zone === 'Navi Mumbai' ? a.zone : 'Mumbai'}`} />)}
        <option value="Pune" />
        <option value="Bengaluru" />
        <option value="Hyderabad" />
        <option value="Delhi NCR" />
        <option value="Ahmedabad" />
        <option value="Goa" />
        <option value="Nashik" />
      </datalist>
    </>
  )
}
