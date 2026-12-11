import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import '../App.css'

function ReportDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const dialogRef = useRef(null)

  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')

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

  function openDialog() {
    setDeleteError('')
    dialogRef.current.showModal()
  }

  function closeDialog() {
    dialogRef.current.close()
  }

  async function confirmDelete() {
    setDeleting(true)
    setDeleteError('')
    try {
      const res = await fetch('/api/reports/' + encodeURIComponent(id), { method: 'DELETE' })
      if (!res.ok) throw new Error('failed')
      dialogRef.current.close()
      navigate('/')
    } catch {
      setDeleteError('Could not delete this report. Please try again.')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <main className="container">
      <p><Link to="/" className="back-link">← Back to all reports</Link></p>
      {report && (
        <p className="detail-actions">
          <Link to={'/reports/' + report.report_id + '/edit'} className="btn-secondary">Edit this report</Link>
          <button type="button" className="danger" onClick={openDialog}>Delete this report</button>
        </p>
      )}

      {loading && <p>Loading report...</p>}
      {error && <p role="alert">{error}</p>}

      {report && (
  <article className="detail-card">
    <p className="eyebrow">Report details · #{report.report_id}</p>
    <h1>{report.item_name}</h1>
    <div className="tiles">
      <div className="tile">
        <span className="tile-label">Report type</span>
        <span className={'badge type-' + report.report_type.toLowerCase()}>{report.report_type} item</span>
      </div>
      <div className="tile">
        <span className="tile-label">Status</span>
        <span className={'badge status-' + report.status.toLowerCase()}>{report.status}</span>
      </div>
      <div className="tile">
        <span className="tile-label">Category</span>
        <strong>{report.category_name}</strong>
      </div>
      <div className="tile">
        <span className="tile-label">Location</span>
        <strong>{report.location_name}</strong>
      </div>
      <div className="tile">
        <span className="tile-label">Date lost / found</span>
        <strong>{report.date_lost_found || 'Not provided'}</strong>
      </div>
      <div className="tile">
        <span className="tile-label">Date reported</span>
        <strong>{report.date_reported}</strong>
      </div>
      <div className="tile wide">
        <span className="tile-label">Report description</span>
        <span>{report.description}</span>
      </div>
      <div className="tile wide">
        <span className="tile-label">Reported by</span>
        <strong>{report.reported_by} ({report.user_type})</strong>
      </div>
    </div>
  </article>
)}

      <dialog ref={dialogRef} aria-labelledby="delete-title" className="confirm-dialog">
        <h2 id="delete-title">Delete this report?</h2>
        <p>
          {report ? 'The report for "' + report.item_name + '" will be permanently removed.' : ''}
          {' '}This cannot be undone.
        </p>
        {deleteError && <p role="alert" className="error">{deleteError}</p>}
        <div className="form-actions">
          <button type="button" onClick={closeDialog} disabled={deleting}>Cancel</button>
          <button type="button" className="danger" onClick={confirmDelete} disabled={deleting}>
            {deleting ? 'Deleting...' : 'Yes, delete'}
          </button>
        </div>
      </dialog>
    </main>
  )
}

export default ReportDetail