import { useState } from 'react'
import { adminApi, type GoogleSetup, type IndexResult, type Tracking } from '../adminApi'

const origin = 'https://gharshift.in'
const sitemap = origin + '/sitemap.xml'

async function inspectSite(total: number, setup: GoogleSetup) {
  const read = async (path: string) => {
    const response = await fetch(path, { cache: 'no-store', credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(12000) })
    if (!response.ok) throw Error(path + ' returned HTTP ' + response.status)
    return response.text()
  }
  const [html, xml, robots] = await Promise.all(['/', '/sitemap.xml', '/robots.txt'].map(read))
  const parser = new DOMParser()
  const home = parser.parseFromString(html, 'text/html')
  const map = parser.parseFromString(xml, 'application/xml')
  const issues: string[] = []
  if (!/gharshift/i.test(home.title) || home.querySelector('link[rel="canonical"]')?.getAttribute('href') !== origin + '/') {
    issues.push('Check the homepage title and canonical URL. An old build may still be live.')
  }
  if (/noindex/i.test(home.querySelector('meta[name="robots"]')?.getAttribute('content') ?? '')) issues.push('Homepage has a noindex directive.')
  if (map.documentElement.localName !== 'urlset' || map.querySelector('parsererror')) {
    issues.push('The sitemap must return a valid XML urlset. Check the Apache rewrite rules if it returns the homepage.')
  } else {
    const urls = Array.from(map.getElementsByTagName('loc'), item => item.textContent?.trim() ?? '')
    if (urls.length !== total || new Set(urls).size !== urls.length || !urls.includes(origin + '/')) {
      issues.push('Found ' + urls.length + ' URLs. Expected ' + total + ' unique URLs including the homepage.')
    }
    const actual = new Set(urls)
    if (setup.paths.some(path => !actual.has(origin + path))) {
      issues.push('One or more published URLs are missing from the sitemap. Compare the sitemap with the indexing CSV.')
    }
    if (urls.some(url => !url.startsWith(origin + '/') || /\/(api|admin)(\/|$)|[?#]/i.test(url))) {
      issues.push('Check the sitemap for private, noncanonical or off-domain URLs.')
    }
  }
  if (!robots.split(/\r?\n/).some(line => line.trim() === 'Sitemap: ' + sitemap)) issues.push('robots.txt is missing the sitemap URL.')
  if (/^\s*Disallow:\s*\/\s*$/im.test(robots)) issues.push('Check the site-wide disallow rule in robots.txt.')
  if (setup.verification && !setup.search_site.startsWith('sc-domain:') &&
    home.querySelector('meta[name="google-site-verification"]')?.getAttribute('content') !== setup.verification) {
    issues.push('The saved verification token is missing from the homepage HTML.')
  }
  return issues
}

function Comparison({ data }: { data: Tracking }) {
  if (data.error) return <p className="adm-alert adm-alert--error" role="alert">{data.error}</p>
  const { current, previous, sitemap: map } = data
  return <>
    <p>Google sitemap status <strong>{map.status}</strong>
      {map.downloaded && ' · Last read ' + map.downloaded.slice(0, 10)}
      {map.errors != null && ' · ' + map.errors + ' errors · ' + map.warnings + ' warnings'}
    </p>
    <p>{current.startDate} – {current.endDate} compared with {previous.startDate} – {previous.endDate}</p>
    {(!current.results || !previous.results) && <p className="adm-alert adm-alert--error">Some query data is unavailable. Check property access and try again.</p>}
    <div className="adm-table-wrap"><table className="adm-table">
      <thead><tr><th>Search</th><th>Avg. position</th><th>Prior position</th><th>Change</th><th>Clicks</th><th>Impressions</th></tr></thead>
      <tbody>{data.keywords.map(term => {
        const now = current.results?.[term]
        const before = previous.results?.[term]
        const diff = now && before ? Math.round((before.position - now.position) * 10) / 10 : null
        return <tr key={term}>
          <td>{term}</td><td>{now?.position?.toFixed(1) ?? '—'}</td><td>{before?.position?.toFixed(1) ?? '—'}</td>
          <td>{diff === null ? '—' : diff === 0 ? 'Unchanged' : (diff > 0 ? 'Up ' : 'Down ') + Math.abs(diff)}</td>
          <td>{now?.clicks ?? '—'}</td><td>{now?.impressions ?? '—'}</td>
        </tr>
      })}</tbody>
    </table></div>
    <p className="adm-muted">Lower positions are better. A dash means Search Console returned no figure for that query or period.</p>
  </>
}

function IndexCheck({ setup }: { setup: GoogleSetup }) {
  const [rows, setRows] = useState<Record<string, IndexResult>>(setup.inspections ?? {})
  const [pasted, setPasted] = useState('')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState('')
  async function inspect() {
    setBusy(true)
    setProgress(0)
    setError('')
    try {
      for (let i = 0; i < setup.paths.length; i += 2) {
        const { results, error } = await adminApi.inspect(setup.paths.slice(i, i + 2))
        if (results) {
          setRows(prev => ({ ...prev, ...results }))
          setProgress(n => n + Object.keys(results).length)
        }
        if (error) { setError(error); break }
      }
    } catch {
      setError('Could not complete inspection. Try again later.')
    } finally {
      setBusy(false)
    }
  }
  const checked = Object.keys(rows).length
  const indexed = Object.values(rows).filter(row => row?.verdict === 'PASS').length
  const report = 'https://search.google.com/search-console/index?resource_id=' + encodeURIComponent(setup.search_site)
  // Match the first URL column exactly. Do not normalise a redirect or a query URL into an indexed canonical.
  const urls = new Set(pasted.split(/\r?\n/).map(line => line.trim().split(/[,\t]/)[0].replace(/^"|"$/g, ''))
    .filter(value => /^https?:\/\//i.test(value)))
  const matched = setup.paths.filter(path => urls.has(origin + path)).length
  const headings = ['URL', 'Last inspection (UTC)', 'Google status', 'Last crawl', 'Google canonical', 'Indexed export']
  const data = setup.paths.map(path => {
    const row = rows[path]
    const url = origin + path
    return [
      url, row?.checkedAt ? new Date(row.checkedAt * 1000).toISOString().slice(0, 16).replace('T', ' ') : '—',
      row?.coverageState || row?.verdict || 'Unchecked', row?.lastCrawlTime?.slice(0, 10) || '—',
      row?.googleCanonical || '—', urls.has(url) ? 'In export' : 'Unknown',
    ]
  })

  function download() {
    const csv = [headings, ...data].map(row => row.map(value => {
      const safe = /^[\s]*[=+\-@]/.test(value) ? "'" + value : value
      return '"' + safe.replaceAll('"', '""') + '"'
    }).join(',')).join('\r\n')
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }))
    link.download = 'gharshift-indexing-' + new Date().toISOString().slice(0, 10) + '.csv'
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 1000)
  }

  return <section className="adm-panel seo-search">
    <div className="adm-panel__head">
      <h2>Google indexing</h2>
      <button disabled={busy || !setup.credentials} className="adm-btn adm-btn--ghost" onClick={inspect}>
        {busy ? 'Checking ' + progress + ' of ' + setup.paths.length : 'Check sitemap URLs'}
      </button>
    </div>
    <p>{setup.credentials ? 'Results are reused for 15 minutes. The last successful inspection is cached for up to 30 days.' :
      'Automatic checks need a read-only service account. You can compare an indexed pages export below.'} This check does not request indexing.</p>
    {error && <p role="alert" className="adm-alert adm-alert--error">{error} Earlier results keep their original dates.</p>}
    <details>
      <summary>Compare an indexed pages export</summary>
      <p>Open <a className="seo-path" href={report} target="_blank" rel="noreferrer">Page indexing ↗</a> and select “View data about indexed pages”. Paste the URL column from that report. Missing URLs remain unknown because the export may be incomplete.</p>
      <label className="adm-field">Indexed URLs, one per line
        <textarea rows={4} maxLength={250000} value={pasted} placeholder={origin + '/'} onChange={e => setPasted(e.target.value)} />
      </label>
      <small>Compared only in this tab. Save a CSV before leaving to keep the comparison.</small>
      {pasted.trim() && <p role="status">{matched} of {setup.paths.length} sitemap URLs matched. {urls.size - matched} other unique URLs ignored.</p>}
    </details>
    <details open={busy || checked > 0 || urls.size > 0}>
      <summary aria-live="polite">{checked} of {setup.paths.length} inspected via API{checked > 0 && ' · ' + indexed + ' indexed at last inspection'}</summary>
      <div className="adm-table-wrap"><table className="adm-table">
        <thead><tr>{headings.map(label => <th key={label}>{label}</th>)}</tr></thead>
        <tbody>{data.map(([url, date, status, crawl, canonical, match]) => <tr key={url}>
          <td><a href={url} target="_blank" rel="noreferrer">{url}</a></td>
          <td>{date}</td><td>{status}</td><td>{crawl}</td><td>{canonical === url ? 'Matches' : canonical}</td><td>{match}</td>
        </tr>)}</tbody>
      </table></div>
    </details>
    <button type="button" disabled={busy} className="adm-btn adm-btn--ghost" onClick={download}>Download all {data.length} URLs as CSV</button>
  </section>
}

export default function SearchChecks({ setup, total }: { setup: GoogleSetup; total: number }) {
  const [issues, setIssues] = useState<string[]>()
  const [tracking, setTracking] = useState<Tracking>()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const live = location.origin === origin
  const domain = setup.search_site.startsWith('sc-domain:')
  async function check() {
    setBusy(true)
    setIssues(undefined)
    try { setIssues(await inspectSite(total, setup)) }
    catch (err) { setIssues(['Could not read all public files. ' + (err as Error).message]) }
    finally { setBusy(false) }
  }
  async function compare() {
    setBusy(true)
    setError('')
    setTracking(undefined)
    try { setTracking(await adminApi.tracking()) }
    catch (err) { setError((err as Error).message) }
    finally { setBusy(false) }
  }
  return <>
    <section className="adm-panel seo-search">
      <div className="adm-panel__head">
        <h2>Public pages and sitemap</h2>
        <button className="adm-btn adm-btn--ghost" onClick={check} disabled={busy}>Check public files</button>
      </div>
      <p>{live ? 'Checking the production site.' : 'Preview environment. Repeat this check on gharshift.in after deployment.'}</p>
      {issues && <div role="status">{issues.length ? <ul>{issues.map(s => <li key={s} className="seo-warning">{s}</li>)}</ul> :
        <p className="adm-alert adm-alert--ok">Public file checks passed for {total} sitemap URLs.</p>}</div>}
      <ol>
        <li>{domain ? 'Keep the DNS verification record for this domain in place.' : setup.verification
          ? 'Check the saved tag above and complete verification in Search Console.'
          : 'Verify ownership in Search Console. For HTML verification, save the Google tag above first.'}</li>
        <li>Check <a className="seo-path" href={'https://search.google.com/search-console/sitemaps?resource_id=' + encodeURIComponent(setup.search_site)} target="_blank" rel="noreferrer">Sitemaps ↗</a> for <code>{sitemap}</code>. Submit it if missing.</li>
        <li>Use URL inspection for the homepage, a service page and a published route. Check the indexed URL and selected canonical.</li>
      </ol>
      <small>These checks use the saved settings. Only Google can confirm ownership and indexing.</small>
    </section>
    <IndexCheck setup={setup} />
    <section className="adm-panel seo-search">
      <div className="adm-panel__head">
        <h2>Tracked searches</h2>
        <button className="adm-btn adm-btn--ghost" disabled={busy || !setup.credentials} onClick={compare}>Compare 28-day periods</button>
      </div>
      <p className="adm-muted">Average position in Google web search for {setup.keywords.length} saved queries. Maps results are separate. The two most recent days are excluded.</p>
      {!setup.credentials && <p>Connect the read-only service account below to load real data.</p>}
      {error && <p role="alert" className="adm-alert adm-alert--error">{error}</p>}
      {tracking && <Comparison data={tracking} />}
    </section>
  </>
}
