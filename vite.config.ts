import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import netlify from '@netlify/vite-plugin-tanstack-start'
import { nitro } from 'nitro/vite'

// Hébergement :
// - Hostinger (et tout serveur Node.js) : Nitro produit .output/server/index.mjs (npm start) ;
// - Vercel : Nitro choisit automatiquement le préréglage Vercel ;
// - Netlify : son extension est utilisée quand la variable NETLIFY est présente.
const onNetlify = Boolean(process.env.NETLIFY)

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [tailwindcss(), tanstackStart(), viteReact(), onNetlify ? netlify() : nitro()],
})
