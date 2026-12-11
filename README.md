# GODOPÉ 2026

Landing page de la soirée dansante du Réveillon — jeudi 24 décembre 2026, 22h00 GMT, Adakpamé Camara Laye (Lomé). Entrée gratuite sur inscription.

## Stack

React 19 + Vite 6 + Tailwind CSS v4 + Phosphor Icons. Backend Node.js natif (http module) + base JSON persistante.

## Commandes

```bash
npm install
npm run dev      # frontend : http://localhost:5173
npm run server  # backend : http://localhost:3001
npm run build    # build de production
npm run preview  # prévisualise le build
```

## Configuration

Copiez `.env.example` en `.env` et configurez les variables :

```bash
PORT=3001
NODE_ENV=development

# SMTP Configuration (Nodemailer) - À configurer en production
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=godopeofficiel@gmail.com
SMTP_PASS=votre-mot-de-passe-app

# Admin Authentication
ADMIN_PASSWORD_HASH=hash_sha256_généré
JWT_SECRET=clé_secrète_32_caractères_minimum

# Admin Emails (séparés par des virgules)
ADMIN_EMAILS=admin@example.com,orga@example.com

# Configuration inscription
MAX_CAPACITY=300

# CORS (domaine de production)
CORS_ORIGIN=http://localhost:5173
```

### Configuration Gmail pour l'envoi d'emails

Pour que les emails soient envoyés réellement par `godopeofficiel@gmail.com` :

1. Allez sur votre compte Google : https://myaccount.google.com/security
2. Activez la **vérification en 2 étapes** si ce n'est pas déjà fait
3. Créez un **mot de passe d'application** :
   - Allez dans "Sécurité" → "Connexion à Google" → "Mots de passe d'application"
   - Cliquez sur "Créer" → choisissez "Autre (nom personnalisé)" → nommez-le "GODOPÉ"
   - Google générera un mot de passe de 16 caractères (ex: `abcd efgh ijkl mnop`)
4. Copiez ce mot de passe et collez-le dans `SMTP_PASS` dans `.env` (retirez les espaces)

Pour générer le hash SHA-256 du mot de passe admin :
```bash
node -e "import('crypto').then(m => console.log(m.default.createHash('sha256').update('votre-mot-de-passe').digest('hex')))"
```

Pour générer un JWT secret :
```bash
node -e "import('crypto').then(m => console.log(m.default.randomBytes(32).toString('hex')))"
```

## Backend API

- `POST /api/inscriptions` : inscription publique
  - téléphone et email unique
  - capacité max configurable
  - QR UUID + code court 6 caractères
  - emails participant + admins (loggés en dev, envoyés en prod)
- `POST /api/admin/login` : connexion admin (cookie httpOnly)
- `POST /api/admin/logout` : déconnexion admin
- `GET /api/admin/inscriptions` : liste inscriptions (protégé)
- `POST /api/admin/scan` : scan QR code (protégé, atomique)
  - code court ou token UUID
  - première scan : vert (success)
  - deuxième scan : rouge (already_used avec timestamp)
- `GET /api/admin/stats` : stats (total, entrés, restants, Ami mystère)
- `POST /api/admin/resend-email` : renvoyer ticket (protégé)
- `GET /api/admin/export` : export CSV (protégé)

## Admin

Accès : `/admin` → mot de passe. Tableau de bord, scan caméra (html5-qrcode), saisie manuelle code court, export CSV.

## Sauvegarde base

```bash
cp server/inscriptions.json server/inscriptions-backup-$(date +%Y%m%d).json
```

Script de sauvegarde automatique :
```bash
npm run backup
```

## Tests effectués

✅ Inscription téléphone en double : refusée
✅ Inscription email en double : refusée
✅ /api/admin/inscriptions sans authentification : refusé
✅ Connexion admin : succès avec cookie httpOnly
✅ /api/admin/inscriptions avec authentification : autorisé
✅ Premier scan QR : vert (success)
✅ Deuxième scan QR : rouge (already_used avec timestamp)
✅ Scans simultanés : un seul accepté
✅ Emails participant + admins : loggés (envoyés en prod avec SMTP)

## Sécurité

✅ Cookies sécurisés : httpOnly, Secure (production), SameSite=Strict
✅ Protection CSRF : token aléatoire avec expiration 30 min
✅ Validation serveur : email, téléphone, sanitisation XSS
✅ Rate limiting : 100 req/15min (API), 10 req/15min (auth)
✅ Mode debug : désactivé en production
✅ Headers sécurité : X-Content-Type-Options, X-Frame-Options, X-XSS-Protection, Referrer-Policy
✅ Historique git : aucun secret détecté
✅ Paquets : 0 vulnérabilité (npm audit)

## Déploiement Production

### 1. Prérequis

- Compte Gmail avec mot de passe d'application configuré
- Compte Render ou Railway (pour le backend)
- Compte Vercel ou Netlify (pour le frontend)
- Base de données PostgreSQL (Render PostgreSQL recommandé)

### 2. Déploiement Frontend (Vercel)

1. Connectez votre compte GitHub à Vercel
2. Importez le dépôt `AGBOFIN/GODOPE-2026`
3. Configurez les variables d'environnement (si nécessaire)
4. Déployez

### 3. Déploiement Backend (Render)

1. Créez un nouveau Web Service sur Render
2. Connectez le dépôt GitHub
3. Build Command: `npm install`
4. Start Command: `node server/index.js`
5. Variables d'environnement :
   ```
   PORT=3001
   NODE_ENV=production
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=godopeofficiel@gmail.com
   SMTP_PASS=votre-mot-de-passe-app
   ADMIN_PASSWORD_HASH=hash_sha256_généré
   JWT_SECRET=clé_secrète_32_caractères
   ADMIN_EMAILS=admin@example.com,orga@example.com
   MAX_CAPACITY=300
   CORS_ORIGIN=https://votre-domaine.vercel.app
   DATABASE_URL=postgresql://...
   ```
6. Ajoutez une base de données PostgreSQL (render.yaml)
7. Déployez

### 4. Migration PostgreSQL

La base JSON actuelle est pour le développement. En production :

1. Le fichier `server/database-postgres.js` contient le schéma PostgreSQL
2. Remplacez les appels db dans `server/index.js` par des requêtes pool.query
3. Utilisez des transactions pour les opérations atomiques (scan)
4. Configurez `DATABASE_URL` dans Render

### 5. HTTPS

Render fournit automatiquement HTTPS. Vercel aussi.
La caméra QR scan nécessite HTTPS obligatoirement.

## Migration vers PostgreSQL (production)

En production, la base JSON doit être remplacée par PostgreSQL pour une meilleure persistance et concurrence. Le fichier `server/database-postgres.js` contient le schéma complet avec index pour les requêtes optimales.
