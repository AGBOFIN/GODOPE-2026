# GODOPÉ 2026

Landing page de la soirée dansante du Réveillon — jeudi 24 décembre 2026, 22h00 GMT, Adakpamé Camara Laye (Lomé). Entrée gratuite sur inscription.

## Stack

React 19 + Vite 6 + Tailwind CSS v4 + Phosphor Icons. Backend Express + SQLite.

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
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=votre-email@gmail.com
SMTP_PASS=votre-mot-de-passe-app
ADMIN_PASSWORD_HASH=hash_bcrypt_généré
JWT_SECRET=clé_ JWT_ à_générer_avec_openssl_rand_base64_32
ADMIN_EMAILS=admin@example.com,orga@example.com
MAX_CAPACITY=300
CORS_ORIGIN=http://localhost:5173
```

Pour générer le hash bcrypt :
```bash
node -e "console.log(require('bcryptjs').hashSync('votre-mot-de-passe', 10))"
```

Pour générer le JWT secret :
```bash
openssl rand -base64 32
```

## Backend API

- `POST /api/inscriptions` : inscription publique (rate limité 100/15min)
- `POST /api/admin/login` : connexion admin (JWT cookie httpOnly)
- `GET /api/admin/inscriptions` : liste inscriptions (protégé)
- `POST /api/admin/scan` : scan QR code (protégé, SQL atomique)
- `GET /api/admin/stats` : stats (total, entrés, restants, Ami mystère)
- `POST /api/admin/resend-email` : renvoyer ticket (protégé)
- `GET /api/admin/export` : export CSV (protégé)

## Admin

Accès : `/admin` → mot de passe. Tableau de bord, scan caméra (html5-qrcode), saisie manuelle code court, export CSV.

## Sauvegarde base

```bash
cp server/inscriptions.db server/inscriptions-backup-$(date +%Y%m%d).db
```

## Déploiement (HTTPS obligatoire pour caméra)

1. **Frontend** : Vercel, Netlify, ou autre service static
2. **Backend** : Render, Railway, ou VPS avec Node
3. **Base persistante** : PostgreSQL (pas SQLite en prod)
4. **Variables d'env** : copier `.env` vers le service de déploiement
