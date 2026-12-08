import { createFileRoute } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { PageTitle } from '~/admin/ui'
import { SettingsEditor } from '~/admin/ContentEditor'

export const Route = createFileRoute('/admin/coordonnees')({ component: SettingsPage })

function SettingsPage() {
  const a = useT().admin
  return (
    <>
      <PageTitle title={a.settings.title} lead={a.settings.lead} />
      <SettingsEditor />
    </>
  )
}
