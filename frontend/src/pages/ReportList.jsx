import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import '../App.css'

const TYPES = ['Lost', 'Found']
const STATUSES = ['Lost', 'Found', 'Claimed', 'Returned', 'Unclaimed']

function statusClass(status) {
  return 'badge status-' + status.toLowerCase()
}

function ReportCard({ r }) {
  return (
    <li className="report-card">
      <div className="card-badges">
        <span className={'badge type-' + r.report_type.toLowerCase()}>{r.report_type} item</span>
        <span className={statusClass(r.status)}>{r.status}</span>
      </div>
      <h3>{r.item_name}</h3>
      <p className="card-desc">{r.description}</p>
      <p className="card-meta">
        Category: {r.category_name}<br />
        Location: {r.location_name}<br />
        Date: {r.date_lost_found || r.date_reported}
      </p>
      <div className="card-footer">
        <span className="card-by">Reported by {r.reported_by}</span>
        <Link to={'/reports/' + r.report_id} className="btn-link">View details</Link>
      </div>
    </li>
  )
}

function Section({ title, subtitle, items }) {
  return (
    <section className="list-section">
      <div className="section-head">
        <div>
          <h2>{title}</h2>
          <p className="muted">{subtitle}</p>
        </div>
        <span className="muted">{items.length} report(s)</span>
      </div>
      {items.length === 0 ? (
        <p className="muted">No reports in this section.</p>
      ) : (
        <ul className="report-list">
          {items.map((r) => <ReportCard key={r.report_id} r={r} />)}
        </ul>
      )}
    </section>
  )
}

function ReportList() {
  const [reports, setReports] = useState([])
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [all, setAll] = useState([])

  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [status, setStatus] = useState('')
  const [locationId, setLocationId] = useState('')

  useEffect(() => {
    async function loadLocations() {
      try {
        const res = await fetch('/api/locations')
        if (!res.ok) throw new Error('failed')
        setLocations(await res.json())
      } catch {
        setLocations([])
      }
    }
    loadLocations()
  }, [])

  useEffect(() => {
    async function loadReports() {
      setLoading(true)
      setError('')
      try {
        const params = new URLSearchParams()
        if (search.trim()) params.set('search', search.trim())
        if (type) params.set('type', type)
        if (status) params.set('status', status)
        if (locationId) params.set('location_id', locationId)
        const res = await fetch('/api/reports?' + params.toString())
        if (!res.ok) throw new Error('failed')
        setReports(await res.json())
      } catch {
        setError('Could not load reports. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    loadReports()
  }, [search, type, status, locationId])

  useEffect(() => {
  async function loadAll() {
    try {
      const res = await fetch('/api/reports')
      if (!res.ok) throw new Error('failed')
      setAll(await res.json())
    } catch {
      setAll([])
    }
  }
  loadAll()
}, [])

  function clearFilters() {
    setSearch('')
    setType('')
    setStatus('')
    setLocationId('')
  }

  const lost = reports.filter((r) => r.report_type === 'Lost')
  const found = reports.filter((r) => r.report_type === 'Found')

  const stats = [
  { n: all.filter((r) => !['Returned', 'Claimed'].includes(r.status)).length, label: 'Active listings' },
  { n: all.filter((r) => r.report_type === 'Lost').length, label: 'Lost reports' },
  { n: all.filter((r) => r.report_type === 'Found').length, label: 'Found reports' },
  { n: all.filter((r) => r.status === 'Returned').length, label: 'Returned items' },
]

  return (
    <main className="container">
      <section className="hero">
  <p className="hero-eyebrow">Campus lost &amp; found</p>
  <h1 className="hero-title">Find what matters.<br /><span>Bring it back.</span></h1>
  <p className="hero-text">A centralized lost-and-found service connecting the Partido State University community.</p>
  <div className="hero-actions">
    <Link to="/reports/new" className="hero-btn primary">+ Report lost item</Link>
    <Link to="/reports/new" className="hero-btn light">Report found item</Link>
  </div>
</section>

<ul className="stats">
  {stats.map((s) => (
    <li key={s.label} className="stat-card">
      <strong>{s.n}</strong>
      <span>{s.label}</span>
    </li>
  ))}
</ul>
      <div className="page-head">
        <div>
          <p className="eyebrow">Community listings</p>
          <h2>Browse reported items</h2>
          <p className="muted">Search recent items reported around campus.</p>
        </div>
        <Link to="/reports/new" className="btn-primary">+ Add a report</Link>
      </div>

      <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
        <div className="field">
          <label htmlFor="search">Search</label>
          <input id="search" type="search" maxLength={100} placeholder="Item or description"
            value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="type">Type</label>
          <select id="type" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="">All types</option>
            {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="status">Status</label>
          <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="location">Location</label>
          <select id="location" value={locationId} onChange={(e) => setLocationId(e.target.value)}>
            <option value="">All locations</option>
            {locations.map((l) => (
              <option key={l.location_id} value={l.location_id}>{l.location_name}</option>
            ))}
          </select>
        </div>
        <button type="button" onClick={clearFilters}>Clear filters</button>
      </form>

      {loading && <p>Loading reports...</p>}
      {error && <p role="alert" className="error">{error}</p>}

      {!loading && !error && reports.length === 0 && <p>No reports match your search.</p>}

      {!loading && !error && reports.length > 0 && (
        <>
          <p className="muted" aria-live="polite">{reports.length} report(s) found</p>
          <Section title="Missing items" subtitle="Items reported missing by students and campus members." items={lost} />
          <Section title="Found items" subtitle="Items found and turned in around campus." items={found} />
        </>
      )}
    </main>
  )
}

export default ReportList