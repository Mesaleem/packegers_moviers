import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { adminApi, fmtDateTime, type Activity as Row, type Paginated, type PanelUser } from '../adminApi'
import { useAdminAuth } from '../auth'
import { Empty, PageHeader, Pagination } from '../ui'

export default function Activity() {
  const { user } = useAdminAuth()
  const [data, setData] = useState<Paginated<Row> | null>(null)
  const [users, setUsers] = useState<PanelUser[]>([])
  const [userId, setUserId] = useState(0)
  const [page, setPage] = useState(1)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (user?.is_super_admin) adminApi.users().then(setUsers).catch(() => {})
  }, [user?.is_super_admin])

  useEffect(() => {
    if (!user?.is_super_admin) return
    adminApi
      .activity({ user_id: userId || undefined, page })
      .then(setData)
      .catch((e: Error) => setError(e.message))
  }, [user?.is_super_admin, userId, page])

  if (!user?.is_super_admin) return <Navigate to="/admin" replace />

  return (
    <>
      <PageHeader
        title="Activity"
        sub="Sign-ins, changes and lead exports by every user."
        actions={
          <select
            className="adm-input"
            aria-label="Filter by user"
            value={userId}
            onChange={(e) => {
              setUserId(Number(e.target.value))
              setPage(1)
            }}
          >
            <option value={0}>All users</option>
            {users.map((u) => (
              <option key={u.id} value={u.id}>
                {u.email}
              </option>
            ))}
          </select>
        }
      />
      {error && <p className="adm-alert adm-alert--error">{error}</p>}
      {!data ? (
        <div className="adm-skel" />
      ) : data.data.length === 0 ? (
        <Empty>No activity recorded yet.</Empty>
      ) : (
        <div className="adm-panel adm-panel--flush">
          <div className="adm-table-wrap">
            <table className="adm-table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>User</th>
                  <th>What</th>
                </tr>
              </thead>
              <tbody>
                {data.data.map((a) => (
                  <tr key={a.id}>
                    <td>{fmtDateTime(a.created_at)}</td>
                    <td>
                      {a.user_email}
                      <div className="adm-muted adm-small">{a.ip}</div>
                    </td>
                    <td>
                      <strong>{a.action}</strong>
                      {a.details && <div className="adm-muted adm-small" style={{ wordBreak: 'break-word' }}>{a.details}</div>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data} onPage={setPage} />
        </div>
      )}
    </>
  )
}
