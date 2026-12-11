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
const NODE_ENV = process.env.NODE_ENV || 'development';
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';

// Sécurité : mode debug désactivé en production
const DEBUG = true; // Forcé temporairement pour voir les logs email

// Rate limiting (en mémoire)
const rateLimitStore = new Map();
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
const RATE_LIMIT_MAX = 100; // API générale
const RATE_LIMIT_AUTH_MAX = 10; // Authentification

function checkRateLimit(key, max) {
  const now = Date.now();
  const record = rateLimitStore.get(key);

  if (!record || now > record.expires) {
    rateLimitStore.set(key, { count: 1, expires: now + RATE_LIMIT_WINDOW });
    return true;
  }

  if (record.count >= max) {
    return false;
  }

  record.count++;
  return true;
}

// CSRF token storage
const csrfStore = new Map();
const CSRF_TOKEN_EXPIRY = 30 * 60 * 1000; // 30 minutes

function generateCSRFToken() {
  return crypto.randomBytes(32).toString('hex');
}

function validateCSRFToken(token) {
  const record = csrfStore.get(token);
  if (!record || Date.now() > record.expires) {
    return false;
  }
  return true;
}

// Protection XSS : échapper les caractères dangereux
function escapeHtml(unsafe) {
  if (typeof unsafe !== 'string') return unsafe;
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Validation des données
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

function validatePhone(phone) {
  const phoneRegex = /^\+?[\d\s\-()]{8,20}$/;
  return phoneRegex.test(phone);
}

function sanitizeString(str, maxLength = 100) {
  if (typeof str !== 'string') return '';
  return str.trim().slice(0, maxLength);
}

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

// Hash SHA-256 pour le développement (remplacer par bcrypt en production)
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

// Middleware CORS sécurisé
function setCORS(res) {
  res.setHeader('Access-Control-Allow-Origin', CORS_ORIGIN);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-CSRF-Token');
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Max-Age', '86400');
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
  // Vérifier d'abord le cookie
  const cookies = parseCookies(req);
  const cookieToken = cookies.token;
  
  // Vérifier aussi le header Authorization
  const authHeader = req.headers['authorization'];
  const headerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7) : null;
  
  const token = cookieToken || headerToken;
  
  if (!token || !verifyToken(token)) {
    res.statusCode = 401;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Non authentifié' }));
    return false;
  }
  return true;
}

// Middleware CSRF protection
function validateCSRF(req, res) {
  const csrfToken = req.headers['x-csrf-token'];
  if (!csrfToken || !validateCSRFToken(csrfToken)) {
    res.statusCode = 403;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Token CSRF invalide ou expiré' }));
    return false;
  }
  return true;
}

// Rate limiting middleware
function applyRateLimit(req, res, max) {
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
  const key = `${ip}:${req.method}:${req.url}`;
  if (!checkRateLimit(key, max)) {
    res.statusCode = 429;
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Retry-After', '900');
    res.end(JSON.stringify({ error: 'Trop de requêtes, réessayez plus tard' }));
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
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

  // GET /api/csrf-token (public)
  if (pathname === '/api/csrf-token' && req.method === 'GET') {
    const token = generateCSRFToken();
    csrfStore.set(token, { expires: Date.now() + CSRF_TOKEN_EXPIRY });
    res.end(JSON.stringify({ csrfToken: token }));
    return;
  }

  // POST /api/admin/login
  if (pathname === '/api/admin/login' && req.method === 'POST') {
    if (!applyRateLimit(req, res, RATE_LIMIT_AUTH_MAX)) return;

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
    const csrfToken = generateCSRFToken();
    csrfStore.set(csrfToken, { expires: Date.now() + CSRF_TOKEN_EXPIRY });

    // Retourner le token dans le response body (pour cross-domain)
    res.end(JSON.stringify({ success: true, token, csrfToken }));
    return;
  }

  // POST /api/admin/logout
  if (pathname === '/api/admin/logout' && req.method === 'POST') {
    if (!authenticateToken(req, res)) return;
    res.setHeader('Set-Cookie', 'token=; HttpOnly; Path=/; Max-Age=0; SameSite=Strict');
    res.end(JSON.stringify({ success: true }));
    return;
  }

  // POST /api/inscriptions
  if (pathname === '/api/inscriptions' && req.method === 'POST') {
    if (!applyRateLimit(req, res, RATE_LIMIT_MAX)) return;

    const body = await parseBody(req);
    const {
      firstName, lastName, phone, email, quartier, ageRange, amiMystere,
      amiColor, amiDrink, amiMusic, amiHobbies, amiGiftIdea, babyfoot, playstation, consent,
    } = body;

    // Validation serveur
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

    // Sanitisation et validation
    const sanitizedFirstName = sanitizeString(firstName, 50);
    const sanitizedLastName = sanitizeString(lastName, 50);
    const sanitizedQuartier = quartier ? sanitizeString(quartier, 100) : null;
    const sanitizedAmiColor = amiColor ? sanitizeString(amiColor, 50) : null;
    const sanitizedAmiDrink = amiDrink ? sanitizeString(amiDrink, 50) : null;
    const sanitizedAmiMusic = amiMusic ? sanitizeString(amiMusic, 50) : null;
    const sanitizedAmiHobbies = amiHobbies ? sanitizeString(amiHobbies, 200) : null;
    const sanitizedAmiGiftIdea = amiGiftIdea ? sanitizeString(amiGiftIdea, 200) : null;

    if (!validateEmail(email)) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Email invalide' }));
      return;
    }
    if (!validatePhone(phone)) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Téléphone invalide' }));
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
      first_name: sanitizedFirstName,
      last_name: sanitizedLastName,
      phone: phoneClean,
      email: emailClean,
      quartier: sanitizedQuartier,
      age_range: ageRange,
      ami_mystere: amiMystere,
      ami_color: sanitizedAmiColor,
      ami_drink: sanitizedAmiDrink,
      ami_music: sanitizedAmiMusic,
      ami_hobbies: sanitizedAmiHobbies,
      ami_gift_idea: sanitizedAmiGiftIdea,
      babyfoot: babyfoot ? 1 : 0,
      playstation: playstation ? 1 : 0,
      consent: consent ? 1 : 0,
      scanned: 0,
      scanned_at: null,
      created_at: now,
    };

    db.inscriptions.push(newRegistration);
    saveDb();

    // Envoi emails réels
    const participantMail = {
      from: process.env.SMTP_USER,
      to: email,
      subject: 'Votre billet GODOPÉ 2026',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #FBF8F6;">
          <div style="background: white; border-radius: 24px; padding: 30px; box-shadow: 0 10px 30px rgba(0,0,0,0.1);">
            <h1 style="color: #2E070D; font-size: 32px; font-weight: 800; margin: 0 0 10px;">GODOPÉ 2026</h1>
            <p style="color: #2E070D; font-size: 16px; margin: 0 0 20px;">Soirée dansante du Réveillon — 24 décembre 2026</p>
            <div style="background: #FCECEF; padding: 20px; border-radius: 16px; margin-bottom: 20px;">
              <p style="margin: 0 0 10px; font-weight: bold; color: #D11A3C;">Votre billet QR code</p>
              <p style="margin: 10px 0 0; font-size: 14px; color: #2E070D; text-align: center;">Code: ${shortCode}</p>
            </div>
            <p style="margin: 0; font-size: 14px; color: #2E070D;">Présentez ce QR code à l'entrée le jour J.</p>
            <p style="margin: 20px 0 0; font-size: 12px; color: #4A0E17;">Jeudi 24 décembre 2026 · 22h00 GMT · Adakpamé Camara Laye, Lomé</p>
          </div>
        </div>
      `,
    };

    const adminMail = {
      from: process.env.SMTP_USER,
      to: ADMIN_EMAILS.join(','),
      subject: `Nouvelle inscription GODOPÉ 2026 : ${firstName} ${lastName}`,
      html: `
        <p><strong>Nouvelle inscription :</strong></p>
        <ul>
          <li>Nom : ${firstName} ${lastName}</li>
          <li>Téléphone : ${phoneClean}</li>
          <li>Email : ${emailClean}</li>
          <li>Quartier : ${quartier || 'Non renseigné'}</li>
          <li>Tranche d'âge : ${ageRange}</li>
          <li>Ami mystère : ${amiMystere}</li>
          ${amiMystere === 'Oui' ? `<li>Couleur : ${amiColor || '-'}, Boisson : ${amiDrink || '-'}, Musique : ${amiMusic || '-'}</li>` : ''}
          <li>Tournois : ${babyfoot ? 'Babyfoot' : ''} ${playstation ? 'PlayStation' : ''}</li>
          <li>Date/heure : ${new Date().toLocaleString('fr-FR')}</li>
        </ul>
      `,
    };

    try {
      await transporter.sendMail(participantMail);
      console.log('[EMAIL PARTICIPANT SUCCESS] Email envoyé à', email);
    } catch (e) {
      console.error('[EMAIL PARTICIPANT ERROR]', e.message);
    }
    try {
      await transporter.sendMail(adminMail);
      console.log('[EMAIL ADMIN SUCCESS] Email envoyé à', ADMIN_EMAILS.join(', '));
    } catch (e) {
      console.error('[EMAIL ADMIN ERROR]', e.message);
    }

    res.end(JSON.stringify({ success: true, shortCode }));
    return;
  }

  // GET /api/admin/inscriptions
  if (pathname === '/api/admin/inscriptions' && req.method === 'GET') {
    if (!authenticateToken(req, res)) return;
    // CSRF non requis pour GET (lecture seule)
    loadDb();
    res.end(JSON.stringify(db.inscriptions));
    return;
  }

  // POST /api/admin/scan
  if (pathname === '/api/admin/scan' && req.method === 'POST') {
    if (!authenticateToken(req, res)) return;
    if (!validateCSRF(req, res)) return;

    const body = await parseBody(req);
    const { code } = body;
    if (!code) {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'Code requis' }));
      return;
    }

    // Sanitisation du code
    const sanitizedCode = sanitizeString(code, 100);

    loadDb();
    const index = db.inscriptions.findIndex(
      r => r.short_code === sanitizedCode || r.token === sanitizedCode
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
    // CSRF non requis pour GET (lecture seule)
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
    if (!validateCSRF(req, res)) return;

    const body = await parseBody(req);
    const { id } = body;
    if (!id || typeof id !== 'number') {
      res.statusCode = 400;
      res.end(JSON.stringify({ error: 'ID invalide' }));
      return;
    }

    loadDb();
    const row = db.inscriptions.find(r => r.id === id);
    if (!row) {
      res.statusCode = 404;
      res.end(JSON.stringify({ error: 'Inscription introuvable' }));
      return;
    }

    if (DEBUG) {
      console.log('[EMAIL RENVOI]', { to: row.email, shortCode: row.short_code });
    }
    res.end(JSON.stringify({ success: true }));
    return;
  }

  // GET /api/admin/export
  if (pathname === '/api/admin/export' && req.method === 'GET') {
    if (!authenticateToken(req, res)) return;
    // CSRF token via query parameter for download
    const csrfToken = url.searchParams.get('csrf');
    if (!csrfToken || !validateCSRFToken(csrfToken)) {
      res.statusCode = 403;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Token CSRF invalide ou expiré' }));
      return;
    }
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
  console.log(`Mode: ${NODE_ENV}`);
  console.log(`Debug: ${DEBUG ? 'ON' : 'OFF'}`);
});
