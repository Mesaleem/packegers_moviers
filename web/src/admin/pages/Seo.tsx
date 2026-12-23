import { useEffect, useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useAdminAuth } from '../auth'
import { ApiError, type CoverageKind } from '../../lib/api'
import { adminApi, type Entry, type PageMeta, type SeoData } from '../adminApi'
import MovingDetails from '../../components/MovingDetails'
import { Empty, Modal, PageHeader } from '../ui'
import LocalPanel from './LocalPanel'
import GooglePanel from './GooglePanel'
import './seo.css'

const tabs = { pages: 'Page SEO', locations: 'Locations', routes: 'City routes', google: 'Google', local: 'Local listings' }
type Tab = keyof typeof tabs
type Edit = Entry | PageMeta
const slugify = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const pathOf = (item: Edit) => 'path' in item ? item.path : '/' + item.kind + '/' + item.slug
const defaultTitle = (row: Edit, brand: string) => ('default_title' in row && row.default_title) || row.heading + ' | ' + brand
const titleOf = (row: Edit, brand: string) => row.meta_title?.trim() || defaultTitle(row, brand)
const label = (kind: CoverageKind) => kind === 'routes' ? 'route' : 'location'
const blank = (kind: CoverageKind): Entry => ({
  kind, slug: '', origin: '', destination: null, heading: '', summary: '', body: '',
  meta_title: null, meta_description: null, published: false,
})

export default function Seo() {
  const { user } = useAdminAuth()
  return user?.is_super_admin ? <SeoDashboard /> : <Navigate to="/admin" replace />
}

function SeoDashboard() {
  const [data, setData] = useState<SeoData>()
  const [tab, setTab] = useState<Tab>('pages')
  const [editing, setEditing] = useState<Edit>()
  const [search, setSearch] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    let active = true
    adminApi.seo().then(result => { if (active) setData(result) }).catch((e: Error) => { if (active) setError(e.message) })
    return () => { active = false }
  }, [])

  if (error) return <p role="alert" className="adm-alert adm-alert--error">{error}</p>
  if (!data) return <div className="adm-skel" />

  const live = data.entries.filter(e => e.published)
  const rows: Edit[] = tab === 'pages' ? data.pages : data.entries.filter(e => e.kind === tab)
  const filtered = rows.filter(e => [e.heading, e.meta_title, pathOf(e)].join(' ').toLowerCase().includes(search.toLowerCase().trim()))
  const titles = [...data.pages, ...live].map(e => titleOf(e, data.brand).toLowerCase())
  const duplicates = new Set(titles.filter((t, i) => titles.indexOf(t) !== i))
  const saved = (next: SeoData, message: string) => {
    setData(next)
    setNotice(message)
    setSearch('')
    setEditing(undefined)
  }

  return (
    <div className="seo-admin">
      <PageHeader title="Search visibility" sub="Manage search results, service areas and moving routes."
        actions={<a href="/sitemap.xml" target="_blank" rel="noreferrer" className="adm-btn adm-btn--ghost">View sitemap ↗</a>} />
      <div className="seo-stats">
        {[
          ['Sitemap URLs', data.total], ['Live locations', live.filter(e => e.kind === 'locations').length],
          ['Live routes', live.filter(e => e.kind === 'routes').length], ['Drafts', data.entries.length - live.length],
        ].map(([name, count]) => <section key={name}><span>{name}</span><strong>{count}</strong></section>)}
      </div>
      <div className="adm-tabs">
        {(Object.keys(tabs) as Tab[]).filter(key => (key !== 'google' || data.google) && (key !== 'local' || data.local)).map(key => (
          <button key={key} className={tab === key ? 'is-active' : ''} aria-pressed={tab === key}
            onClick={() => { setTab(key); setSearch(''); setNotice('') }}>{tabs[key]}</button>
        ))}
      </div>
      {notice && <p role="status" className="adm-alert adm-alert--ok">{notice}</p>}
      {tab === 'local' && data.local ? (
        <LocalPanel data={data.local} onSaved={saved} />
      ) : tab === 'google' && data.google ? (
        <GooglePanel setup={data.google} onSaved={saved} total={data.total} />
      ) : (
        <>
          <div className="seo-tools">
            <input className="adm-input" type="search" placeholder="Search by title or URL" aria-label="Search by title or URL" value={search} onChange={e => setSearch(e.target.value)} />
            {(tab === 'routes' || tab === 'locations') &&
              <button className="adm-btn adm-btn--primary" onClick={() => setEditing(blank(tab))}>+ Add {label(tab)}</button>}
          </div>
          <section className="adm-panel adm-panel--flush">
            {!filtered.length ? <Empty>{search ? 'No matching results.' : 'Create your first draft. Only published pages appear on the website.'}</Empty> :
              <ul className="adm-list">
                {filtered.map(row => {
                  const path = pathOf(row)
                  const visible = !('published' in row) || row.published
                  const title = titleOf(row, data.brand)
                  return (
                    <li key={path}>
                      <div className="adm-list__main">
                        <strong>{title}</strong>
                        <span className="seo-path">{visible ? <a href={path} target="_blank" rel="noreferrer">{path} ↗</a> : path}</span>
                        <span className="adm-small adm-muted">{row.meta_description || row.summary}</span>
                        {visible && duplicates.has(title.toLowerCase()) && <small className="seo-warning">Another page uses this title</small>}
                      </div>
                      <span className={'seo-state' + (visible ? '' : ' draft')}>{'published' in row ? visible ? 'Live' : 'Draft' :
                        row.meta_title || row.meta_description ? 'Custom' : 'Default'}</span>
                      <button className="adm-btn adm-btn--ghost" aria-label={'Edit ' + row.heading} onClick={() => setEditing(row)}>Edit</button>
                    </li>
                  )
                })}
              </ul>}
          </section>
        </>
      )}
      {editing && <Editor initial={editing} site={data} onSaved={saved} close={() => setEditing(undefined)} />}
    </div>
  )
}

function Editor({ initial, site, onSaved, close }: {
  initial: Edit; site: SeoData; onSaved: (data: SeoData, message: string) => void; close: () => void
}) {
  const [row, setRow] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [confirm, setConfirm] = useState(false)
  const entry = 'kind' in row ? row : null
  const route = entry?.kind === 'routes'
  const path = pathOf(row)
  const title = titleOf(row, site.brand)
  const description = row.meta_description?.trim() || row.summary

  function updatePlace(field: 'origin' | 'destination', value: string) {
    if (!entry) return
    const next = { ...entry, [field]: value }
    const localName = (e: Entry) => [e.origin, e.destination].filter(Boolean).join(' to ')
    if (!entry.first_published_at && (!entry.slug || entry.slug === slugify(localName(entry)))) {
      next.slug = slugify(localName(next)).slice(0, 120).replace(/-$/, '')
    }
    setRow(next)
  }

  async function save(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setError('')
    try {
      if ('key' in row) {
        onSaved(await adminApi.saveMeta(row.key, { meta_title: row.meta_title, meta_description: row.meta_description }), 'Search preview saved.')
      } else if (confirm && row.id) {
        onSaved(await adminApi.removeEntry(row.id), 'Draft deleted.')
      } else {
        onSaved(await adminApi.saveEntry(row), row.published ? 'Page published and sitemap updated.' : 'Draft saved. This page is hidden from the public site.')
      }
    } catch (err) {
      setError(err instanceof ApiError ? Object.values(err.fields).flat().join(' ') || err.message : 'Could not save changes.')
      setBusy(false)
    }
  }

  return (
    <Modal title={entry ? (entry.id ? 'Edit ' : 'Add ') + label(entry.kind) : 'Edit search result'} onClose={() => { if (!busy) close() }}>
      <form onSubmit={save}>
        {confirm ? <p>Delete the draft “{row.heading}”? This cannot be undone.</p> : <>
          {entry && <>
            <div className={route ? 'adm-form__row' : ''}>
              <label className="adm-field"><span>{route ? 'Pickup city' : 'Service area'}</span>
                <input value={entry.origin} required maxLength={90} onChange={e => updatePlace('origin', e.target.value)} /></label>
              {route && <label className="adm-field"><span>Delivery city</span>
                <input value={entry.destination ?? ''} required maxLength={90} onChange={e => updatePlace('destination', e.target.value)} /></label>}
            </div>
            <label className="adm-field"><span>URL slug · /{entry.kind}/</span>
              <input value={entry.slug} required maxLength={120} readOnly={!!entry.first_published_at} pattern="[a-z0-9]+(-[a-z0-9]+)*"
                onChange={e => setRow({ ...entry, slug: e.target.value })} />
              <small>Use lowercase letters, numbers and hyphens. The URL locks after publication.</small>
            </label>
            <label className="adm-field"><span>Page heading</span><input value={entry.heading} required maxLength={160} onChange={e => setRow({ ...entry, heading: e.target.value })} /></label>
            <label className="adm-field"><span>Summary for visitors</span><textarea rows={2} value={entry.summary} required maxLength={320} onChange={e => setRow({ ...entry, summary: e.target.value })} /></label>
            <label className="adm-field"><span>Moving details</span>
              <textarea rows={6} maxLength={20000} required value={entry.body} onChange={e => setRow({ ...entry, body: e.target.value })}
                placeholder={route ? 'Describe transport options, timing and what changes the quote on this route.' : 'Describe local pickup access, society requirements and a recent move.'} />
              <small>Start a heading with ## and a space. Leave a blank line between paragraphs. Verify details before publishing.</small>
            </label>
          </>}
          {entry && <details className="seo-content-preview">
            <summary>Preview page content</summary>
            <h2>{entry.heading}</h2>
            <p>{entry.summary}</p>
            <MovingDetails body={entry.body} />
          </details>}
          <label className="adm-field"><span>SEO title · {title.length} characters</span>
            <input maxLength={150} value={row.meta_title ?? ''} placeholder={defaultTitle(row, site.brand)} onChange={e => setRow({ ...row, meta_title: e.target.value })} /></label>
          <label className="adm-field"><span>Meta description · {description.length} characters</span>
            <textarea rows={3} maxLength={320} value={row.meta_description ?? ''} placeholder={row.summary} onChange={e => setRow({ ...row, meta_description: e.target.value })} />
            <small>Clear either field to use its default.</small></label>
          <div className="seo-preview">
            <small>Search preview · Google may display different text</small>
            <span>{site.origin}{path}</span><strong>{title}</strong><p>{description}</p>
          </div>
          {entry && <label className="adm-inline"><input type="checkbox" checked={entry.published} onChange={e => setRow({ ...entry, published: e.target.checked })} /> Publish on website and include in sitemap</label>}
        </>}
        {error && <p role="alert" className="adm-alert adm-alert--error">{error}</p>}
        <div className="adm-form__foot">
          {!confirm && 'id' in initial && initial.id && !initial.published && <button className="adm-btn adm-btn--danger-link" type="button" disabled={busy} onClick={() => setConfirm(true)}>Delete draft</button>}
          <button type="button" className="adm-btn adm-btn--ghost" disabled={busy} onClick={() => confirm ? setConfirm(false) : close()}>Cancel</button>
          <button className="adm-btn adm-btn--primary" disabled={busy}>{busy ? 'Saving…' : confirm ? 'Confirm deletion' : !entry ? 'Save SEO' : entry.published ? 'Save and publish' : 'published' in initial && initial.published ? 'Unpublish and save' : 'Save draft'}</button>
        </div>
      </form>
    </Modal>
  )
}
