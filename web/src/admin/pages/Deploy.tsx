import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { adminApi, fmtDateTime, type DeployStatus } from '../adminApi'
import { useAdminAuth } from '../auth'
import { PageHeader } from '../ui'

export default function Deploy() {
  const { user } = useAdminAuth()
  const [status, setStatus] = useState<DeployStatus | null>(null)
  const [error, setError] = useState<string | null>(null)
  const busy = !!status && (status.requested || status.running)

  // Refresh often while a deploy is waiting or running.
  useEffect(() => {
    if (!user?.is_super_admin) return
    const load = () =>
      adminApi
        .deployStatus()
        .then((s) => {
          setStatus(s)
          setError(null)
        })
        .catch((e: Error) => setError(e.message))
    load()
    const t = setInterval(load, busy ? 5000 : 30000)
    return () => clearInterval(t)
  }, [busy, user?.is_super_admin])

  if (!user?.is_super_admin) return <Navigate to="/admin" replace />

  async function deploy() {
    if (!window.confirm('Put the latest pushed code on the live website now?')) return
    try {
      setStatus(await adminApi.deploy())
    } catch (e) {
      setError((e as Error).message)
    }
  }

  const state = !status
    ? 'Checking…'
    : status.running
      ? 'Deploying now…'
      : status.requested
        ? 'Waiting for the server (up to 1 minute)…'
        : status.up_to_date === true
          ? 'The website is up to date.'
          : status.up_to_date === false
            ? 'New code is ready to deploy.'
            : 'Could not check GitHub for new code.'

  return (
    <>
      <PageHeader
        title="Deploy"
        sub="Push to main, wait about 2 minutes for the GitHub build, then press Deploy."
        actions={
          <button className="adm-btn adm-btn--primary" onClick={deploy} disabled={!status || busy}>
            {busy ? 'Deploying…' : 'Deploy'}
          </button>
        }
      />
      {error && <p className="adm-alert adm-alert--error">{error}</p>}
      <div className="adm-panel">
        <h2>{state}</h2>
        <p className="adm-muted">
          Live: {status?.deployed?.slice(0, 7) ?? '—'} · Latest build: {status?.latest?.sha.slice(0, 7) ?? '—'}
          {status?.latest && ` (${fmtDateTime(status.latest.built_at)})`}
        </p>
        {status?.up_to_date && <p className="adm-muted adm-small">After a deploy, refresh this page to load the new panel.</p>}
      </div>
      <div className="adm-panel">
        <h2>Deploy log</h2>
        <pre style={{ overflow: 'auto', maxHeight: 360, fontSize: '0.8rem', margin: 0 }}>{status?.log || 'Nothing yet.'}</pre>
      </div>
    </>
  )
}
