import { createFileRoute } from '@tanstack/react-router'
import { seo } from '~/lib/seo'
import { ComingSoon } from '~/components/layout/ComingSoon'

export const Route = createFileRoute('/mentions-legales')({
  head: () => seo({
    title: "Mentions légales — Semeurs d'Espérance",
    description: "Mentions légales du site de l'association Semeurs d'Espérance.",
    path: '/mentions-legales',
  }),
  component: () => <ComingSoon title="Mentions légales" />,
})
