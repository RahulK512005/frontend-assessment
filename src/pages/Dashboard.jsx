import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Cookies from 'js-cookie'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { fetchReferrals } from '../api'
import { formatDate, formatProfit } from '../formatters'

const PAGE_SIZE = 10

function copyText(text) {
  navigator.clipboard.writeText(text).catch(() => {
    // fallback for older browsers
    const el = document.createElement('textarea')
    el.value = text
    document.body.appendChild(el)
    el.select()
    document.execCommand('copy')
    document.body.removeChild(el)
  })
}

export default function Dashboard() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [metrics, setMetrics] = useState([])
  const [serviceSummary, setServiceSummary] = useState(null)
  const [referralInfo, setReferralInfo] = useState({ link: '', code: '' })
  const [allRows, setAllRows] = useState([])
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('desc')
  const [page, setPage] = useState(1)

  useEffect(() => {
    const token = Cookies.get('jwt_token')
    if (!token) return

    let cancelled = false
    setLoading(true)
    setError('')

    fetchReferrals(token, { search, sort })
      .then((data) => {
        if (cancelled) return
        setMetrics(data.metrics || [])
        setServiceSummary(data.serviceSummary || {})
        setReferralInfo(data.referral || { link: '', code: '' })
        setAllRows(data.referrals || [])
        setPage(1)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [search, sort])

  const totalPages = Math.max(1, Math.ceil(allRows.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const startIdx = (safePage - 1) * PAGE_SIZE
  const visibleRows = allRows.slice(startIdx, startIdx + PAGE_SIZE)

  const rangeStart = allRows.length === 0 ? 0 : startIdx + 1
  const rangeEnd = Math.min(startIdx + PAGE_SIZE, allRows.length)

  function goToPage(n) {
    if (n >= 1 && n <= totalPages) setPage(n)
  }

  return (
    <div className="app-shell">
      <Navbar />

      <main className="container page-content">
        <div className="page-heading">
          <h1>Referral Dashboard</h1>
          <p>Track your referrals, earnings, and partner activity in one place.</p>
        </div>

        {loading && <p className="status-msg">Loading dashboard…</p>}

        {error && (
          <p className="status-msg error" role="alert">{error}</p>
        )}

        {!loading && !error && (
          <>
            <section className="card-section" role="region" aria-label="Overview metrics">
              <h2 className="section-title">Overview</h2>
              <div className="metrics-grid">
                {metrics.map((m) => (
                  <div key={m.id || m.label} className="metric-card">
                    <span className="metric-icon" aria-hidden="true">◆</span>
                    <span className="metric-value">{m.value}</span>
                    <span className="metric-label">{m.label}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="card-section" aria-label="Service summary">
              <h2 className="section-title">Service summary</h2>
              <div className="summary-row">
                <div className="summary-item">
                  <span className="summary-label">Service</span>
                  <span className="summary-value accent">{serviceSummary?.service || '—'}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Your Referrals</span>
                  <span className="summary-value">{serviceSummary?.yourReferrals ?? '—'}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Active Referrals</span>
                  <span className="summary-value">{serviceSummary?.activeReferrals ?? '—'}</span>
                </div>
                <div className="summary-item">
                  <span className="summary-label">Total Ref. Earnings</span>
                  <span className="summary-value">{serviceSummary?.totalRefEarnings ?? '—'}</span>
                </div>
              </div>
            </section>

            <section className="card-section" aria-label="Share referral">
              <h2 className="section-title">Refer friends and earn more</h2>
              <div className="share-grid">
                <div className="share-field">
                  <label htmlFor="ref-link">Your Referral Link</label>
                  <div className="input-with-btn">
                    <input id="ref-link" readOnly value={referralInfo.link} />
                    <button type="button" className="btn btn-primary" onClick={() => copyText(referralInfo.link)}>
                      Copy
                    </button>
                  </div>
                </div>
                <div className="share-field">
                  <label htmlFor="ref-code">Your Referral Code</label>
                  <div className="input-with-btn">
                    <input id="ref-code" readOnly value={referralInfo.code} />
                    <button type="button" className="btn btn-primary" onClick={() => copyText(referralInfo.code)}>
                      Copy
                    </button>
                  </div>
                </div>
              </div>
            </section>

            <section className="card-section">
              <h2 className="section-title">All referrals</h2>

              <div className="table-toolbar">
                <input
                  type="search"
                  placeholder="Name or service…"
                  aria-label="Search referrals"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="search-input"
                />
                <label className="sort-label">
                  Sort by date
                  <select value={sort} onChange={(e) => setSort(e.target.value)}>
                    <option value="desc">Newest first</option>
                    <option value="asc">Oldest first</option>
                  </select>
                </label>
              </div>

              <div className="table-wrap">
                <table className="referrals-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Service</th>
                      <th>Date</th>
                      <th>Profit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleRows.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="empty-cell">No matching entries</td>
                      </tr>
                    ) : (
                      visibleRows.map((row) => (
                        <tr
                          key={row.id}
                          className="clickable-row"
                          onClick={() => navigate(`/referral/${row.id}`)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault()
                              navigate(`/referral/${row.id}`)
                            }
                          }}
                          tabIndex={0}
                          role="link"
                        >
                          <td>{row.name}</td>
                          <td>{row.serviceName}</td>
                          <td>{formatDate(row.date)}</td>
                          <td className="profit-cell">{formatProfit(row.profit)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              <div className="table-footer">
                <span className="entries-info">
                  Showing {rangeStart}–{rangeEnd} of {allRows.length} entries
                </span>

                {totalPages > 1 && (
                  <div className="pagination">
                    <button
                      type="button"
                      disabled={safePage === 1}
                      onClick={() => goToPage(safePage - 1)}
                    >
                      Previous
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                      <button
                        key={n}
                        type="button"
                        className={n === safePage ? 'page-active' : ''}
                        onClick={() => goToPage(n)}
                      >
                        {n}
                      </button>
                    ))}

                    <button
                      type="button"
                      disabled={safePage === totalPages}
                      onClick={() => goToPage(safePage + 1)}
                    >
                      Next
                    </button>
                  </div>
                )}
              </div>
            </section>
          </>
        )}
      </main>

      <Footer />
    </div>
  )
}
