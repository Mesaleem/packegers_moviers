import { useState, type FormEvent } from 'react'
import SearchChecks from './SearchChecks'
import { adminApi, type GoogleReport, type GoogleSetup, type SeoData } from '../adminApi'

export default function GooglePanel({ setup, onSaved, total }: {
  total: number
  setup: GoogleSetup; onSaved: (data: SeoData, message: string) => void
}) {
  const [draft, setDraft] = useState(setup)
  const [terms, setTerms] = useState(setup.keywords.join('\n'))
  const [report, setReport] = useState<GoogleReport>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function save(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const keywords = terms.split(/\r?\n/).map(s => s.trim()).filter(Boolean)
      if (!keywords.length || keywords.length > 30 || keywords.some(k => k.length > 80)) throw new Error('Enter 1 to 30 searches, up to 80 characters each.')
      if (new Set(keywords.map(k => k.toLowerCase())).size !== keywords.length) throw new Error('Remove duplicate searches before saving.')
      const next = await adminApi.googleSetup({ ...draft, keywords })
      setTerms(next.google!.keywords.join('\n'))
      setDraft(next.google!)
      setReport(undefined)
      onSaved(next, 'Google settings saved. Verify property access separately in Google.')
    } catch (err) { setError((err as Error).message) }
    finally { setBusy(false) }
  }

  async function load() {
    setBusy(true)
    setError('')
    setReport(undefined)
    try { setReport(await adminApi.googleReports()) }
    catch (err) { setError((err as Error).message) }
    finally { setBusy(false) }
  }

  return (
    <>
      <form className="adm-panel" onSubmit={save}>
        <div className="adm-form__row">
          <section>
            <h2>Search Console</h2>
            <label className="adm-field"><span>Verified property for reports</span>
              <select value={draft.search_site} onChange={e => setDraft({ ...draft, search_site: e.target.value })}>
                <option>https://gharshift.in/</option><option>sc-domain:gharshift.in</option>
              </select></label>
            <label className="adm-field"><span>HTML verification token</span>
              <input value={draft.verification ?? ''} placeholder="Verification token or HTML meta tag" maxLength={400}
                onChange={e => {
                  const raw = e.target.value.trim()
                  const token = /^<meta\s/i.test(raw) && /google-site-verification/i.test(raw)
                    ? raw.match(/\bcontent\s*=\s*["']([A-Za-z0-9_-]+)["']/i)?.[1] : undefined
                  setDraft({ ...draft, verification: token ?? raw })
                }} />
              <small>For a URL-prefix property, paste the token, save, then verify in Search Console. A domain property uses DNS.</small>
            </label>
            <a className="seo-path" href={'https://search.google.com/search-console/performance/search-analytics?resource_id=' + encodeURIComponent(setup.search_site)} target="_blank" rel="noreferrer">Open Search Console performance ↗</a>
          </section>
          <section>
            <h2>Google Analytics 4</h2>
            <label className="adm-field"><span>Measurement ID</span>
              <input value={draft.measurement ?? ''} placeholder="G-XXXXXXXXXX" onChange={e => setDraft({ ...draft, measurement: e.target.value.trim().toUpperCase() })} />
              <small>Leave empty to keep tracking off. Visitors must allow analytics before the tag loads.</small>
            </label>
            <label className="adm-field"><span>Numeric property ID for reports</span>
              <input inputMode="numeric" value={draft.property ?? ''} onChange={e => setDraft({ ...draft, property: e.target.value.trim() })} />
            </label>
            <a className="seo-path" href="https://analytics.google.com/" target="_blank" rel="noreferrer">Open Analytics ↗</a>
          </section>
        </div>
        <label className="adm-field"><span>Searches to track</span>
          <textarea rows={6} value={terms} onChange={e => setTerms(e.target.value)} />
          <small>One exact query per line, up to 30. These saved terms appear only in the admin panel.</small>
        </label>
        <div className="adm-form__foot"><button disabled={busy} className="adm-btn adm-btn--primary">Save Google settings</button></div>
      </form>
      {error && <p className="adm-alert adm-alert--error" role="alert">{error}</p>}
      <SearchChecks key={JSON.stringify(setup) + total} setup={setup} total={total} />
      <section className="adm-panel">
        <div className="adm-panel__head">
          <h2>Performance · 28 days</h2>
          <button className="adm-btn adm-btn--ghost" onClick={load} disabled={busy || !setup.credentials}>Load reports</button>
        </div>
        <p className="adm-muted">{setup.credentials ? 'Uses saved properties and skips the last two days. Results are cached for 15 minutes.' :
          'Reports need a server-side Google service account. Set GOOGLE_REPORTS_CREDENTIALS and grant read access in each property. Never paste a private key here.'}</p>
        {report?.error && <p role="alert" className="adm-alert adm-alert--error">{report.error}</p>}
        {report && !report.error && <>
          <p>{report.startDate} – {report.endDate}</p>
          {report.metrics ? <div className="seo-stats">{['Active users', 'Sessions', 'Views'].map((name, i) => (
            <section key={name}><span>{name}</span><strong>{report.metrics?.[i] ?? '0'}</strong></section>
          ))}</div> : <p>{setup.property ? 'Analytics unavailable. Check API access and property ID.' : 'Enter a property ID to view Analytics.'}</p>}
          <h2>Top Google searches</h2>
          {!report.queries ? <p>Check Search Console access and the selected property.</p> : !report.queries.length ? <p>No query data for this period.</p> :
            <div className="adm-table-wrap"><table className="adm-table">
              <thead><tr><th>Query</th><th>Clicks</th><th>Impressions</th><th>CTR</th><th>Avg. position</th></tr></thead>
              <tbody>{report.queries.map(q => <tr key={q.keys[0]}><td>{q.keys[0]}</td><td>{q.clicks}</td><td>{q.impressions}</td><td>{(q.ctr * 100).toFixed(1)}%</td><td>{q.position.toFixed(1)}</td></tr>)}</tbody>
            </table></div>}
        </>}
      </section>
    </>
  )
}
