import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { api, initialSite } from '../lib/api'
import { usePageSeo } from '../lib/seo'
import Analytics from './Analytics'
import { NavigationContext, ServicesContext, useFetch } from '../lib/hooks'
import { useSettings } from '../lib/settings'
import FloatingActions from './FloatingActions'
import Footer from './Footer'
import Header from './Header'

export default function Layout() {
  const { pathname } = useLocation()
  const s = useSettings()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  const services = useFetch(api.services, [], initialSite.services)
  const navigation = useFetch(api.navigation, [], initialSite.seo)
  usePageSeo(pathname, s, services.data, navigation.data)

  return (
    <NavigationContext.Provider value={navigation}>
      <ServicesContext.Provider value={services}>
        <Header />
        <main>
          <Outlet />
        </main>
        <Footer />
        <FloatingActions />
        {navigation.data?.measurement && <Analytics measurement={navigation.data.measurement} />}
        {/* Suggestions for the "from / to" inputs in every quote form. */}
        <datalist id="mumbai-areas">
          {navigation.data?.areas.map(group => group.areas.map(area =>
            <option key={area.slug} value={area.pickup} />
          ))}
          <option value="Pune" />
          <option value="Bengaluru" />
          <option value="Hyderabad" />
          <option value="Delhi NCR" />
          <option value="Ahmedabad" />
          <option value="Goa" />
          <option value="Nashik" />
        </datalist>
      </ServicesContext.Provider>
    </NavigationContext.Provider>
  )
}
