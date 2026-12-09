import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import '../App.css'

const TYPES = ['Lost', 'Found']
const STATUSES = ['Lost', 'Found', 'Claimed', 'Returned', 'Unclaimed']

function ReportList() {
  const [reports, setReports] = useState([])
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [type, setType] = useState('')
  const [status, setStatus] = useState('')
  const [locationId, setLocationId] = useState('')

  // Load the location dropdown once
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

  // Reload reports whenever a filter changes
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

  function clearFilters() {
    setSearch('')
    setType('')
    setStatus('')
    setLocationId('')
  }

  return (
    <main className="container">
      <h1>CampusFind</h1>
      <p>Lost and Found Management System</p>
<p><Link to="/reports/new">+ Add a report</Link></p>

      <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
        <div className="field">
          <label htmlFor="search">Search</label>
          <input
            id="search"
            type="search"
            maxLength={100}
            placeholder="Item or description"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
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
      {error && <p role="alert">{error}</p>}

      {!loading && !error && reports.length === 0 && (
        <p>No reports match your search.</p>
      )}

      {!loading && !error && reports.length > 0 && (
        <>
          <p aria-live="polite">{reports.length} report(s) found</p>
          <ul className="report-list">
            {reports.map((r) => (
              <li key={r.report_id} className="report-card">
               <Link to={'/reports/' + r.report_id}><strong>{r.item_name}</strong></Link> ({r.report_type})
                <div>{r.location_name} · {r.date_reported} · {r.status}</div>
                <div>{r.description}</div>
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}

export default ReportList