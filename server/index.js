require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const nodemailer = require('nodemailer');
const db = require('./database');

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json({ limit: '100kb' }));

// Rate limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: 'Trop de requêtes, réessayez plus tard.',
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: 'Trop de tentatives de connexion.',
});

// JWT verification middleware
function authenticateToken(req, res, next) {
  const token = req.cookies?.token;
  if (!token) return res.status(401).json({ error: 'Non authentifié' });
  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Token invalide' });
    req.user = user;
    next();
  });
}

// Email config
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '').split(',').map(e => e.trim());
const MAX_CAPACITY = parseInt(process.env.MAX_CAPACITY || '300', 10);

// Génération code court 6 caractères
function generateShortCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

// POST /api/admin/login - Connexion admin
app.post('/api/admin/login', authLimiter, async (req, res) => {
  const { password } = req.body;
  const hashedPassword = process.env.ADMIN_PASSWORD_HASH;
  if (!hashedPassword) {
    return res.status(500).json({ error: 'Mot de passe admin non configuré' });
  }
  const match = await bcrypt.compare(password, hashedPassword);
  if (!match) {
    return res.status(401).json({ error: 'Mot de passe incorrect' });
  }
  const token = jwt.sign({ role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 8 * 60 * 60 * 1000,
  });
  res.json({ success: true });
});

// POST /api/admin/logout
app.post('/api/admin/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ success: true });
});

// POST /api/inscriptions - Inscription publique
app.post('/api/inscriptions', apiLimiter, async (req, res) => {
  const {
    firstName, lastName, phone, email, quartier, ageRange, amiMystere,
    amiColor, amiDrink, amiMusic, amiHobbies, amiGiftIdea, babyfoot, playstation, consent,
  } = req.body;

  if (!consent) return res.status(400).json({ error: 'Consent requis' });
  if (!firstName || !lastName || !phone || !email || !ageRange) {
    return res.status(400).json({ error: 'Champs obligatoires manquants' });
  }

  const phoneClean = phone.replace(/\s/g, '');
  const emailClean = email.toLowerCase().trim();

  // Vérifier unicité téléphone et email
  db.get('SELECT id FROM inscriptions WHERE phone = ? OR email = ?', [phoneClean, emailClean], async (err, row) => {
    if (err) return res.status(500).json({ error: 'Erreur base de données' });
    if (row) {
      if (row.phone === phoneClean) return res.status(409).json({ error: 'Ce numéro de téléphone est déjà utilisé' });
      return res.status(409).json({ error: 'Cette adresse e-mail est déjà utilisée' });
    }

    // Vérifier capacité
    db.get('SELECT COUNT(*) as count FROM inscriptions', [], async (err2, row2) => {
      if (err2) return res.status(500).json({ error: 'Erreur base de données' });
      if (row2.count >= MAX_CAPACITY) {
        return res.status(409).json({ error: 'La capacité maximale est atteinte' });
      }

      const token = uuidv4();
      const shortCode = generateShortCode();

      db.run(
        `INSERT INTO inscriptions 
         (token, short_code, first_name, last_name, phone, email, quartier, age_range, ami_mystere, 
          ami_color, ami_drink, ami_music, ami_hobbies, ami_gift_idea, babyfoot, playstation, consent)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          token, shortCode, firstName, lastName, phoneClean, emailClean, quartier, ageRange, amiMystere,
          amiColor, amiDrink, amiMusic, amiHobbies, amiGiftIdea, babyfoot ? 1 : 0, playstation ? 1 : 0, consent ? 1 : 0,
        ],
        async function (err3) {
          if (err3) return res.status(500).json({ error: 'Erreur lors de l\'inscription' });

          // Génération QR code
          const qrImage = await QRCode.toDataURL(token, { width: 300, margin: 2 });

          // Email participant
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
                    <img src="${qrImage}" alt="QR Code" style="width: 200px; height: 200px; display: block; margin: 0 auto;" />
                    <p style="margin: 10px 0 0; font-size: 14px; color: #2E070D; text-align: center;">Code: ${shortCode}</p>
                  </div>
                  <p style="margin: 0; font-size: 14px; color: #2E070D;">Présentez ce QR code à l'entrée le jour J.</p>
                  <p style="margin: 20px 0 0; font-size: 12px; color: #4A0E17;">Jeudi 24 décembre 2026 · 22h00 GMT · Adakpamé Camara Laye, Lomé</p>
                </div>
              </div>
            `,
          };

          // Email admins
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

          // Envoi emails (non bloquant)
          try {
            await transporter.sendMail(participantMail);
          } catch (e) {
            console.error('Erreur email participant:', e);
          }
          try {
            await transporter.sendMail(adminMail);
          } catch (e) {
            console.error('Erreur email admin:', e);
          }

          res.json({ success: true, shortCode });
        }
      );
    });
  });
});

// GET /api/admin/inscriptions - Liste protégée
app.get('/api/admin/inscriptions', authenticateToken, (req, res) => {
  db.all('SELECT * FROM inscriptions ORDER BY created_at DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Erreur base de données' });
    res.json(rows);
  });
});

// POST /api/admin/scan - Scan protégé
app.post('/api/admin/scan', authenticateToken, (req, res) => {
  const { code } = req.body; // code court ou token
  if (!code) return res.status(400).json({ error: 'Code requis' });

  db.get('SELECT * FROM inscriptions WHERE short_code = ? OR token = ?', [code, code], (err, row) => {
    if (err) return res.status(500).json({ error: 'Erreur base de données' });
    if (!row) return res.status(404).json({ error: 'Code introuvable', status: 'unknown' });

    if (row.scanned) {
      return res.json({ success: true, alreadyScanned: true, participant: row, status: 'already_used' });
    }

    // Scan atomique
    db.run(
      'UPDATE inscriptions SET scanned = 1, scanned_at = CURRENT_TIMESTAMP WHERE id = ? AND scanned = 0',
      [row.id],
      function (updateErr) {
        if (updateErr) return res.status(500).json({ error: 'Erreur mise à jour' });
        db.get('SELECT * FROM inscriptions WHERE id = ?', [row.id], (err2, updated) => {
          if (err2) return res.status(500).json({ error: 'Erreur récupération' });
          res.json({ success: true, alreadyScanned: false, participant: updated, status: 'success' });
        });
      }
    );
  });
});

// GET /api/admin/stats - Stats protégées
app.get('/api/admin/stats', authenticateToken, (req, res) => {
  db.get('SELECT COUNT(*) as total FROM inscriptions', [], (err, total) => {
    if (err) return res.status(500).json({ error: 'Erreur stats' });
    db.get('SELECT COUNT(*) as scanned FROM inscriptions WHERE scanned = 1', [], (err2, scanned) => {
      if (err2) return res.status(500).json({ error: 'Erreur stats' });
      db.get('SELECT COUNT(*) as ami FROM inscriptions WHERE ami_mystere = ?', ['Oui'], (err3, ami) => {
        if (err3) return res.status(500).json({ error: 'Erreur stats' });
        res.json({
          total: total.total,
          scanned: scanned.total,
          remaining: MAX_CAPACITY - total.total,
          ami: ami.total,
        });
      });
    });
  });
});

// POST /api/admin/resend-email - Renvoyer ticket
app.post('/api/admin/resend-email', authenticateToken, async (req, res) => {
  const { id } = req.body;
  db.get('SELECT * FROM inscriptions WHERE id = ?', [id], async (err, row) => {
    if (err) return res.status(500).json({ error: 'Erreur base de données' });
    if (!row) return res.status(404).json({ error: 'Inscription introuvable' });

    const qrImage = await QRCode.toDataURL(row.token, { width: 300, margin: 2 });
    const mail = {
      from: process.env.SMTP_USER,
      to: row.email,
      subject: 'Votre billet GODOPÉ 2026 (renvoi)',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #FBF8F6;">
          <div style="background: white; border-radius: 24px; padding: 30px;">
            <h1 style="color: #2E070D;">GODOPÉ 2026 — Renvoi de billet</h1>
            <img src="${qrImage}" alt="QR Code" style="width: 200px; height: 200px; display: block; margin: 20px auto;" />
            <p>Code : ${row.short_code}</p>
          </div>
        </div>
      `,
    };

    try {
      await transporter.sendMail(mail);
      res.json({ success: true });
    } catch (e) {
      console.error('Erreur renvoi email:', e);
      res.status(500).json({ error: 'Erreur envoi email' });
    }
  });
});

// GET /api/admin/export - Export CSV
app.get('/api/admin/export', authenticateToken, (req, res) => {
  db.all('SELECT * FROM inscriptions ORDER BY created_at DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: 'Erreur export' });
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
    res.send(csv);
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Serveur sécurisé démarré sur http://localhost:${PORT}`);
});
