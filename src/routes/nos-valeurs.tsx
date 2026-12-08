import { createFileRoute } from '@tanstack/react-router'
import { seo } from '~/lib/seo'
import { ComingSoon } from '~/components/layout/ComingSoon'

export const Route = createFileRoute('/nos-valeurs')({
  head: () => seo({
    title: "Nos valeurs — Semeurs d'Espérance",
    description: "Foi, espérance, charité : les valeurs qui guident Semeurs d'Espérance, et sa devise Foi – Action – Vivre ensemble.",
    path: '/nos-valeurs',
  }),
  component: () => <ComingSoon title="Nos valeurs" />,
})
