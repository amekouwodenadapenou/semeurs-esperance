/// <reference types="vite/client" />
import { HeadContent, Link, Outlet, Scripts, createRootRoute } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import appCss from '~/styles/app.css?url'
import { getDictionary } from '~/i18n'
import { seo } from '~/lib/seo'
import { Header } from '~/components/layout/Header'
import { Footer } from '~/components/layout/Footer'

const t = getDictionary()

export const Route = createRootRoute({
  head: () => {
    const base = seo({ title: t.common.org.name })
    return {
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#228B22' },
        ...base.meta,
      ],
      links: [
        { rel: 'stylesheet', href: appCss },
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
      ],
    }
  },
  shellComponent: RootDocument,
  component: () => <Outlet />,
  notFoundComponent: NotFound,
})

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <HeadContent />
      </head>
      <body>
        <Header />
        <main id="contenu">{children}</main>
        <Footer />
        <Scripts />
      </body>
    </html>
  )
}

function NotFound() {
  return (
    <section className="container-page section text-center">
      <h1 className="text-4xl">{t.common.notFound.title}</h1>
      <p className="mt-4 text-fg-muted">{t.common.notFound.text}</p>
      <Link to="/" className="mt-8 inline-block font-semibold text-primary underline">{t.common.notFound.back}</Link>
    </section>
  )
}
