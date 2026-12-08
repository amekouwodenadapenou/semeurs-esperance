import { createFileRoute } from '@tanstack/react-router'
import { seo } from '~/lib/seo'
import { ComingSoon } from '~/components/layout/ComingSoon'

export const Route = createFileRoute('/actualites')({
  head: () => seo({
    title: "Actualités — Semeurs d'Espérance",
    description: "Articles et événements de Semeurs d'Espérance, dont l'Assemblée générale annuelle du 3e dimanche de décembre.",
    path: '/actualites',
  }),
  component: () => <ComingSoon title="Actualités" />,
})
