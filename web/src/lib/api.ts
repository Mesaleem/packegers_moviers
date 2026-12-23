// Thin typed client for the Laravel API.
// VITE_API_URL can point to a deployed API; in dev the Vite proxy handles /api.
const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '/api/v1'

export type Option = { value: string; label: string }

export type ExtraPhone = { label: string | null; number: string }

export type Settings = {
  name: string
  short_name: string
  tagline: string
  phone: string
  whatsapp: string
  email: string
  address: string
  postal_address?: Record<string, string> | null // the same address split for structured data
  hours: string
  gstin: string | null
  logo_url: string | null
  extra_phones: ExtraPhone[] // more calling numbers besides `phone`
  map_query: string | null // "lat,lng" or an address; null hides the Contact page map
  map: { lat: number; lng: number; label: string } | null // exact pin, when lat/lng are set
  house_sizes: Option[]
  move_types: Option[]
}

export type Service = {
  id: number
  slug: string
  name: string
  icon: string
  summary: string
  description: string
  highlights: string[] | null
  starting_price: number | null
}

export type CoverageKind = 'locations' | 'routes'
export type Coverage = {
  kind: CoverageKind
  slug: string
  origin: string
  destination: string | null
  heading: string
  summary: string
  meta_title: string | null
  meta_description: string | null
}
export type Navigation = {
  related?: Record<string, string[]>
  localRates: { distance: number; sizes: Record<string, { label: string; range: [number, number] }> } | null
  plans: Record<string, {
    title: string
    text: string
    example?: { heading: string; description: string }
    links: Record<string, string>
  }>
  areas: { zone: string; areas: { name: string; slug: string; pickup: string }[] }[]
  serviceLinks: Partial<Record<CoverageKind, { path: string; name: string }[]>>
  groups: Partial<Record<CoverageKind, [string, string]>>
  items: Record<string, Coverage>
  overrides: Record<string, [string | null, string | null]>
  measurement: string | null
}

// Public records embedded by Laravel are available before React's first paint.
export const initialSite: { company?: Partial<Settings>; services?: Service[]; testimonials?: Testimonial[]; seo?: Navigation; path?: string; body?: string } =
  JSON.parse(document.getElementById('site-data')?.textContent || '{}')

export type Area = { id: number; name: string; slug: string; zone: string; pincode: string | null }

export type Testimonial = {
  id: number
  name: string
  location: string | null
  move_type: string | null
  rating: number
  message: string
}

export type QuoteInput = {
  name: string
  phone: string
  from_location: string
  to_location: string
  move_type: string
  house_size?: string
  distance_km?: number | null
  needs_vehicle_transport: boolean
  needs_storage: boolean
  notes?: string
  callback_type: 'now' | 'scheduled'
  callback_at?: string
  consent: boolean
  captcha_key: string
  captcha: string
  source?: string
  website?: string // honeypot, must stay empty
}

export type QuoteResult = {
  message: string
  data: { reference: string }
}

export type Captcha = { key: string; image: string }

export type ContactInput = {
  name: string
  phone: string
  email?: string
  subject?: string
  message: string
  website?: string
}

/** Error carrying Laravel's field errors (422) so forms can show them inline. */
export class ApiError extends Error {
  status: number
  fields: Record<string, string[]>

  constructor(message: string, status: number, fields: Record<string, string[]> = {}) {
    super(message)
    this.status = status
    this.fields = fields
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: { Accept: 'application/json', 'Content-Type': 'application/json', ...init?.headers },
    })
  } catch {
    throw new ApiError('Cannot reach the server. Please check your connection or call us.', 0)
  }

  const body = await res.json().catch(() => ({}))
  if (!res.ok) {
    const message =
      res.status === 429
        ? 'Too many attempts. Please wait a minute and try again.'
        : (body.message as string) || 'Something went wrong. Please try again.'
    throw new ApiError(message, res.status, body.errors ?? {})
  }
  return body as T
}

const post = <T>(path: string, data: unknown) =>
  request<T>(path, { method: 'POST', body: JSON.stringify(data) })

export const api = {
  navigation: () => request<Navigation>('/seo'),
  coverage: (path: string) => request<{ body: string }>('/seo' + path).then(r => r.body),
  settings: () => request<{ data: Settings }>('/settings').then((r) => r.data),
  services: () => request<{ data: Service[] }>('/services').then((r) => r.data),
  service: (slug: string) => request<{ data: Service }>(`/services/${slug}`).then((r) => r.data),
  areas: () => request<{ data: Area[] }>('/areas').then((r) => r.data),
  testimonials: () => request<{ data: Testimonial[] }>('/testimonials').then((r) => r.data),
  captcha: () => request<{ data: Captcha }>('/captcha').then((r) => r.data),
  quote: (input: QuoteInput) => post<QuoteResult>('/quotes', input),
  contact: (input: ContactInput) => post<{ message: string }>('/contact', input),
}

export const inr = (n: number) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n)
