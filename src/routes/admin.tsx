import { createFileRoute } from '@tanstack/react-router'
import { seo } from '~/lib/seo'
import { ComingSoon } from '~/components/layout/ComingSoon'

export const Route = createFileRoute('/admin')({
  head: () => {
    const s = seo({ title: "Espace administrateur — Semeurs d'Espérance", description: 'Espace privé de gestion du site.', path: '/admin' })
    return { ...s, meta: [...s.meta, { name: 'robots', content: 'noindex, nofollow' }] }
  },
  // Page privée : exclue des moteurs de recherche
  component: () => <ComingSoon title="Espace administrateur" />,
})
