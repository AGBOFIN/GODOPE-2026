// Base de données PostgreSQL pour production
// Utilisez pg (node-postgres) au lieu de la base JSON

import pg from 'pg';
const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

async function initDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS inscriptions (
      id SERIAL PRIMARY KEY,
      token TEXT UNIQUE NOT NULL,
      short_code TEXT UNIQUE NOT NULL,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      email TEXT NOT NULL,
      quartier TEXT,
      age_range TEXT NOT NULL,
      ami_mystere TEXT NOT NULL,
      ami_color TEXT,
      ami_drink TEXT,
      ami_music TEXT,
      ami_hobbies TEXT,
      ami_gift_idea TEXT,
      babyfoot INTEGER DEFAULT 0,
      playstation INTEGER DEFAULT 0,
      consent INTEGER NOT NULL,
      scanned INTEGER DEFAULT 0,
      scanned_at TIMESTAMP,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Index pour unicité
  await pool.query('CREATE UNIQUE INDEX IF NOT EXISTS idx_phone ON inscriptions(phone)');
  await pool.query('CREATE UNIQUE INDEX IF NOT EXISTS idx_email ON inscriptions(email)');
  await pool.query('CREATE INDEX IF NOT EXISTS idx_token ON inscriptions(token)');
  await pool.query('CREATE INDEX IF NOT EXISTS idx_short_code ON inscriptions(short_code)');
  await pool.query('CREATE INDEX IF NOT EXISTS idx_scanned ON inscriptions(scanned)');

  console.log('Base de données PostgreSQL initialisée');
}

// Adapter server/index.js pour utiliser cette base
// Remplacer les appels db.all/db.run/db.get par pool.query
// Utiliser des transactions pour les opérations atomiques

export { pool, initDatabase };
