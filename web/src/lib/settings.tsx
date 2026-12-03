import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { api, type Settings } from './api'

// Shown until the API responds (or if it is down), so the site still renders.
const fallback: Settings = {
  name: 'ShiftEasy Packers & Movers',
  short_name: 'ShiftEasy',
  tagline: "Mumbai's careful movers - packed right, delivered on time.",
  phone: '+91 90000 00000',
  whatsapp: '919000000000',
  email: 'hello@example.com',
  address: 'Andheri East, Mumbai',
  hours: 'Mon-Sun, 8:00 AM - 9:00 PM',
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
    { value: 'home', label: 'Home shifting' },
    { value: 'office', label: 'Office relocation' },
    { value: 'intercity', label: 'Intercity move' },
    { value: 'vehicle', label: 'Car / bike transport' },
    { value: 'international', label: 'International move' },
    { value: 'storage', label: 'Storage only' },
  ],
}

type Ctx = { settings: Settings; reload: () => Promise<void> }
const SettingsContext = createContext<Ctx>({ settings: fallback, reload: async () => {} })

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(fallback)

  const reload = useCallback(async () => {
    try {
      setSettings(await api.settings())
    } catch {
      /* keep what we have */
    }
  }, [])

  useEffect(() => {
    reload()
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
