# Semeurs d'Espérance — site web

Site vitrine multi-pages + espace administrateur privé.
Stack : TanStack Start · React 19 · TypeScript · Tailwind CSS v4 · Supabase · Vercel (Netlify reste possible).

**Mise en ligne : voir [DEPLOIEMENT.md](./DEPLOIEMENT.md).**

## Démarrer en local

```bash
npm install
cp .env.example .env   # facultatif tant que Supabase n'est pas branché
npm run dev            # http://localhost:3000
```

Sans Supabase, le site public fonctionne avec les contenus par défaut ; les formulaires
et l'administration demandent une base configurée.

| Commande | Rôle |
| --- | --- |
| `npm run dev` | serveur de développement |
| `npm run build` | version de production (dossier `dist/`) |
| `npm run typecheck` | vérification TypeScript |
| `npm run receipt:preview` | génère un reçu PDF d'exemple dans `apercus/` |
| `node scripts/serve-prod.mjs` | sert la version de production en local |

## Organisation

```
src/
├── routes/               pages (une par fichier) ; admin.*.tsx = administration
├── i18n/fr/*.json        TOUS les textes (site, admin, reçus)
├── components/           en-tête, pied de page, illustrations, formulaires
├── admin/                gestionnaire générique, éditeur de textes, photos, session
├── lib/                  lecture des contenus, formulaires, SEO, dates, reçus
├── server/receipts.ts    génération des PDF + envoi e-mail (serveur uniquement)
├── data/defaults.ts      contenus de départ (si la base est vide ou absente)
└── styles/               tokens de design (app.css) et couleurs pour le PDF (tokens.ts)
supabase/migrations/      schéma de la base, règles de sécurité, données de départ
```

## Où modifier quoi

| Besoin | Où |
| --- | --- |
| Un texte, une coordonnée, un moyen de don | Administration → Textes des pages / Coordonnées & dons |
| Actions, actualités, équipe, partenaires, photos | Administration (rubrique correspondante) |
| Couleurs, typographies, arrondis | `src/styles/app.css` (et `src/styles/tokens.ts` pour le PDF) |
| Textes par défaut | `src/i18n/fr/*.json` |
| Ajouter l'anglais | copier `src/i18n/fr` en `src/i18n/en`, l'enregistrer dans `src/i18n/index.ts` |

## Sécurité

- Lecture publique limitée aux contenus publiés ; messages, adhérents et paiements réservés
  aux administrateurs (Row Level Security, voir `supabase/migrations/0001_schema.sql`).
- Les comptes admin sont créés à la main dans Supabase (inscription libre désactivée) et
  inscrits dans la table `admins`.
- Les reçus sont stockés dans un espace privé, téléchargés via des liens temporaires.
- Numéros de reçu attribués par la base (SE-AAAA-NNNN), séquentiels par année, non modifiables.
- Formulaires publics : validation côté serveur et champ piège anti-robots.

Toute information manquante est affichée « [À compléter] » et se remplit depuis l'administration.
