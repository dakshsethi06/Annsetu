const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'farmerdb',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD,
});

// Create farmers table if it doesn't exist
const initDB = async () => {
  const createTableQuery = `
    CREATE TABLE IF NOT EXISTS farmers (
      id SERIAL PRIMARY KEY,
      name VARCHAR(100) NOT NULL,
      phone VARCHAR(15) UNIQUE NOT NULL,
      village VARCHAR(100) NOT NULL,
      password VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  try {
    await pool.query(createTableQuery);
    console.log('✅ Database initialized — farmers table ready');
  } catch (err) {
    console.error('❌ Database init error:', err.message);
  }
};

module.exports = { pool, initDB };
