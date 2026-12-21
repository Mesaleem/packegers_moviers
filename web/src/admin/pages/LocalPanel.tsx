import { useState, type FormEvent } from 'react'
import { adminApi, type Listing, type LocalData, type SeoData } from '../adminApi'
import { useSettings } from '../../lib/settings'

const directories = [
  ['Google Business Profile', 'https://business.google.com/'],
  ['Justdial', 'https://www.justdial.com/Free-Listing'],
  ['Bing Places', 'https://www.bing.com/forbusiness/'],
]
const empty = (name = ''): Listing => ({ name, state: 'planned', url: null, checked: null })

function CopyText({ label, value }: { label: string; value: string }) {
  const [status, setStatus] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setStatus('Copied')
    } catch { setStatus('Select the text and copy it manually.') }
  }
  return <section className="seo-copy-box">
    <h3>{label}</h3>
    <p>{value}</p>
    <button type="button" onClick={copy} className="adm-btn adm-btn--ghost">Copy {label.toLowerCase()}</button>
    <small role="status">{status}</small>
  </section>
}

export default function LocalPanel({ data, onSaved }: {
  data: LocalData; onSaved: (next: SeoData, message: string) => void
}) {
  const settings = useSettings()
  const [rows, setRows] = useState<Listing[]>(() => data.listings.length ? data.listings : directories.map(([name]) => empty(name)))
  const [reviewUrl, setReviewUrl] = useState(data.review_url ?? '')
  const verified = data.listings.some(row => row.name === 'Google Business Profile' && row.state === 'live')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const summary = [settings.name, settings.phone, settings.email, settings.hours, 'Mumbai, Thane and Navi Mumbai', 'https://gharshift.in/'].filter(Boolean).join('\n')
  const description = settings.short_name + ' helps households and businesses move across Mumbai, Thane and Navi Mumbai. Our team plans packing, loading and delivery around building access, lift bookings and society timings. We also arrange intercity moves and vehicle transport. Share the pickup area, destination, moving date and a list of items for a quote.'
  function update(index: number, values: Partial<Listing>) {
    if ('state' in values || 'url' in values || 'name' in values) values.official = false
    setRows(old => old.map((item, i) => i === index ? { ...item, ...values } : item))
  }
  async function save(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const next = await adminApi.saveListings(rows, reviewUrl.trim() || null)
      setRows(next.local!.listings)
      onSaved(next, 'Saved your listing records. No information was sent to any directory.')
    } catch (err) { setError((err as Error).message) }
    finally { setBusy(false) }
  }
  return <>
    <section className="adm-panel seo-search">
      <h2>Google Maps and directory details</h2>
      <p>Find and claim any existing listing before creating one. Check the name against your real branding. Use a service-area profile if customers do not visit your office.</p>
      <div className="adm-form__row">
        <CopyText label="Business details" value={summary} />
        <CopyText label="Profile description" value={description} />
      </div>
      <p><strong>Google category</strong> · Removals company</p>
      <p><strong>Active services</strong> · {data.services.join(' · ') || 'Check Services before publishing.'}</p>
      <p>Use photos of your own team, vehicles and packing work. Confirm your profile is verified before sharing your Google review link.</p>
      <div className="seo-links">
        {directories.map(([name, url]) => <a key={name} className="seo-path" href={url} target="_blank" rel="noreferrer">{name} ↗</a>)}
      </div>
    </section>
    <form onSubmit={save} className="adm-panel seo-search">
      <div className="adm-panel__head">
        <h2>Listings and backlinks</h2>
        <button className="adm-btn adm-btn--ghost" type="button" disabled={busy || rows.length >= 30}
          onClick={() => setRows([...rows, empty()])}>+ Add source</button>
      </div>
      <p className="adm-muted">Check the published name, phone, hours and website yourself. Record the public page and date when you confirm a listing. Records stay private unless you choose to publish an official profile URL below.</p>
      {rows.map((row, i) => <fieldset key={i} className="seo-listing" disabled={busy}>
        <legend>Source {i + 1}</legend>
        <div className="adm-form__row">
          <label className="adm-field"><span>Directory or partner</span>
            <input value={row.name} onChange={e => update(i, { name: e.target.value })} required maxLength={100} /></label>
          <label className="adm-field"><span>Status</span>
            <select value={row.state} onChange={e => update(i, { state: e.target.value as Listing['state'] })}>
              <option value="planned">To check</option><option value="pending">Awaiting verification</option>
              <option value="live">Live, checked by us</option><option value="fix">Needs a correction</option>
            </select></label>
          <label className="adm-field"><span>Published page</span>
            <input type="url" placeholder="https://" value={row.url ?? ''} required={row.state === 'live'} maxLength={1000}
              onChange={e => update(i, { url: e.target.value || null })} /></label>
          <label className="adm-field"><span>Last checked</span>
            <input type="date" value={row.checked ?? ''} required={row.state === 'live'} onChange={e => update(i, { checked: e.target.value || null })} /></label>
        </div>
        {row.state === 'live' && <label>
          <input type="checkbox" checked={!!row.official} onChange={e => update(i, { official: e.target.checked })} />
          {' '}Publish this URL in the website’s structured data as an official GharShift profile. Leave unchecked for partner pages and review requests.
        </label>}
        <button type="button" className="adm-btn adm-btn--ghost" onClick={() => setRows(rows.filter((_, n) => n !== i))}>Remove record</button>
      </fieldset>)}
      <label className="adm-field"><span>Google review link for completed moves</span>
        <input type="url" maxLength={1000} value={reviewUrl} placeholder="https://g.page/r/…/review"
          onChange={e => setReviewUrl(e.target.value)} />
        <small>After verification, copy the review link from your Business Profile. Put the public Maps listing in the Google row above.</small>
      </label>
      {error && <p className="adm-alert adm-alert--error" role="alert">{error}</p>}
      <button className="adm-btn adm-btn--primary" disabled={busy}>Save listing records</button>
    </form>
    <section className="adm-panel seo-search">
      <h2>Reviews and local partners</h2>
      <p>Ask all customers for honest feedback after a move. Only approach partners you have worked with who maintain a useful provider list.</p>
      <div className="adm-form__row">
        {verified && data.review_url
          ? <CopyText label="Review request" value={'Thank you for moving with ' + settings.short_name + '. Would you share your experience in an honest Google review? Your feedback helps us improve. ' + data.review_url} />
          : <p>Confirm the Google Business Profile is live, add its public URL and check date, then save the review link to prepare your message.</p>}
        <CopyText label="Partner request" value={'Hello, following our work together on [move or project], here is a free Mumbai moving checklist from ' + settings.name + '. It covers society permissions, lift bookings and handover. If useful, could you share it on your resident resources page? https://gharshift.in/mumbai-moving-checklist.pdf Thank you.'} />
      </div>
    </section>
  </>
}
