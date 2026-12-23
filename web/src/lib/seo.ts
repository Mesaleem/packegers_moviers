import { useEffect } from 'react'
import pages from '../../../api/resources/seo/pages.json'
import type { Service, Settings, Navigation, CoverageKind } from './api'

const origin = 'https://gharshift.in'
const shareImage = origin + '/gharshift-share.jpg'

export function serviceHeading(service: Service) {
  return service.slug === 'office-relocation' && service.name === 'Office Relocation'
    ? 'Office Shifting in Mumbai'
    : service.name + ' in Mumbai'
}

function meta(key: string, content?: string | null) {
  const attr = key.startsWith('og:') ? 'property' : 'name'
  const existing = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!content) return existing?.remove()
  const tag = existing ?? document.createElement('meta')
  tag.setAttribute(attr, key)
  tag.content = content
  if (!existing) document.head.append(tag)
}

// Keep the server head in sync when React Router changes the page without a reload.
export function usePageSeo(pathname: string, s: Settings, services: Service[] | null, navigation: Navigation | null) {
  useEffect(() => {
    const path = pathname.replace(/\/+$/, '') || '/'
    const service = services?.find(item => '/services/' + encodeURIComponent(item.slug) === path)
    const entry = navigation?.items[path]
    const group = path === '/locations' || path === '/routes' ? navigation?.groups[path.slice(1) as CoverageKind] : undefined
    const page = entry ? [entry.heading, entry.summary] : service ? [serviceHeading(service), service.summary] : group ?? pages[path as keyof typeof pages]
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    const schema = document.querySelector<HTMLScriptElement>('#ld-business')
    if (!page) {
      if ((!services && path.startsWith('/services/')) || !navigation) return
      document.title = 'Page not found | ' + s.short_name
      canonical?.remove()
      schema?.remove()
      meta('robots', 'noindex,nofollow')
      meta('description')
      document.head.querySelectorAll('meta[property^="og:"]').forEach(el => el.remove())
      return
    }

    const url = origin + path
    const [heading, summary] = page
    const overrides = navigation?.overrides[path]
    const description = entry?.meta_description ?? overrides?.[1] ?? summary
    document.title = entry?.meta_title ?? overrides?.[0] ?? (heading + ' | ' + s.short_name)
    const link = canonical ?? document.createElement('link')
    link.rel = 'canonical'
    link.href = url
    if (!canonical) document.head.append(link)
    meta('robots')
    meta('description', description)
    meta('og:type', 'website')
    meta('og:site_name', s.name)
    meta('og:title', document.title)
    meta('og:description', description)
    meta('og:url', url)
    meta('og:image', shareImage)
    meta('og:image:width', '1200')
    meta('og:image:height', '630')
    meta('og:image:alt', s.name)
    meta('twitter:card', 'summary_large_image')

    const id = origin + '/#company'
    const areas = navigation?.areas.flatMap(group => group.areas.map(area => area.pickup)) ?? []
    const business = {
      areaServed: [...new Set(['Mumbai', 'Thane', 'Navi Mumbai', ...areas])],
      openingHoursSpecification: /^(?:open\s+)?24\s*[/x*×]\s*7$/i.test(s.hours?.trim()) ? {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '00:00', closes: '23:59',
      } : undefined,
      geo: s.map ? { '@type': 'GeoCoordinates', latitude: s.map.lat, longitude: s.map.lng } : undefined,
      hasMap: s.map_query ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(s.map_query) : undefined,
      '@type': 'MovingCompany', '@id': id, name: s.name, url: origin + '/',
      image: shareImage,
      telephone: s.phone || undefined, email: s.email || undefined,
      logo: s.logo_url || undefined, taxID: s.gstin || undefined,
      address: s.address ? { '@type': 'PostalAddress', ...(s.postal_address ?? { streetAddress: s.address }), addressCountry: 'IN' } : undefined,
    }
    const graph: object[] = [business]
    if (service || entry) {
      const section = entry?.kind ?? 'services'
      const label = entry ? navigation?.groups[entry.kind]?.[0] : 'Services'
      const areaServed = entry ? [entry.origin, entry.destination].filter(Boolean) : undefined
      graph.push({ '@type': 'Service', areaServed, name: heading, url, description: summary, provider: { '@id': id } })
      graph.push({ '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: origin + '/' },
        { '@type': 'ListItem', position: 2, name: label, item: origin + '/' + section },
        { '@type': 'ListItem', position: 3, name: entry?.heading ?? service?.name, item: url },
      ] })
    }
    const script = schema ?? document.createElement('script')
    script.id = 'ld-business'
    script.type = 'application/ld+json'
    script.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })
    if (!schema) document.head.append(script)
  }, [pathname, s, services, navigation])
}
