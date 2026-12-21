import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import netlify from '@netlify/vite-plugin-tanstack-start'
import { nitro } from 'nitro/vite'

// Hébergement : Vercel (préréglage choisi automatiquement par Nitro sur Vercel).
// Netlify reste possible : son extension est utilisée hors de Vercel.
const onVercel = Boolean(process.env.VERCEL)

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [tailwindcss(), tanstackStart(), viteReact(), onVercel ? nitro() : netlify()],
})
