# Mettre le site en ligne — guide pas à pas

Durée : environ 1 heure, sans compétence technique particulière.
Coût : 0 € avec les offres gratuites de GitHub, Supabase, Vercel et Resend.

Vous allez créer 4 comptes :

| Service | Rôle |
| --- | --- |
| **GitHub** | conserve le code du site |
| **Supabase** | base de données, connexion admin, photos, reçus |
| **Vercel** | héberge le site et le met à jour automatiquement à chaque envoi sur GitHub |
| **Resend** | envoie les reçus par e-mail (facultatif au début) |

---

## Étape 1 — Mettre le code sur GitHub

C'est fait : le code est dans le dépôt `amekouwodenadapenou/semeurs-esperance`, branche `main`.
Chaque modification envoyée sur cette branche est mise en ligne automatiquement par Vercel (étape 3).

## Étape 2 — Créer la base Supabase

1. Créez un compte sur https://supabase.com puis **New project**.
   - Nom : `semeurs-esperance`
   - Région : **West EU (Paris ou Frankfurt)**, la plus proche du Togo.
   - Notez le mot de passe de la base dans un endroit sûr.
2. Menu **SQL Editor** → **New query** : copiez tout le contenu de `supabase/installation-complete.sql`, puis cliquez **Run**. Ce fichier unique crée les tables, la sécurité, les espaces de stockage (photos, reçus), la galerie et les données de départ (actions, équipe, premières actualités).
   (Il regroupe `0001_schema.sql`, `0002_seed.sql` et `0003_gallery.sql` : inutile de les lancer en plus.)
3. Menu **Project Settings → API** (ou **API Keys**). Notez :
   - l'**URL du projet** (`https://xxxx.supabase.co`) ;
   - la clé **anon / publishable** (publique) ;
   - la clé **service_role / secret** (**à ne jamais publier ni envoyer par message**).
4. Menu **Authentication → Sign In / Providers** :
   - désactivez **Allow new users to sign up** (personne ne peut créer de compte lui-même) ;
   - laissez **Email** activé.

### Créer le premier administrateur

1. **Authentication → Users → Add user → Create new user** : saisissez l'e-mail et un mot de passe solide (12 caractères ou plus), cochez **Auto Confirm User**.
2. **SQL Editor**, exécutez (en remplaçant l'adresse) :

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'adresse-de-l-admin@exemple.org';
   ```

Répétez ces deux étapes pour chaque administrateur. Pour retirer un accès :
`delete from public.admins where user_id = (select id from auth.users where email = '…');`

## Étape 3 — Déployer sur Vercel

1. Créez un compte sur https://vercel.com avec votre compte GitHub (**Continue with GitHub**).
2. **Add New… → Project** → importez le dépôt `semeurs-esperance`.
   Vercel reconnaît le projet (TanStack Start) : ne changez pas les réglages de build.
3. Avant de cliquer **Deploy**, ouvrez **Environment Variables** et ajoutez :

   | Nom | Valeur |
   | --- | --- |
   | `VITE_SUPABASE_URL` | l'URL du projet Supabase |
   | `VITE_SUPABASE_ANON_KEY` | la clé anon / publishable |
   | `SUPABASE_SERVICE_ROLE_KEY` | la clé service_role / secret (type **Sensitive**) |
   | `VITE_SITE_URL` | l'adresse du site, ex. `https://semeurs-esperance.vercel.app` |
   | `RESEND_API_KEY` | voir étape 5 (facultatif au début) |
   | `RECEIPT_FROM_EMAIL` | voir étape 5 |

4. Cliquez **Deploy**. Au bout de 1 à 2 minutes, le site est en ligne à une adresse du type `https://semeurs-esperance.vercel.app`.

> Sans les variables Supabase, le site s'affiche quand même (textes par défaut), mais l'administration et les formulaires restent inactifs.
> Après toute modification d'une variable commençant par `VITE_`, relancez un déploiement (**Deployments → … → Redeploy**) : ces valeurs sont intégrées au site au moment du build.

### Variante — Héberger chez Hostinger (au lieu de Vercel)

Le site tourne aussi comme application **Node.js** sur un hébergement Hostinger (offres Web ou Cloud).

1. hPanel → **Sites web** → **Ajouter un site web** → **Application Node.js**.
2. Choisissez **Importer depuis Git**, reliez votre compte GitHub, puis le dépôt `semeurs-esperance`, branche `main`.
3. Réglages de build (normalement détectés tout seuls) :

   | Réglage | Valeur |
   | --- | --- |
   | Framework | Nitro (ou « Autre ») |
   | Version de Node.js | 22 |
   | Commande de build | `npm run build` |
   | Dossier de sortie | `.output` |
   | Fichier d'entrée | `server/index.mjs` |

4. Dans **Variables d'environnement**, ajoutez les mêmes variables que pour Vercel (tableau ci-dessus).
5. Lancez le déploiement. Chaque `git push` sur `main` redéploie le site automatiquement.

> **État actuel :** le site est en ligne sur **https://semeursdesperance.de** (hébergement Hostinger), relié au dépôt GitHub `semeurs-esperance`, branche `main`. Chaque modification enregistrée sur cette branche est mise en ligne automatiquement en moins d'une minute.

> Comme sur Vercel, une variable commençant par `VITE_` n'est prise en compte qu'après un nouveau build.

## Étape 4 — Relier Supabase à l'adresse du site

Dans Supabase, **Authentication → URL Configuration** :

- **Site URL** : `https://semeursdesperance.de` ;
- **Redirect URLs** : ajoutez `https://semeursdesperance.de/admin/mot-de-passe`.

C'est ce qui fait fonctionner le lien « Mot de passe oublié ».

Connectez-vous ensuite sur `https://…/admin`.

## Étape 5 — Envoi des reçus par e-mail (boîte mail Hostinger)

Les reçus PDF sont **toujours** générés et téléchargeables dans l'administration. L'envoi par e-mail est un plus.

Les reçus partent de la boîte mail Hostinger de l'association, depuis l'adresse **contact@semeursdesperance.de** (alias de la boîte), avec cette même adresse pour les réponses.

Dans hPanel → **Sites web → semeursdesperance.de → Gérer → Variables d'environnement**, ajoutez (sans toucher aux autres) :

| Nom | Valeur |
| --- | --- |
| `SMTP_USER` | l'adresse de la boîte mail Hostinger (celle qui sert à se connecter au webmail) |
| `SMTP_PASSWORD` | le mot de passe de cette boîte mail |

Enregistrez puis **redéployez**. Facultatif : `SMTP_HOST` (défaut `smtp.hostinger.com`), `SMTP_PORT` (défaut `465`), `SMTP_FROM` (pour forcer une autre adresse d'expédition).

Si vous changez le mot de passe de la boîte mail, mettez aussi à jour `SMTP_PASSWORD`.

Les mêmes réglages servent aux **alertes des formulaires** : chaque message du formulaire de contact, chaque candidature bénévole ou adhésion et chaque inscription à la lettre d'information est aussi envoyé par e-mail à l'adresse de contact du site (contact@semeursdesperance.de). Répondre à cet e-mail écrit directement à l'expéditeur. Facultatif : `NOTIFY_EMAIL` pour recevoir ces alertes à une autre adresse.

**Variante — Resend** (utilisée seulement si `SMTP_USER`/`SMTP_PASSWORD` sont absents) : créez une clé sur https://resend.com, vérifiez-y votre domaine, puis renseignez `RESEND_API_KEY` et `RECEIPT_FROM_EMAIL` (ex. `Semeurs d'Espérance <contact@semeursdesperance.de>`).

## Étape 6 — Nom de domaine (quand vous l'aurez)

1. Achetez le domaine (ex. chez OVH, Gandi, Namecheap ou directement dans Vercel).
2. Vercel : **Settings → Domains → Add**, suivez les instructions DNS. Le certificat HTTPS est automatique.
3. Mettez à jour `VITE_SITE_URL` (puis redéployez) et les URL de l'étape 4.

## Étape 7 — Premiers réglages dans l'administration

1. **Coordonnées & dons** : téléphone, WhatsApp, e-mail, réseaux sociaux, numéro du récépissé, numéros TMoney / Flooz, coordonnées bancaires, montants de la cotisation et du droit d'entrée, campagne en cours.
2. **Équipe** : ajoutez les photos (elles sont réduites automatiquement).
3. **Actions** : remplacez les illustrations par de vraies photos quand vous en aurez.
4. **Textes des pages** : cochez « Uniquement les [À compléter] » pour voir tout ce qui reste à remplir (chiffres clés, témoignages, zones d'intervention…).

Les modifications apparaissent sur le site en moins d'une minute.

---

## Sauvegardes et sécurité

- Les sauvegardes automatiques dépendent de l'offre Supabase choisie : vérifiez-les dans **Database → Backups**. En complément, exportez régulièrement vos données.
- Exportez chaque année le CSV des dons (**Dons & cotisations → Exporter en CSV**) pour le rapport annuel et l'Assemblée générale.
- La clé `service_role` donne un accès total à la base : ne la mettez jamais dans le code, un e-mail ou une messagerie.
- Un projet Supabase gratuit peut être mis en pause après une période sans activité ; il suffit alors de le réactiver depuis le tableau de bord Supabase.

## Tester en local (facultatif)

```bash
npm install
cp .env.example .env      # puis remplir les valeurs
npm run dev               # http://localhost:3000
npm run receipt:preview   # génère apercus/apercu-recu.pdf avec un paiement fictif
```
