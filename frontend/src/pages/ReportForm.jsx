import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import '../App.css'

const TYPES = ['Lost', 'Found']
const STATUSES = ['Lost', 'Found', 'Claimed', 'Returned', 'Unclaimed']

const today = new Date().toISOString().slice(0, 10)

const EMPTY = {
  user_id: '',
  item_id: '',
  location_id: '',
  report_type: '',
  status: '',
  description: '',
  date_reported: today,
  date_lost_found: '',
}

function validate(values) {
  const errors = {}
  if (!values.user_id) errors.user_id = 'Please choose who is reporting.'
  if (!values.item_id) errors.item_id = 'Please choose an item.'
  if (!values.location_id) errors.location_id = 'Please choose a location.'
  if (!values.report_type) errors.report_type = 'Please choose Lost or Found.'
  if (!values.status) errors.status = 'Please choose a status.'
  const desc = values.description.trim()
  if (desc.length < 5) errors.description = 'Description must be at least 5 characters.'
  if (desc.length > 255) errors.description = 'Description must be 255 characters or fewer.'
  if (!values.date_reported) errors.date_reported = 'Please enter the date reported.'
  else if (values.date_reported > today) errors.date_reported = 'Date reported cannot be in the future.'
  if (values.date_lost_found && values.date_reported && values.date_lost_found > values.date_reported) {
    errors.date_lost_found = 'Date lost/found cannot be after the date reported.'
  }
  return errors
}

function ReportForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [searchParams] = useSearchParams()
  const presetType = ['Lost', 'Found'].includes(searchParams.get('type')) ? searchParams.get('type') : ''

  const [values, setValues] = useState({ ...EMPTY, report_type: presetType })
  const [errors, setErrors] = useState({})
  const [users, setUsers] = useState([])
  const [items, setItems] = useState([])
  const [locations, setLocations] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    async function load() {
      try {
        const [u, i, l] = await Promise.all([
          fetch('/api/users'),
          fetch('/api/items'),
          fetch('/api/locations'),
        ])
        if (!u.ok || !i.ok || !l.ok) throw new Error('failed')
        setUsers(await u.json())
        setItems(await i.json())
        setLocations(await l.json())

        if (isEdit) {
          const r = await fetch('/api/reports/' + encodeURIComponent(id))
          if (!r.ok) {
            setFormError('This report could not be found.')
            return
          }
          const rep = await r.json()
          setValues({
            user_id: String(rep.user_id),
            item_id: String(rep.item_id),
            location_id: String(rep.location_id),
            report_type: rep.report_type,
            status: rep.status,
            description: rep.description || '',
            date_reported: rep.date_reported,
            date_lost_found: rep.date_lost_found || '',
          })
        }
      } catch {
        setFormError('Could not load the form. Please try again.')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, isEdit])

  function change(e) {
    setValues({ ...values, [e.target.name]: e.target.value })
  }

  async function submit(e) {
    e.preventDefault()
    setFormError('')
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length > 0) return

    setSaving(true)
    try {
      const res = await fetch(isEdit ? '/api/reports/' + encodeURIComponent(id) : '/api/reports', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      })
      const data = await res.json()
      if (res.status === 400 && data.fields) {
        setErrors(data.fields)
        return
      }
      if (!res.ok) throw new Error('failed')
      navigate('/reports/' + data.report_id)
    } catch {
      setFormError('Something went wrong. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  function field(name, label, control) {
    const err = errors[name]
    return (
      <div className="field">
        <label htmlFor={name}>{label}</label>
        {control}
        {err && <span className="error" id={name + '-error'} role="alert">{err}</span>}
      </div>
    )
  }

  function aria(name) {
    return { 'aria-invalid': errors[name] ? 'true' : 'false', 'aria-describedby': errors[name] ? name + '-error' : undefined }
  }

  if (loading) return <main className="container"><p>Loading form...</p></main>

  return (
    <main className="container">
      <p><Link to="/" className="back-link">← Back to all reports</Link></p>
      <h1>{isEdit ? 'Edit report' : 'Add a report'}</h1>

      {formError && <p role="alert" className="error">{formError}</p>}

      <form onSubmit={submit} noValidate className="report-form">
        {field('user_id', 'Reported by',
          <select id="user_id" name="user_id" value={values.user_id} onChange={change} {...aria('user_id')}>
            <option value="">Choose a person</option>
            {users.map((u) => <option key={u.user_id} value={u.user_id}>{u.name} ({u.user_type})</option>)}
          </select>
        )}
        {field('item_id', 'Item',
          <select id="item_id" name="item_id" value={values.item_id} onChange={change} {...aria('item_id')}>
            <option value="">Choose an item</option>
            {items.map((i) => <option key={i.item_id} value={i.item_id}>{i.item_name} ({i.category_name})</option>)}
          </select>
        )}
        {field('location_id', 'Location',
          <select id="location_id" name="location_id" value={values.location_id} onChange={change} {...aria('location_id')}>
            <option value="">Choose a location</option>
            {locations.map((l) => <option key={l.location_id} value={l.location_id}>{l.location_name}</option>)}
          </select>
        )}
        {field('report_type', 'Report type',
          <select id="report_type" name="report_type" value={values.report_type} onChange={change} {...aria('report_type')}>
            <option value="">Choose a type</option>
            {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        )}
        {field('status', 'Status',
          <select id="status" name="status" value={values.status} onChange={change} {...aria('status')}>
            <option value="">Choose a status</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        )}
        {field('description', 'Description',
          <textarea id="description" name="description" rows={4} maxLength={255}
            value={values.description} onChange={change} {...aria('description')} />
        )}
        {field('date_reported', 'Date reported',
          <input id="date_reported" name="date_reported" type="date" max={today}
            value={values.date_reported} onChange={change} {...aria('date_reported')} />
        )}
        {field('date_lost_found', 'Date lost/found (optional)',
          <input id="date_lost_found" name="date_lost_found" type="date" max={today}
            value={values.date_lost_found} onChange={change} {...aria('date_lost_found')} />
        )}

        <div className="form-actions">
          <button type="submit" disabled={saving}>{saving ? 'Saving...' : (isEdit ? 'Save changes' : 'Add report')}</button>
          <Link to={isEdit ? '/reports/' + id : '/'} className="btn-secondary">Cancel</Link>
        </div>
      </form>
    </main>
  )
}

export default ReportForm