import http from 'http';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Charger .env manuellement
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  fs.readFileSync(envPath, 'utf8').split('\n').forEach(line => {
    const [key, ...valueParts] = line.split('=');
    if (key && valueParts.length) {
      process.env[key.trim()] = valueParts.join('=').trim();
    }
  });
}

// Configuration
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '').split(',').map(e => e.trim());
const MAX_CAPACITY = parseInt(process.env.MAX_CAPACITY || '300', 10);
const ADMIN_PASSWORD_HASH = process.env.ADMIN_PASSWORD_HASH || '';
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const PORT = process.env.PORT || 3001;

// Base de données JSON simple
const dbPath = path.join(__dirname, 'inscriptions.json');
let db = { inscriptions: [] };

function loadDb() {
  if (fs.existsSync(dbPath)) {
    try {
      db = JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    } catch (e) {
      db = { inscriptions: [] };
    }
  }
}

function saveDb() {
  fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
}

loadDb();

// Hash SHA-256 pour le développement
function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

// Token simple
function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

function verifyToken(token) {
  return token && token.length === 64;
}

// Génération code court 6 caractères
function generateShortCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

// UUID v4
function uuidv4() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

// Parser JSON body
function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => body += chunk);
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (e) {
        reject(e);
      }
    });
  });
}

// Middleware CORS
function setCORS(res) {
  res.setHeader('Access-Control-Allow-Origin', process.env.CORS_ORIGIN || '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

// Middleware cookie parsing
function parseCookies(req) {
  const cookie = req.headers.cookie;
  if (!cookie) return {};
  return Object.fromEntries(cookie.split(';').map(c => {
    const [k, v] = c.trim().split('=');
    return [k, v];
  }));
}

// Middleware auth
function authenticateToken(req, res) {
  const cookies = parseCookies(req);
  const token = cookies.token;
  if (!token || !verifyToken(token)) {
    res.statusCode = 401;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Non authentifié' }));
    return false;
  }
  return true;
}

// Server
const server = http.createServer(async (req, res) => {
  setCORS(res);

  if (req.method === 'OPTIONS') {
    res.statusCode = 200;
    res.end();
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  res.setHeader('Content-Type', 'application/json');

  // POST /api/admin/login
  if (pathname === '/api/admin/login' && req.method === 'POST') {
    const body = await parseBody(req);
    const { password } = body;
    if (!ADMIN_PASSWORD_HASH) {
      res.statusCode = 500;
      res.end(JSON.stringify({ error: 'Mot de passe admin non configuré' }));
      return;
    }
    const hashedInput = hashPassword(password);
    if (hashedInput !== ADMIN_PASSWORD_HASH) {
      res.statusCode = 401;
      res.end(JSON.stringify({ error: 'Mot de passe incorrect' }));
      return;
    }
    const token = generateToken();
    res.setHeader('Set-Cookie', `token=${token}; HttpOnly; Path=/; Max-Age=28800; SameSite=Strict`);
    res.end(JSON.stringify({ success: true }));
    return;
  }

  // POST /api/admin/logout
  if (pathname === '/api/admin/logout' && req.method === 'POST') {
    res.setHeader('Set-Cookie', 'token=; HttpOnly; Path=/; Max-Age=0');
    res.end(JSON.stringify({ success: true }));
    return;
  }

  // POST /api/inscriptions
  if (pathname === '/api/inscriptions' && req.method === 'POST') {
    const body = await parseBody(req);
    const {
      firstName, lastName, phone, email, quartier, ageRange, amiMystere,
      amiColor, amiDrink, amiMusic, amiHobbies, amiGiftIdea, babyfoot, playstation, consent,
    } = body;

    if (!consent) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Consent requis' }));
      return;
    }
    if (!firstName || !lastName || !phone || !email || !ageRange) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Champs obligatoires manquants' }));
      return;
    }

    const phoneClean = phone.replace(/\s/g, '');
    const emailClean = email.toLowerCase().trim();

    loadDb();

    const existing = db.inscriptions.find(
      r => r.phone === phoneClean || r.email === emailClean
    );
    if (existing) {
      if (existing.phone === phoneClean) {
        res.statusCode = 409;
        res.end(JSON.stringify({ error: 'Ce numéro de téléphone est déjà utilisé' }));
        return;
      }
      res.statusCode = 409;
      res.end(JSON.stringify({ error: 'Cette adresse e-mail est déjà utilisée' }));
      return;
    }

    if (db.inscriptions.length >= MAX_CAPACITY) {
      res.statusCode = 409;
      res.end(JSON.stringify({ error: 'La capacité maximale est atteinte' }));
      return;
    }

    const token = uuidv4();
    const shortCode = generateShortCode();
    const now = new Date().toISOString();

    const newRegistration = {
      id: db.inscriptions.length + 1,
      token,
      short_code: shortCode,
      first_name: firstName,
      last_name: lastName,
      phone: phoneClean,
      email: emailClean,
      quartier: quartier || null,
      age_range: ageRange,
      ami_mystere: amiMystere,
      ami_color: amiColor || null,
      ami_drink: amiDrink || null,
      ami_music: amiMusic || null,
      ami_hobbies: amiHobbies || null,
      ami_gift_idea: amiGiftIdea || null,
      babyfoot: babyfoot ? 1 : 0,
      playstation: playstation ? 1 : 0,
      consent: consent ? 1 : 0,
      scanned: 0,
      scanned_at: null,
      created_at: now,
    };

    db.inscriptions.push(newRegistration);
    saveDb();

    console.log('[EMAIL PARTICIPANT]', { to: email, shortCode, token });
    console.log('[EMAIL ADMIN]', { to: ADMIN_EMAILS, participant: newRegistration });

    res.end(JSON.stringify({ success: true, shortCode }));
    return;
  }

  // GET /api/admin/inscriptions
  if (pathname === '/api/admin/inscriptions' && req.method === 'GET') {
    if (!authenticateToken(req, res)) return;
    loadDb();
    res.end(JSON.stringify(db.inscriptions));
    return;
  }

  // POST /api/admin/scan
  if (pathname === '/api/admin/scan' && req.method === 'POST') {
    if (!authenticateToken(req, res)) return;
    const body = await parseBody(req);
    const { code } = body;
    if (!code) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Code requis' }));
      return;
    }

    loadDb();
    const index = db.inscriptions.findIndex(
      r => r.short_code === code || r.token === code
    );

    if (index === -1) {
      res.statusCode = 404;
      res.end(JSON.stringify({ error: 'Code introuvable', status: 'unknown' }));
      return;
    }

    const row = db.inscriptions[index];

    if (row.scanned) {
      res.end(JSON.stringify({ success: true, alreadyScanned: true, participant: row, status: 'already_used' }));
      return;
    }

    db.inscriptions[index].scanned = 1;
    db.inscriptions[index].scanned_at = new Date().toISOString();
    saveDb();

    res.end(JSON.stringify({ success: true, alreadyScanned: false, participant: db.inscriptions[index], status: 'success' }));
    return;
  }

  // GET /api/admin/stats
  if (pathname === '/api/admin/stats' && req.method === 'GET') {
    if (!authenticateToken(req, res)) return;
    loadDb();
    const total = db.inscriptions.length;
    const scanned = db.inscriptions.filter(r => r.scanned).length;
    const ami = db.inscriptions.filter(r => r.ami_mystere === 'Oui').length;
    res.end(JSON.stringify({
      total,
      scanned,
      remaining: MAX_CAPACITY - total,
      ami,
    }));
    return;
  }

  // POST /api/admin/resend-email
  if (pathname === '/api/admin/resend-email' && req.method === 'POST') {
    if (!authenticateToken(req, res)) return;
    const body = await parseBody(req);
    const { id } = body;
    loadDb();
    const row = db.inscriptions.find(r => r.id === id);
    if (!row) {
      res.statusCode = 404;
      res.end(JSON.stringify({ error: 'Inscription introuvable' }));
      return;
    }

    console.log('[EMAIL RENVOI]', { to: row.email, shortCode: row.short_code });
    res.end(JSON.stringify({ success: true }));
    return;
  }

  // GET /api/admin/export
  if (pathname === '/api/admin/export' && req.method === 'GET') {
    if (!authenticateToken(req, res)) return;
    loadDb();
    const rows = [...db.inscriptions].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    const headers = ['ID', 'Code court', 'Prénom', 'Nom', 'Téléphone', 'Email', 'Quartier', 'Tranche d\'âge', 'Ami mystère', 'Couleur', 'Boisson', 'Musique', 'Loisirs', 'Cadeau', 'Babyfoot', 'PlayStation', 'Scanné', 'Scanné à', 'Créé'];
    const csv = [
      headers.join(','),
      ...rows.map(r => [
        r.id, r.short_code, r.first_name, r.last_name, r.phone, r.email, r.quartier || '',
        r.age_range, r.ami_mystere, r.ami_color || '', r.ami_drink || '', r.ami_music || '',
        r.ami_hobbies || '', r.ami_gift_idea || '', r.babyfoot, r.playstation,
        r.scanned, r.scanned_at || '', r.created_at,
      ].join(',')),
    ].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="inscriptions-godope-2026.csv"');
    res.end(csv);
    return;
  }

  // 404
  res.statusCode = 404;
  res.end(JSON.stringify({ error: 'Not found' }));
});

server.listen(PORT, () => {
  console.log(`Serveur sécurisé démarré sur http://localhost:${PORT}`);
});
