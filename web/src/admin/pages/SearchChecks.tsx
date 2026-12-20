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
  const [rows, setRows] = useState<Record<string, IndexResult | null>>({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function inspect() {
    setBusy(true)
    setError('')
    setRows({})
    try {
      for (let i = 0; i < setup.paths.length; i += 2) {
        const { results, error } = await adminApi.inspect(setup.paths.slice(i, i + 2))
        if (results) setRows(prev => ({ ...prev, ...results }))
        if (error) { setError(error); break }
      }
    } catch {
      setError('Could not complete inspection. Try again later.')
    } finally {
      setBusy(false)
    }
  }
  const checked = Object.values(rows).filter(Boolean).length
  const indexed = Object.values(rows).filter(row => row?.verdict === 'PASS').length
  return <section className="adm-panel seo-search">
    <div className="adm-panel__head">
      <h2>Google indexing</h2>
      <button disabled={busy || !setup.credentials} className="adm-btn adm-btn--ghost" onClick={inspect}>
        {busy ? 'Checking…' : 'Check sitemap URLs'}
      </button>
    </div>
    <p>Google’s last crawl, cached for 15 minutes. This check does not request indexing.</p>
    {!setup.credentials && <p>Connect the service account or inspect these URLs in <a className="seo-path" href={'https://search.google.com/search-console?resource_id=' + encodeURIComponent(setup.search_site)} target="_blank" rel="noreferrer">Search Console ↗</a>.</p>}
    {error && <p role="alert" className="adm-alert adm-alert--error">{error}</p>}
    <details open={busy || checked > 0}>
      <summary aria-live="polite">{checked} of {setup.paths.length} checked{checked > 0 && ' · ' + indexed + ' confirmed indexed'}</summary>
      <div className="adm-table-wrap"><table className="adm-table">
        <thead><tr><th>URL</th><th>Google status</th><th>Last crawl</th><th>Google canonical</th></tr></thead>
        <tbody>{setup.paths.map(path => {
          const row = rows[path]
          return <tr key={path}>
            <td><a href={origin + path} target="_blank" rel="noreferrer">{origin + path}</a></td>
            <td>{row?.coverageState || row?.verdict || (row === null ? 'Unavailable' : 'Unchecked')}</td>
            <td>{row?.lastCrawlTime?.slice(0, 10) ?? '—'}</td>
            <td>{row?.googleCanonical === origin + path ? 'Matches' : row?.googleCanonical || '—'}</td>
          </tr>
        })}</tbody>
      </table></div>
    </details>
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
