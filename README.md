# Semeurs d'Espérance — site web

Site vitrine multi-pages + espace administrateur privé.
Stack : TanStack Start · React 19 · TypeScript · Tailwind CSS v4 · Supabase.

## Démarrer en local

```bash
npm install
cp .env.example .env   # facultatif tant que Supabase n'est pas branché
npm run dev            # http://localhost:3000
```

Sans variables Supabase, le site fonctionne avec les contenus par défaut
(fichiers de traduction + actualités de départ).

## Où modifier quoi

| Besoin | Fichier |
| --- | --- |
| Couleurs, typographies, arrondis (tokens) | `src/styles/app.css` |
| Textes (français) | `src/i18n/fr/*.json` |
| Ajouter l'anglais | copier `src/i18n/fr` en `src/i18n/en`, l'enregistrer dans `src/i18n/index.ts` |
| SEO (title, description, Open Graph) | `head` de chaque fichier dans `src/routes/` via `src/lib/seo.ts` |
| Illustrations | `src/components/illustrations/index.tsx` |

Toute information manquante est affichée « [À compléter] » (composant `Placeholder`).
