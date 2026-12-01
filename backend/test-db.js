require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

async function main() {
  try {
    const result = await pool.query('SELECT COUNT(*) AS total FROM report WHERE report_id > $1', [0]);
    console.log('Connected. Reports in database:', result.rows[0].total);
  } catch (err) {
    console.log('Connection failed:', err.code || err.message);
  } finally {
    await pool.end();
  }
}

main();