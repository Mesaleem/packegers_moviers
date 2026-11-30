import { useEffect, useState } from 'react'
import Icon from '../../components/Icon'
import { useSettings, waHref } from '../../lib/settings'
import { adminApi, fmtDateTime, type Message, type Paginated } from '../adminApi'
import { Empty, PageHeader, Pagination } from '../ui'

export default function Messages() {
  const site = useSettings()
  const [filter, setFilter] = useState<'all' | 'unread'>('all')
  const [pageNo, setPageNo] = useState(1)
  const [page, setPage] = useState<Paginated<Message> | null>(null)
  const [openId, setOpenId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    adminApi
      .messages({ filter: filter === 'unread' ? 'unread' : undefined, page: pageNo })
      .then(setPage)
      .catch((e: Error) => setError(e.message))
  }, [filter, pageNo])

  const patch = (m: Message) => setPage((p) => (p ? { ...p, data: p.data.map((x) => (x.id === m.id ? m : x)) } : p))

  async function open(m: Message) {
    setOpenId(openId === m.id ? null : m.id)
    if (!m.is_read) patch(await adminApi.updateMessage(m.id, true))
  }

  async function toggleRead(m: Message) {
    patch(await adminApi.updateMessage(m.id, !m.is_read))
  }

  async function remove(m: Message) {
    if (!window.confirm(`Delete message from ${m.name}? This cannot be undone.`)) return
    await adminApi.deleteMessage(m.id)
    setPage((p) => (p ? { ...p, data: p.data.filter((x) => x.id !== m.id), total: p.total - 1 } : p))
  }

  return (
    <>
      <PageHeader title="Messages" sub="From the contact form" />
      <div className="adm-tabs">
        {(['all', 'unread'] as const).map((f) => (
          <button
            key={f}
            className={filter === f ? 'is-active' : ''}
            onClick={() => {
              setFilter(f)
              setPageNo(1)
            }}
          >
            {f === 'all' ? 'All' : 'Unread'}
          </button>
        ))}
      </div>
      {error && <p className="adm-alert adm-alert--error">{error}</p>}
      <section className="adm-panel adm-panel--flush">
        {!page ? (
          <div className="adm-skel" />
        ) : page.data.length === 0 ? (
          <Empty>No messages.</Empty>
        ) : (
          <ul className="adm-msgs">
            {page.data.map((m) => (
              <li key={m.id} className={`adm-msg ${m.is_read ? '' : 'is-unread'} ${openId === m.id ? 'is-open' : ''}`}>
                <button className="adm-msg__row" onClick={() => open(m)} aria-expanded={openId === m.id}>
                  <span className="adm-msg__dot" aria-label={m.is_read ? 'Read' : 'Unread'} />
                  <span className="adm-msg__who">
                    <strong>{m.name}</strong>
                    <small>{m.phone}</small>
                  </span>
                  <span className="adm-msg__preview">
                    {m.subject && <strong>{m.subject} - </strong>}
                    {m.message}
                  </span>
                  <span className="adm-msg__time">{fmtDateTime(m.created_at)}</span>
                </button>
                {openId === m.id && (
                  <div className="adm-msg__body">
                    <p>{m.message}</p>
                    <div className="adm-msg__actions">
                      <a className="adm-btn adm-btn--ghost" href={`tel:+91${m.phone.slice(-10)}`}>
                        <Icon name="phone" size={16} /> Call
                      </a>
                      <a className="adm-btn adm-btn--wa" href={waHref(`91${m.phone.slice(-10)}`, `Hi ${m.name}, thanks for contacting ${site.name}.`)} target="_blank" rel="noreferrer">
                        <Icon name="whatsapp" size={16} /> WhatsApp
                      </a>
                      {m.email && (
                        <a className="adm-btn adm-btn--ghost" href={`mailto:${m.email}?subject=${encodeURIComponent('Re: ' + (m.subject ?? 'Your enquiry'))}`}>
                          <Icon name="mail" size={16} /> Email
                        </a>
                      )}
                      <button className="adm-btn adm-btn--link" onClick={() => toggleRead(m)}>
                        Mark as {m.is_read ? 'unread' : 'read'}
                      </button>
                      <button className="adm-btn adm-btn--danger-link" onClick={() => remove(m)}>
                        Delete
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
        {page && <Pagination page={page} onPage={setPageNo} />}
      </section>
    </>
  )
}
