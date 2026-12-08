import { createFileRoute } from '@tanstack/react-router'
import { seo } from '~/lib/seo'
import { ComingSoon } from '~/components/layout/ComingSoon'

export const Route = createFileRoute('/a-propos')({
  head: () => seo({
    title: "À propos — Semeurs d'Espérance",
    description: "L'histoire de Semeurs d'Espérance, association togolaise fondée à Lomé en 2025, la vision de ses fondateurs et son équipe.",
    path: '/a-propos',
  }),
  component: () => <ComingSoon title="À propos" />,
})
