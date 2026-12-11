const express = require('express');
const cors = require('cors');
const QRCode = require('qrcode');
const db = require('./database');
const nodemailer = require('nodemailer');

const app = express();
app.use(cors());
app.use(express.json());

// Configuration email (à remplacer par vos credentials)
const emailConfig = {
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER || 'votre-email@gmail.com',
    pass: process.env.SMTP_PASS || 'votre-mot-de-passe',
  },
};

const transporter = nodemailer.createTransport(emailConfig);

// Génération QR code unique
function generateQRCode() {
  return 'GOD-' + Date.now() + '-' + Math.random().toString(36).substring(2, 8).toUpperCase();
}

// POST /api/inscriptions - Créer une inscription
app.post('/api/inscriptions', async (req, res) => {
  const {
    firstName,
    lastName,
    phone,
    email,
    quartier,
    ageRange,
    amiMystere,
    amiColor,
    amiDrink,
    amiMusic,
    amiHobbies,
    amiGiftIdea,
    babyfoot,
    playstation,
    consent,
  } = req.body;

  if (!consent) {
    return res.status(400).json({ error: 'Consent requis' });
  }

  const qrCode = generateQRCode();

  db.run(
    `INSERT INTO inscriptions 
     (qr_code, first_name, last_name, phone, email, quartier, age_range, ami_mystere, 
      ami_color, ami_drink, ami_music, ami_hobbies, ami_gift_idea, babyfoot, playstation, consent)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      qrCode,
      firstName,
      lastName,
      phone,
      email,
      quartier,
      ageRange,
      amiMystere,
      amiColor,
      amiDrink,
      amiMusic,
      amiHobbies,
      amiGiftIdea,
      babyfoot ? 1 : 0,
      playstation ? 1 : 0,
      consent ? 1 : 0,
    ],
    function (err) {
      if (err) {
        console.error(err);
        return res.status(500).json({ error: 'Erreur lors de l\'inscription' });
      }

      // Génération QR code en image base64
      QRCode.toDataURL(qrCode, { width: 300, margin: 2 }, (err, qrImage) => {
        if (err) {
          console.error(err);
          return res.status(500).json({ error: 'Erreur génération QR code' });
        }

        // Envoi email avec QR code
        const mailOptions = {
          from: emailConfig.auth.user,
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
                  <p style="margin: 10px 0 0; font-size: 14px; color: #2E070D; text-align: center;">Code: ${qrCode}</p>
                </div>
                <p style="margin: 0; font-size: 14px; color: #2E070D;">
                  Présentez ce QR code à l'entrée le jour J pour accéder à la soirée.
                </p>
                <p style="margin: 20px 0 0; font-size: 12px; color: #4A0E17;">
                  Jeudi 24 décembre 2026 · 22h00 GMT · Adakpamé Camara Laye, Lomé
                </p>
              </div>
            </div>
          `,
        };

        transporter.sendMail(mailOptions, (emailErr, info) => {
          if (emailErr) {
            console.error('Erreur email:', emailErr);
            // On retourne quand même succès pour l'inscription
          }
          res.json({ success: true, qrCode });
        });
      });
    }
  );
});

// GET /api/inscriptions - Liste toutes les inscriptions (admin)
app.get('/api/inscriptions', (req, res) => {
  db.all('SELECT * FROM inscriptions ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur récupération inscriptions' });
    }
    res.json(rows);
  });
});

// POST /api/scan - Scanner un QR code et confirmer l'entrée
app.post('/api/scan', (req, res) => {
  const { qrCode } = req.body;

  if (!qrCode) {
    return res.status(400).json({ error: 'QR code requis' });
  }

  db.get('SELECT * FROM inscriptions WHERE qr_code = ?', [qrCode], (err, row) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Erreur scan' });
    }

    if (!row) {
      return res.status(404).json({ error: 'QR code introuvable' });
    }

    if (row.scanned) {
      return res.json({ success: true, alreadyScanned: true, participant: row });
    }

    // Marquer comme scanné
    db.run(
      'UPDATE inscriptions SET scanned = 1, scanned_at = CURRENT_TIMESTAMP WHERE qr_code = ?',
      [qrCode],
      (updateErr) => {
        if (updateErr) {
          console.error(updateErr);
          return res.status(500).json({ error: 'Erreur mise à jour scan' });
        }
        res.json({ success: true, alreadyScanned: false, participant: { ...row, scanned: 1 } });
      }
    );
  });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Serveur backend démarré sur http://localhost:${PORT}`);
});
