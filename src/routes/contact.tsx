import { createFileRoute } from '@tanstack/react-router'
import { seo } from '~/lib/seo'
import { ComingSoon } from '~/components/layout/ComingSoon'

export const Route = createFileRoute('/contact')({
  head: () => seo({
    title: "Contact — Semeurs d'Espérance",
    description: "Contactez Semeurs d'Espérance, siège à Lomé, quartier Agbalépédogan (Golfe 4). Partenariats, questions, engagement.",
    path: '/contact',
  }),
  component: () => <ComingSoon title="Contact" />,
})
