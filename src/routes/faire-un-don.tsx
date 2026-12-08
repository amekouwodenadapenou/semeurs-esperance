import { createFileRoute } from '@tanstack/react-router'
import { seo } from '~/lib/seo'
import { ComingSoon } from '~/components/layout/ComingSoon'

export const Route = createFileRoute('/faire-un-don')({
  head: () => seo({
    title: "Faire un don — Semeurs d'Espérance",
    description: "Soutenez la construction de salles de classe et de forages au Togo. Moyens de paiement, usage des dons et transparence.",
    path: '/faire-un-don',
  }),
  component: () => <ComingSoon title="Faire un don" />,
})
