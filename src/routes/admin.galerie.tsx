import { createFileRoute } from '@tanstack/react-router'
import { useT } from '~/i18n'
import { CrudManager } from '~/admin/CrudManager'
import { Badge, formatDate } from '~/admin/ui'

export const Route = createFileRoute('/admin/galerie')({ component: Page })

function Page() {
  const a = useT().admin
  const f = a.fields
  const cats = a.options.galleryCategory
  return (
    <CrudManager table="gallery_photos" title={a.pages.gallery.title} lead={a.pages.gallery.lead}
      orderBy={{ column: 'sort_order' }} searchKeys={['caption']}
      defaults={{ category: 'education', published: true, sort_order: 10 }}
      editTitle={(r) => r.caption || a.pages.gallery.title}
      columns={[
        { key: 'image_url', label: f.image, render: (r) => <img src={r.image_url} alt="" className="h-14 w-20 rounded-md object-cover" /> },
        { key: 'caption', label: f.caption, render: (r) => r.caption || '—' },
        { key: 'category', label: f.category, render: (r) => <Badge tone="green">{cats[r.category as keyof typeof cats] ?? r.category}</Badge> },
        { key: 'taken_on', label: f.takenOn, render: (r) => r.taken_on ? formatDate(r.taken_on) : '—' },
        { key: 'published', label: a.common.published, render: (r) => <Badge tone={r.published ? 'green' : 'neutral'}>{r.published ? a.common.yes : a.common.no}</Badge> },
      ]}
      fields={[
        { name: 'image_url', label: f.image, type: 'image', required: true },
        { name: 'caption', label: f.caption, type: 'text', nullable: true },
        { name: 'category', label: f.category, type: 'select', options: cats },
        { name: 'taken_on', label: f.takenOn, type: 'date', nullable: true },
        { name: 'sort_order', label: a.common.order, type: 'number' },
        { name: 'published', label: a.common.published, type: 'checkbox' },
      ]} />
  )
}
