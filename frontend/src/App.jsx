import { useEffect, useState } from 'react'
import './App.css'

function App() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadReports() {
      try {
        const res = await fetch('/api/reports')
        if (!res.ok) throw new Error('failed')
        setReports(await res.json())
      } catch {
        setError('Could not load reports. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    loadReports()
  }, [])

  return (
    <main className="container">
      <h1>CampusFind</h1>
      <p>Lost and Found Management System</p>

      {loading && <p>Loading reports...</p>}
      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <ul className="report-list">
          {reports.map((r) => (
            <li key={r.report_id} className="report-card">
              <strong>{r.item_name}</strong> ({r.report_type})
              <div>{r.location_name} · {r.date_reported} · {r.status}</div>
              <div>{r.description}</div>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App