import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import '../App.css'

function ReportDetail() {
  const { id } = useParams()
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadReport() {
      setLoading(true)
      setError('')
      try {
        const res = await fetch('/api/reports/' + encodeURIComponent(id))
        if (res.status === 404 || res.status === 400) {
          setError('This report could not be found.')
          return
        }
        if (!res.ok) throw new Error('failed')
        setReport(await res.json())
      } catch {
        setError('Could not load this report. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    loadReport()
  }, [id])

  return (
    <main className="container">
      <p><Link to="/">← Back to all reports</Link></p>
{report && <p><Link to={'/reports/' + report.report_id + '/edit'}>Edit this report</Link></p>}

      {loading && <p>Loading report...</p>}
      {error && <p role="alert">{error}</p>}

      {report && (
        <article className="report-card">
          <h1>{report.item_name}</h1>
          <dl className="details">
            <dt>Type</dt><dd>{report.report_type}</dd>
            <dt>Status</dt><dd>{report.status}</dd>
            <dt>Category</dt><dd>{report.category_name}</dd>
            <dt>Location</dt><dd>{report.location_name}</dd>
            <dt>Reported by</dt><dd>{report.reported_by} ({report.user_type})</dd>
            <dt>Date reported</dt><dd>{report.date_reported}</dd>
            <dt>Date lost/found</dt><dd>{report.date_lost_found || 'Not provided'}</dd>
            <dt>Description</dt><dd>{report.description}</dd>
            <dt>Item details</dt><dd>{report.item_description || 'None'}</dd>
          </dl>
        </article>
      )}
    </main>
  )
}

export default ReportDetail