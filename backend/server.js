require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db');

const REPORT_TYPES = ['Lost', 'Found'];
const REPORT_STATUSES = ['Lost', 'Found', 'Claimed', 'Returned', 'Unclaimed'];

const app = express();
app.use(cors());
app.use(express.json());

// Health check: proves the server is running
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Read-only lookup: users (for the "Reported by" dropdown)
app.get('/api/users', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT user_id, name, user_type FROM users ORDER BY name'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Read-only lookup: items (with their category)
app.get('/api/items', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT i.item_id, i.item_name, c.category_name
       FROM item i
       JOIN category c ON i.category_id = c.category_id
       ORDER BY i.item_name`
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Read-only lookup: locations
app.get('/api/locations', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT location_id, location_name FROM location ORDER BY location_name'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// List reports, with optional search and filters
app.get('/api/reports', async (req, res) => {
  try {
    const { search, type, status, location_id } = req.query;
    const conditions = [];
    const values = [];

    if (search !== undefined && search !== '') {
      if (typeof search !== 'string' || search.length > 100) {
        return res.status(400).json({ error: 'Invalid search text.' });
      }
      values.push('%' + search + '%');
      conditions.push(
        '(r.description ILIKE $' + values.length + ' OR i.item_name ILIKE $' + values.length + ')'
      );
    }

    if (type !== undefined && type !== '') {
      if (!REPORT_TYPES.includes(type)) {
        return res.status(400).json({ error: 'Invalid report type.' });
      }
      values.push(type);
      conditions.push('r.report_type = $' + values.length);
    }

    if (status !== undefined && status !== '') {
      if (!REPORT_STATUSES.includes(status)) {
        return res.status(400).json({ error: 'Invalid status.' });
      }
      values.push(status);
      conditions.push('r.status = $' + values.length);
    }

    if (location_id !== undefined && location_id !== '') {
      if (!/^[1-9][0-9]*$/.test(location_id)) {
        return res.status(400).json({ error: 'Invalid location.' });
      }
      values.push(Number(location_id));
      conditions.push('r.location_id = $' + values.length);
    }

    const where = conditions.length ? 'WHERE ' + conditions.join(' AND ') : '';

    const result = await pool.query(
      `SELECT r.report_id, r.report_type, r.status, r.description,
              r.date_reported, r.date_lost_found, r.photo,
              u.name AS reported_by, i.item_name, c.category_name,
              l.location_name
       FROM report r
       JOIN users u ON r.user_id = u.user_id
       JOIN item i ON r.item_id = i.item_id
       JOIN category c ON i.category_id = c.category_id
       JOIN location l ON r.location_id = l.location_id
       ${where}
       ORDER BY r.date_reported DESC, r.report_id DESC`,
      values
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Single report (detail view)
app.get('/api/reports/:id', async (req, res) => {
  try {
    if (!/^[1-9][0-9]*$/.test(req.params.id)) {
      return res.status(400).json({ error: 'Invalid report ID.' });
    }
    const result = await pool.query(
      `SELECT r.report_id, r.user_id, r.item_id, r.location_id,
              r.report_type, r.status, r.description,
              r.date_reported, r.date_lost_found, r.photo,
              u.name AS reported_by, u.user_type,
              i.item_name, i.description AS item_description,
              c.category_name, l.location_name
       FROM report r
       JOIN users u ON r.user_id = u.user_id
       JOIN item i ON r.item_id = i.item_id
       JOIN category c ON i.category_id = c.category_id
       JOIN location l ON r.location_id = l.location_id
       WHERE r.report_id = $1`,
      [Number(req.params.id)]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Report not found.' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Validate and clean report input (used by add and edit)
function validateReport(body) {
  const errors = {};
  const isId = (v) => Number.isInteger(v) && v > 0;
  const isDate = (v) =>
    typeof v === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(v) &&
    !Number.isNaN(Date.parse(v)) &&
    new Date(v).toISOString().slice(0, 10) === v;

  const data = {
    user_id: Number(body.user_id),
    item_id: Number(body.item_id),
    location_id: Number(body.location_id),
    report_type: body.report_type,
    description: typeof body.description === 'string' ? body.description.trim() : '',
    date_reported: body.date_reported,
    date_lost_found: body.date_lost_found || null,
    status: body.status,
  };

  if (!isId(data.user_id)) errors.user_id = 'Please choose who is reporting.';
  if (!isId(data.item_id)) errors.item_id = 'Please choose an item.';
  if (!isId(data.location_id)) errors.location_id = 'Please choose a location.';
  if (!REPORT_TYPES.includes(data.report_type)) errors.report_type = 'Type must be Lost or Found.';
  if (!REPORT_STATUSES.includes(data.status)) errors.status = 'Please choose a valid status.';
  if (data.description.length < 5) errors.description = 'Description must be at least 5 characters.';
  if (data.description.length > 255) errors.description = 'Description must be 255 characters or fewer.';
  if (!isDate(data.date_reported)) errors.date_reported = 'Please enter a valid date.';
  if (data.date_lost_found !== null && !isDate(data.date_lost_found)) {
    errors.date_lost_found = 'Please enter a valid date.';
  }
  const today = new Date().toISOString().slice(0, 10);
  if (!errors.date_reported && data.date_reported > today) {
    errors.date_reported = 'Date reported cannot be in the future.';
  }
  if (!errors.date_lost_found && data.date_lost_found && data.date_lost_found > data.date_reported) {
    errors.date_lost_found = 'Date lost/found cannot be after the date reported.';
  }

  return { data, errors };
}

// Add a new report
app.post('/api/reports', async (req, res) => {
  try {
    const { data, errors } = validateReport(req.body || {});
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ error: 'Please fix the highlighted fields.', fields: errors });
    }
    const result = await pool.query(
      `INSERT INTO report
         (user_id, item_id, location_id, report_type, description,
          date_reported, date_lost_found, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING report_id`,
      [data.user_id, data.item_id, data.location_id, data.report_type,
       data.description, data.date_reported, data.date_lost_found, data.status]
    );
    res.status(201).json({ report_id: result.rows[0].report_id });
  } catch (err) {
    if (err.code === '23503') {
      return res.status(400).json({ error: 'Please fix the highlighted fields.',
        fields: { user_id: 'Please check the user, item, and location you selected.' } });
    }
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Update an existing report
app.put('/api/reports/:id', async (req, res) => {
  try {
    if (!/^[1-9][0-9]*$/.test(req.params.id)) {
      return res.status(400).json({ error: 'Invalid report ID.' });
    }
    const { data, errors } = validateReport(req.body || {});
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ error: 'Please fix the highlighted fields.', fields: errors });
    }
    const result = await pool.query(
      `UPDATE report
       SET user_id = $1, item_id = $2, location_id = $3, report_type = $4,
           description = $5, date_reported = $6, date_lost_found = $7, status = $8
       WHERE report_id = $9
       RETURNING report_id`,
      [data.user_id, data.item_id, data.location_id, data.report_type,
       data.description, data.date_reported, data.date_lost_found, data.status,
       Number(req.params.id)]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Report not found.' });
    }
    res.json({ report_id: result.rows[0].report_id });
  } catch (err) {
    if (err.code === '23503') {
      return res.status(400).json({ error: 'Please fix the highlighted fields.',
        fields: { user_id: 'Please check the user, item, and location you selected.' } });
    }
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

// Delete a report
app.delete('/api/reports/:id', async (req, res) => {
  try {
    if (!/^[1-9][0-9]*$/.test(req.params.id)) {
      return res.status(400).json({ error: 'Invalid report ID.' });
    }
    const result = await pool.query(
      'DELETE FROM report WHERE report_id = $1 RETURNING report_id',
      [Number(req.params.id)]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Report not found.' });
    }
    res.json({ deleted: result.rows[0].report_id });
  } catch (err) {
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
});

if (require.main === module) {
  const PORT = process.env.PORT || 3001;
  app.listen(PORT, () => {
    console.log('Server running on port ' + PORT);
  });
}

module.exports = app;