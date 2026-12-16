# Atoll Form Park Vitrolles — Coaching

Site vitrine + espace coach (admin) + appli membre pour la salle **Atoll Form Park** (11 rue de Madrid, 13127 Vitrolles).

- **Coach** (`/coach`) : fiches membres, **programme personnel par membre** (séries, répétitions, repos, charge, tempo, note), **plan alimentaire personnel par membre** (macros, repas, aliments), modèles réutilisables, bibliothèque d'exercices avec **photos / GIF / vidéos des machines** (filmées au téléphone, lues en boucle comme un GIF), historique des séances et du poids.
- **Membre** (`/espace`) : prochaine séance, séance guidée (chrono, démo en boucle, saisie des charges, minuteur de repos, reprise après fermeture), alimentation du jour (repas cochés, eau), progrès (poids, records, historique). Installable sur l'écran d'accueil du téléphone (PWA).
- **Site** (`/`) : présentation du coaching, tarifs, contact, bouton **Boutique** vers le site de la salle (`NEXT_PUBLIC_BOUTIQUE_URL`).
- **Abonnements** : le coach fixe la date de fin d'abonnement de chaque membre (+1/3/6/12 mois, ou sans date de fin). Abonnement expiré : séance et alimentation en pause côté membre (pages et écritures bloquées côté serveur), progrès toujours visibles. Le coach peut aussi **désactiver un compte** : connexion refusée et session coupée immédiatement, données conservées, réactivation en un clic.
- **Sécurité** : 8 échecs de connexion en 15 min bloquent l'adresse e-mail 15 min.

## Stack

Next.js 15 (App Router, server actions) · Neon Postgres (driver HTTP) · Vercel Blob (médias) · sessions JWT HS256 en cookie httpOnly · mots de passe scrypt. Même base technique que `hdc-performance`.

```
db/migrations/        Schéma SQL (appliqué par npm run db:migrate)
scripts/              migrate.mjs, seed.mjs (compte coach, exercices, modèles, membres de démo)
src/app/page.tsx      Site vitrine
src/app/connexion/    Connexion (coach et membres)
src/app/coach/        Espace coach + actions.ts (toutes les écritures coach)
src/app/espace/       Appli membre + actions.ts (séance terminée, repas, eau, poids)
src/app/api/upload/   Jeton d'envoi Vercel Blob (coach uniquement)
src/lib/              db, auth, lectures (data.ts), types
```

Programmes et plans : `member_id IS NULL` = modèle ; sinon copie propre au membre. Remplacer le programme d'un membre archive l'ancien s'il a des séances (l'historique est gardé).

## Démarrer en local

```bash
npm install
cp .env.example .env.local      # renseigner DATABASE_URL, JWT_SECRET, COACH_*
npm run db:migrate
npm run db:seed                 # SEED_DEMO=1 ajoute 3 membres de démo (mot de passe demo1234)
npm run dev                     # http://localhost:3000
```

## Déployer sur Vercel

1. Importer le dépôt dans Vercel (framework Next.js, région `fra1` conseillée).
2. **Storage → Neon** (ou coller la `DATABASE_URL` d'un projet Neon existant) et **Storage → Blob** (crée `BLOB_READ_WRITE_TOKEN`).
3. Ajouter `JWT_SECRET` (`openssl rand -base64 48`).
4. En local, avec la `DATABASE_URL` de production : `npm run db:migrate` puis `npm run db:seed` (avec `COACH_EMAIL` / `COACH_PASSWORD` du gérant, et `SEED_DEMO=1` seulement pour une démo).
5. Se connecter sur `/connexion` avec le compte coach.

## À faire ensuite

- Mot de passe oublié par e-mail (aujourd'hui : le coach le réinitialise depuis la fiche du membre).
- Messagerie coach ↔ membre, notifications push.
- Remplacer `public/logo.png` par le logo en haute définition fourni par la salle.
