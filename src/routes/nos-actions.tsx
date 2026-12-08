import { createFileRoute } from '@tanstack/react-router'
import { seo } from '~/lib/seo'
import { ComingSoon } from '~/components/layout/ComingSoon'

export const Route = createFileRoute('/nos-actions')({
  head: () => seo({
    title: "Nos actions — Semeurs d'Espérance",
    description: "Éducation, eau potable et sensibilisation : les actions de Semeurs d'Espérance au Togo, dans le cadre des ODD 4 et 6.",
    path: '/nos-actions',
  }),
  component: () => <ComingSoon title="Nos actions" />,
})
