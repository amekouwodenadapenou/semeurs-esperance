import { createFileRoute } from '@tanstack/react-router'
import { seo } from '~/lib/seo'
import { ComingSoon } from '~/components/layout/ComingSoon'

export const Route = createFileRoute('/confidentialite')({
  head: () => seo({
    title: "Politique de confidentialité — Semeurs d'Espérance",
    description: "Politique de confidentialité et protection des données personnelles de Semeurs d'Espérance.",
    path: '/confidentialite',
  }),
  component: () => <ComingSoon title="Politique de confidentialité" />,
})
