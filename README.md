# GODOPÉ 2026

Landing page de la soirée dansante du Réveillon — jeudi 24 décembre 2026, 22h00 GMT, Adakpamé Camara Laye (Lomé). Entrée gratuite sur inscription.

## Stack

React 19 + Vite 6 + Tailwind CSS v4 + Phosphor Icons. Aucun backend : le formulaire est front-only.

## Commandes

```bash
npm install
npm run dev      # serveur de dev
npm run build    # build de production dans dist/
npm run preview  # prévisualise le build
```

## Structure

- `src/data/content.js` — **tous les textes** (édition centralisée)
- `src/components/` — Header, Hero, Countdown, Programme, Stands, AmiMystere, Inscription, FAQ, Footer
- `src/lib/registration.js` — `submitRegistration()` : point unique à brancher sur une API

## À personnaliser avant mise en ligne

- `CONTACT.whatsappUrl` dans `src/data/content.js` (actuellement un numéro fictif `22890000000`)
- Image Open Graph (`og:image`) dans `index.html`
