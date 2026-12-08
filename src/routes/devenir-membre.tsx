import { createFileRoute } from '@tanstack/react-router'
import { seo } from '~/lib/seo'
import { ComingSoon } from '~/components/layout/ComingSoon'

export const Route = createFileRoute('/devenir-membre')({
  head: () => seo({
    title: "Devenir bénévole ou membre — Semeurs d'Espérance",
    description: "Rejoignez Semeurs d'Espérance comme bénévole ou membre : actifs, bienfaiteurs, d'honneur.",
    path: '/devenir-membre',
  }),
  component: () => <ComingSoon title="Devenir bénévole ou membre" />,
})
