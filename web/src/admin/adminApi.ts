import { ApiError, type Coverage, type Service, type Testimonial } from '../lib/api'

const BASE = ((import.meta.env.VITE_API_URL as string | undefined) ?? '/api/v1') + '/admin'
const TOKEN_KEY = 'se_admin_token'

// Token lives in localStorage so a refresh keeps you signed in. Wrapped in
// try/catch because storage can be blocked (private mode, strict settings).
export const tokenStore = {
  get: (): string | null => {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },
  set: (t: string) => {
    try {
      localStorage.setItem(TOKEN_KEY, t)
    } catch {
      /* ignore */
    }
  },
  clear: () => {
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      /* ignore */
    }
  },
}

/** Fired when the API says the session is no longer valid. */
export const UNAUTHORIZED_EVENT = 'admin:unauthorized'

async function raw(path: string, init: RequestInit = {}): Promise<Response> {
  const token = tokenStore.get()
  let res: Response
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: {
        Accept: 'application/json',
        ...(init.body && !(init.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    })
  } catch {
    throw new ApiError('Cannot reach the API server. Is it running?', 0)
  }

  if (res.status === 401 && path !== '/login') {
    tokenStore.clear()
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    const message =
      res.status === 429
        ? 'Too many attempts. Please wait a minute and try again.'
        : res.status >= 500
          ? 'Something went wrong on the server. Please try again.'
          : body.message || `Request failed (${res.status})`
    throw new ApiError(message, res.status, body.errors ?? {})
  }
  return res
}

async function json<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await raw(path, init)
  return res.json() as Promise<T>
}

const send = <T>(method: string, path: string, data?: unknown) =>
  json<T>(path, { method, body: data === undefined ? undefined : JSON.stringify(data) })

const qs = (params: Record<string, string | number | undefined | null>) => {
  const p = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.set(k, String(v))
  })
  const s = p.toString()
  return s ? `?${s}` : ''
}

// ----- Types -----
export type AdminUser = { id: number; name: string; email: string; is_super_admin?: boolean }

export type PanelUser = AdminUser & {
  is_admin: boolean
  is_super_admin: boolean
  created_at: string | null
  updated_at: string | null
  last_login_at: string | null
  last_seen_at: string | null
}

export type Activity = {
  id: number
  user_id: number
  user_email: string
  action: string
  details: string | null
  ip: string | null
  created_at: string
}

export type DeployStatus = {
  deployed: string | null
  latest: { sha: string; built_at: string } | null
  up_to_date: boolean | null
  requested: boolean
  running: boolean
  log: string
}

export const LEAD_STATUSES = ['new', 'contacted', 'surveyed', 'booked', 'completed', 'lost'] as const
export type LeadStatus = (typeof LEAD_STATUSES)[number]

export type Lead = {
  id: number
  reference: string
  name: string
  phone: string
  email: string | null
  move_type: string
  house_size: string | null
  from_location: string
  to_location: string
  distance_km: number | null
  move_date: string | null
  needs_vehicle_transport: boolean
  needs_storage: boolean
  notes: string | null
  admin_notes: string | null
  estimate_min: number | null
  estimate_max: number | null
  final_price: number | null
  callback_type: 'now' | 'scheduled'
  callback_at: string | null
  status: LeadStatus
  contacted_at: string | null
  source: string | null
  ip?: string | null
  created_at: string
  updated_at: string
}

export type Paginated<T> = {
  data: T[]
  current_page: number
  last_page: number
  per_page: number
  total: number
  from: number | null
  to: number | null
}

export type Dashboard = {
  totals: {
    leads: number
    new: number
    today: number
    booked: number
    conversion: number
    revenue: number
    unread_messages: number
  }
  by_status: { status: LeadStatus; total: number }[]
  by_move_type: { move_type: string; total: number }[]
  trend: { date: string; total: number }[]
  recent: Pick<
    Lead,
    'id' | 'reference' | 'name' | 'phone' | 'move_type' | 'from_location' | 'to_location' | 'status' | 'callback_type' | 'callback_at' | 'created_at'
  >[]
}

export type Counts = { new_leads: number; calls_due: number; unread_messages: number; latest_lead_id: number }

export type AdminSettings = {
  name: string
  short_name: string
  tagline: string | null
  phone: string
  whatsapp: string
  email: string
  address: string | null
  hours: string | null
  gstin: string | null
  logo_url: string | null
  extra_phones: { label: string | null; number: string }[]
  map_query: string | null
  map_enabled: boolean
  map_lat: string | number | null
  map_lng: string | number | null
  map_address: string | null
  map_label: string | null
  mail_enabled: boolean
  mail_host: string | null
  mail_port: number
  mail_username: string | null
  mail_password?: string
  mail_encryption: 'tls' | 'ssl' | 'none'
  mail_from_address: string | null
  mail_from_name: string | null
  notify_emails: string | null
  has_mail_password: boolean
}

export type Message = {
  id: number
  name: string
  phone: string
  email: string | null
  subject: string | null
  message: string
  is_read: boolean
  created_at: string
}

export type AdminService = Service & { sort_order: number; is_active: boolean }
export type AdminTestimonial = Testimonial & { is_published: boolean; created_at: string }

export type ReportPeriod = 'week' | 'month' | 'last30' | 'last90' | 'year' | 'custom'
export type CountRow = { key: string; count: number }
export type Kpis = {
  leads: number
  booked: number
  conversion: number
  lost: number
  booked_value: number
  avg_booking: number
  avg_response_minutes: number | null
  messages: number
}
export type Report = {
  period: { label: string; from: string; to: string; days: number; group: 'day' | 'week' | 'month'; previous: { from: string; to: string } }
  kpis: { current: Kpis; previous: Kpis }
  trend: { key: string; leads: number; booked: number; value: number }[]
  status: CountRow[]
  source: CountRow[]
  move_type: CountRow[]
  house_size: CountRow[]
  distance: CountRow[]
  callback: CountRow[]
  addons: { vehicle: number; storage: number; total: number }
  top_from: CountRow[]
  top_to: CountRow[]
  top_routes: CountRow[]
  response: {
    contacted: number
    not_contacted: number
    avg_minutes: number | null
    median_minutes: number | null
    within_1h: number | null
    within_24h: number | null
  }
  heatmap: number[][]
}

export const LEAD_CHANNELS =['Phone call', 'WhatsApp', 'Walk-in', 'Referral', 'Email', 'Other'] as const

export type NewLead = {
  name: string
  phone: string
  email?: string
  channel: (typeof LEAD_CHANNELS)[number]
  from_location: string
  to_location: string
  move_type: string
  house_size?: string
  distance_km?: number | null
  move_date?: string
  needs_vehicle_transport: boolean
  needs_storage: boolean
  callback_type: 'now' | 'scheduled'
  callback_at?: string
  status: LeadStatus
  notes?: string
  admin_notes?: string
}

export type LeadFilters = {
  status?: string
  callback?: string
  move_type?: string
  q?: string
  from?: string
  to?: string
  page?: number
}

export type SearchMeta = { meta_title: string | null; meta_description: string | null }
export type PageMeta = SearchMeta & { key: string; path: string; heading: string; summary: string; default_title?: string | null }
export type Entry = Coverage & { body: string; published: boolean; id?: number; first_published_at?: string | null }
export type Listing = {
  official?: boolean
  name: string; state: 'planned' | 'pending' | 'live' | 'fix'; checked: string | null; url: string | null
}
export type LocalData = { listings: Listing[]; services: string[]; review_url: string | null }
type Period = {
  startDate: string; endDate: string
  results: Record<string, { clicks: number; impressions: number; position: number }> | null
}
export type Tracking = {
  error?: string; keywords: string[]; current: Period; previous: Period
  sitemap: { status: 'pending' | 'processed' | 'missing' | 'unavailable'; downloaded?: string; errors?: number; warnings?: number }
}
export type IndexResult = { checkedAt: number; verdict?: string; coverageState?: string; lastCrawlTime?: string; googleCanonical?: string }
export type GoogleSetup = {
  inspections: Record<string, IndexResult>
  paths: string[]
  keywords: string[]
  verification: string | null; measurement: string | null; property: string | null; search_site: string; credentials: boolean
}
export type SeoData = {
  brand: string; origin: string; total: number; pages: PageMeta[]; entries: Entry[]; google: GoogleSetup | null; local: LocalData | null
}
export type GoogleReport = {
  error?: string; startDate: string; endDate: string
  queries: { keys: string[]; clicks: number; impressions: number; position: number; ctr: number }[] | null
  metrics: string[] | null
}

// ----- Endpoints -----
export const adminApi = {
  seo: () => json<SeoData>('/seo'),
  saveMeta: (key: string, data: SearchMeta) => send<SeoData>('PUT', '/seo/pages/' + key, data),
  saveEntry: (entry: Entry) => entry.id
    ? send<SeoData>('PUT', '/seo/entries/' + entry.id, entry)
    : send<SeoData>('POST', '/seo/entries', entry),
  removeEntry: (id: number) => send<SeoData>('DELETE', '/seo/entries/' + id),
  googleSetup: ({ keywords, verification, measurement, property, search_site }: GoogleSetup) =>
    send<SeoData>('PUT', '/seo/google', { keywords, verification, measurement, property, search_site }),
    saveListings: (listings: Listing[], review_url: string | null) => send<SeoData>('PUT', '/seo/listings', { listings, review_url }),
  inspect: (paths: string[]) => send<{ results?: Record<string, IndexResult>; error?: string }>('POST', '/seo/inspect', { paths }),
  tracking: () => json<Tracking>('/seo/tracking'),
  googleReports: () => json<GoogleReport>('/seo/reports'),
  login: (email: string, password: string) =>
    send<{ token: string; user: AdminUser }>('POST', '/login', { email, password }),
  me: () => json<{ user: AdminUser }>('/me').then((r) => r.user),
  changePassword: (current_password: string, password: string, password_confirmation: string) =>
    send<{ message: string }>('PUT', '/me/password', { current_password, password, password_confirmation }),
  forgotPassword: (email: string) => send<{ message: string }>('POST', '/forgot-password', { email }),
  resetPassword: (email: string, token: string, password: string, password_confirmation: string) =>
    send<{ message: string }>('POST', '/reset-password', { email, token, password, password_confirmation }),
  logout: () => send<{ message: string }>('POST', '/logout'),

  dashboard: () => json<{ data: Dashboard }>('/dashboard').then((r) => r.data),
  counts: () => json<{ data: Counts }>('/counts').then((r) => r.data),
  report: (period: ReportPeriod, from?: string, to?: string) =>
    json<{ data: Report }>(`/reports${qs({ period, from: period === 'custom' ? from : undefined, to: period === 'custom' ? to : undefined })}`).then((r) => r.data),

  settings: () => json<{ data: AdminSettings }>('/settings').then((r) => r.data),
  saveSettings: (s: Partial<AdminSettings>) => send<{ data: AdminSettings; message: string }>('PUT', '/settings', s),
  uploadLogo: (file: File) => {
    const fd = new FormData()
    fd.append('logo', file)
    return json<{ data: AdminSettings }>('/settings/logo', { method: 'POST', body: fd }).then((r) => r.data)
  },
  deleteLogo: () => send<{ data: AdminSettings }>('DELETE', '/settings/logo').then((r) => r.data),
  testEmail: (to: string) => send<{ message: string }>('POST', '/settings/test-email', { to }),

  leads: (f: LeadFilters) => json<Paginated<Lead>>(`/quotes${qs(f)}`),
  lead: (id: number | string) => json<{ data: Lead }>(`/quotes/${id}`).then((r) => r.data),
  createLead: (data: NewLead) => send<{ data: Lead }>('POST', '/quotes', data).then((r) => r.data),
  updateLead: (id: number, data: Partial<Pick<Lead, 'status' | 'admin_notes' | 'final_price' | 'move_date'>>) =>
    send<{ data: Lead }>('PATCH', `/quotes/${id}`, data).then((r) => r.data),
  deleteLead: (id: number) => send('DELETE', `/quotes/${id}`),
  exportLeads: async (f: LeadFilters) => {
    const { page: _page, ...rest } = f
    const res = await raw(`/quotes/export${qs(rest)}`)
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `leads-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  },

  messages: (f: { filter?: string; q?: string; page?: number }) => json<Paginated<Message>>(`/messages${qs(f)}`),
  updateMessage: (id: number, is_read: boolean) =>
    send<{ data: Message }>('PATCH', `/messages/${id}`, { is_read }).then((r) => r.data),
  deleteMessage: (id: number) => send('DELETE', `/messages/${id}`),

  services: () => json<{ data: AdminService[] }>('/services').then((r) => r.data),
  saveService: (s: Partial<AdminService>) =>
    (s.id ? send<{ data: AdminService }>('PATCH', `/services/${s.id}`, s) : send<{ data: AdminService }>('POST', '/services', s)).then(
      (r) => r.data
    ),
  deleteService: (id: number) => send('DELETE', `/services/${id}`),

  testimonials: () => json<{ data: AdminTestimonial[] }>('/testimonials').then((r) => r.data),
  saveTestimonial: (t: Partial<AdminTestimonial>) =>
    (t.id
      ? send<{ data: AdminTestimonial }>('PATCH', `/testimonials/${t.id}`, t)
      : send<{ data: AdminTestimonial }>('POST', '/testimonials', t)
    ).then((r) => r.data),
  deleteTestimonial: (id: number) => send('DELETE', `/testimonials/${id}`),

  users: () => json<{ data: PanelUser[] }>('/users').then((r) => r.data),
  createUser: (data: { name: string; email: string; password: string }) =>
    send<{ data: PanelUser }>('POST', '/users', data).then((r) => r.data),
  resetUserPassword: (id: number, password: string) => send<{ message: string }>('PUT', `/users/${id}/password`, { password }),
  deleteUser: (id: number) => send('DELETE', `/users/${id}`),

  activity: (f: { user_id?: number; page?: number }) => json<Paginated<Activity>>(`/activity${qs(f)}`),

  deployStatus: () => json<{ data: DeployStatus }>('/deploy').then((r) => r.data),
  deploy: () => send<{ data: DeployStatus }>('POST', '/deploy').then((r) => r.data),
}

// ----- Display helpers -----
export const statusLabel: Record<LeadStatus, string> = {
  new: 'New',
  contacted: 'Contacted',
  surveyed: 'Surveyed',
  booked: 'Booked',
  completed: 'Completed',
  lost: 'Lost',
}

export const moveTypeLabel: Record<string, string> = {
  home: 'Home',
  office: 'Office',
  items: 'A Few Items',
  intercity: 'Intercity',
  vehicle: 'Vehicle',
  international: 'International',
  storage: 'Storage',
}

export const sizeLabel: Record<string, string> = {
  '1rk': '1 RK',
  '1bhk': '1 BHK',
  '2bhk': '2 BHK',
  '3bhk': '3 BHK',
  '4bhk': '4 BHK+',
  villa: 'Villa',
  office: 'Office',
}

export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-IN', { day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit' })

export const fmtDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'

/** "Call now" or the scheduled time, plus whether it needs a call right away. */
export const callbackInfo = (l: Pick<Lead, 'callback_type' | 'callback_at' | 'status'>) => {
  if (l.callback_type === 'scheduled' && l.callback_at) {
    const due = new Date(l.callback_at).getTime() - Date.now() <= 15 * 60000
    return { label: fmtDateTime(l.callback_at), urgent: l.status === 'new' && due, scheduled: true }
  }
  return { label: 'Call now', urgent: l.status === 'new', scheduled: false }
}

export const timeAgo = (iso: string) => {
  const s = Math.round((Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  return `${Math.floor(s / 86400)}d ago`
}
