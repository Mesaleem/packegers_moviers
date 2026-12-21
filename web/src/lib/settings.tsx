import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { api, initialSite, type Settings } from './api'

// Shown until the API responds (or if it is down), so the site still renders.
const fallback: Settings = {
  name: 'GharShift Packers & Movers',
  short_name: 'GharShift',
  tagline: "Mumbai's careful movers - packed right, delivered on time.",
  phone: '+91 8928086302',
  whatsapp: '918928086302',
  email: 'support@gharshift.in',
  address: '',
  hours: 'Open 24/7',
  gstin: null,
  logo_url: null,
  extra_phones: [],
  map_query: null,
  map: null,
  house_sizes: [
    { value: '1rk', label: '1 RK' },
    { value: '1bhk', label: '1 BHK' },
    { value: '2bhk', label: '2 BHK' },
    { value: '3bhk', label: '3 BHK' },
    { value: '4bhk', label: '4 BHK+' },
    { value: 'villa', label: 'Villa / Bungalow' },
    { value: 'office', label: 'Office (small)' },
  ],
  move_types: [
    { value: 'home', label: 'Home Shifting' },
    { value: 'office', label: 'Office Relocation' },
    { value: 'items', label: 'A Few Items' },
    { value: 'intercity', label: 'Intercity Move' },
    { value: 'vehicle', label: 'Car / Bike Transport' },
    { value: 'international', label: 'International Move' },
    { value: 'storage', label: 'Storage Only' },
  ],
}

type Ctx = { settings: Settings; reload: () => Promise<void> }
const SettingsContext = createContext<Ctx>({ settings: fallback, reload: async () => {} })

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>({ ...fallback, ...initialSite.company })

  const reload = useCallback(async () => {
    try {
      setSettings(await api.settings())
    } catch {
      /* keep what we have */
    }
  }, [])

  useEffect(() => {
    if (!initialSite.company?.house_sizes || !initialSite.company.move_types) reload()
  }, [reload])

  // Use the uploaded logo as the browser-tab icon too.
  useEffect(() => {
    if (!settings.logo_url) return
    const link = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
    if (link) {
      link.href = settings.logo_url
      link.removeAttribute('type')
    }
  }, [settings.logo_url])

  return <SettingsContext.Provider value={{ settings, reload }}>{children}</SettingsContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export const useSettings = () => useContext(SettingsContext).settings
// eslint-disable-next-line react-refresh/only-export-components
export const useReloadSettings = () => useContext(SettingsContext).reload

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`
// Google Maps embed and directions links. Neither needs an API key.
export const mapEmbedUrl = (query: string) => `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=16&output=embed`
export const mapDirectionsUrl = (query: string) =>
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`

export const waHref =(number: string, text = 'Hi, I need a quote for shifting.') =>
  `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`
