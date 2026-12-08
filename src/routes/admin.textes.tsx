import { createFileRoute } from '@tanstack/react-router'
import { editableNamespaces, useT } from '~/i18n'
import { PageTitle } from '~/admin/ui'
import { ContentEditor } from '~/admin/ContentEditor'

export const Route = createFileRoute('/admin/textes')({ component: TextsPage })

function TextsPage() {
  const a = useT().admin
  const labels = a.settings.labels as Record<string, string>
  return (
    <>
      <PageTitle title={a.texts.title} lead={a.texts.lead} />
      <ContentEditor namespaces={editableNamespaces.filter((n) => n !== 'settings')} labels={labels} />
    </>
  )
}
