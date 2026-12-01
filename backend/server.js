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

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log('Server running on port ' + PORT);
});