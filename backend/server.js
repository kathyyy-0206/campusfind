require('dotenv').config();
const express = require('express');
const cors = require('cors');
const pool = require('./db');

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

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log('Server running on port ' + PORT);
});