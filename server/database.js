import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, 'inscriptions.json');
const adapter = new JSONFile(dbPath);
const db = new Low(adapter, { inscriptions: [] });

// Initialiser la base de données
await db.read();
db.data = db.data || { inscriptions: [] };
await db.write();

export default db;
