// Sert la version de production en local (test avant déploiement) :
//   npm run build && node scripts/serve-prod.mjs
// C'est le même serveur Node.js (Nitro) que celui qui tourne chez Hostinger.
process.env.PORT ??= '4173'
await import('../.output/server/index.mjs')
