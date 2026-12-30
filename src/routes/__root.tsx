/// <reference types="vite/client" />
import { HeadContent, Link, Outlet, Scripts, createRootRoute, useRouterState } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import appCss from '~/styles/app.css?url'
import { getDictionary, useT } from '~/i18n'
import { seo } from '~/lib/seo'
import { getSiteContent } from '~/lib/content'
import { Header } from '~/components/layout/Header'
import { Footer } from '~/components/layout/Footer'
import { WhatsAppFloat } from '~/components/ui/Placeholder'
import { brand } from '~/styles/tokens'
import { REVEAL_BOOT, useReveal } from '~/lib/reveal'

export const Route = createRootRoute({
  // Textes modifiés depuis l'administration, appliqués à tout le site.
  loader: async () => ({ content: await getSiteContent() }),
  staleTime: 60_000,
  head: () => {
    const t = getDictionary()
    return {
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: brand.forest },
        ...seo({ title: t.common.org.name }).meta,
      ],
      links: [
        { rel: 'stylesheet', href: appCss },
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
      scripts: [{ children: REVEAL_BOOT }],
    }
  },
  shellComponent: RootDocument,
  component: () => <Outlet />,
  notFoundComponent: NotFound,
})

function RootDocument({ children }: { children: ReactNode }) {
  const isAdmin = useRouterState({ select: (s) => s.location.pathname.startsWith('/admin') })
  useReveal()
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {isAdmin ? (
          children
        ) : (
          <>
            <Header />
            <main id="contenu">{children}</main>
            <Footer />
            <WhatsAppFloatSlot />
          </>
        )}
        <Scripts />
      </body>
    </html>
  )
}

/** Bouton WhatsApp flottant, alimenté par le numéro WhatsApp des coordonnées. */
function WhatsAppFloatSlot() {
  const t = useT()
  return <WhatsAppFloat value={t.settings.contact.whatsapp} label={t.common.whatsappFloat} />
}

function NotFound() {
  const t = useT()
  return (
    <section className="container-page section text-center">
      <h1 className="text-4xl">{t.common.notFound.title}</h1>
      <p className="mt-4 text-fg-muted">{t.common.notFound.text}</p>
      <Link to="/" className="mt-8 inline-block font-semibold text-primary underline">{t.common.notFound.back}</Link>
    </section>
  )
}
