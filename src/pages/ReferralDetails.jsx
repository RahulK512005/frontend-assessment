import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Cookies from 'js-cookie'
import Navbar from '../components/Navbar'
import { fetchReferralById } from '../api'
import { formatDate, formatProfit } from '../formatters'

export default function ReferralDetails() {
  const { id } = useParams()
  const [loading, setLoading] = useState(true)
  const [referral, setReferral] = useState(null)

  useEffect(() => {
    const token = Cookies.get('jwt_token')
    if (!token) return

    let cancelled = false
    setLoading(true)

    fetchReferralById(token, id)
      .then((row) => {
        if (!cancelled) setReferral(row)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => { cancelled = true }
  }, [id])

  if (loading) {
    return (
      <div className="app-shell">
        <Navbar />
        <main className="container page-content">
          <p className="status-msg">Loading referral…</p>
        </main>
      </div>
    )
  }

  if (!referral) {
    return (
      <div className="app-shell">
        <Navbar />
        <main className="container page-content">
          <Link to="/" className="back-link detail-back">← Back to dashboard</Link>
          <h1>Referral not found</h1>
        </main>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <Navbar />

      <main className="container page-content">
        <Link to="/" className="back-link detail-back">← Back to dashboard</Link>

        <div className="page-heading">
          <h1>Referral Details</h1>
          <p>Full information for this referral partner.</p>
        </div>

        <div className="detail-card">
          <div className="detail-header">
            <h2>{referral.name}</h2>
            <span className="service-badge">{referral.serviceName}</span>
          </div>

          <dl className="detail-list">
            <div className="detail-row">
              <dt>Referral ID</dt>
              <dd>{referral.id}</dd>
            </div>
            <div className="detail-row">
              <dt>Name</dt>
              <dd>{referral.name}</dd>
            </div>
            <div className="detail-row">
              <dt>Service Name</dt>
              <dd>{referral.serviceName}</dd>
            </div>
            <div className="detail-row">
              <dt>Date</dt>
              <dd>{formatDate(referral.date)}</dd>
            </div>
            <div className="detail-row">
              <dt>Profit</dt>
              <dd className="profit-cell">{formatProfit(referral.profit)}</dd>
            </div>
          </dl>
        </div>
      </main>
    </div>
  )
}
