export type ActionCategory = 'education' | 'water' | 'advocacy'
export type Illustration = 'education' | 'water' | 'advocacy' | 'community' | 'hope'

export type ActionItem = {
  id: string
  slug: string
  category: ActionCategory
  tag: string | null
  title: string
  summary: string
  description: string
  image_url: string | null
}

export type NewsItem = {
  id: string
  slug: string
  kind: 'article' | 'event'
  title: string
  excerpt: string
  body: string
  published_at: string
  event_date: string | null
  location: string | null
  illustration: Illustration
  image_url: string | null
}

export type TeamMember = { id: string; name: string; role: string; photo_url: string | null }
export type Partner = { id: string; name: string; description: string | null; logo_url: string | null; website: string | null }

export type GalleryCategory = 'education' | 'water' | 'advocacy' | 'association'
export type GalleryPhoto = { id: string; image_url: string; caption: string | null; category: GalleryCategory; taken_on: string | null }

export type PaymentKind = 'don' | 'cotisation' | 'droit_entree' | 'autre'
export type PaymentMethod = 'especes' | 'tmoney' | 'flooz' | 'virement' | 'cheque' | 'autre'

export type Payment = {
  id: string
  receipt_number: string
  kind: PaymentKind
  payer_name: string
  payer_email: string | null
  amount: number
  currency: string
  method: PaymentMethod
  reason: string
  paid_at: string
  member_id: string | null
  receipt_path: string | null
  receipt_generated_at: string | null
  email_sent_at: string | null
  notes: string | null
  created_at: string
}

export type Project = {
  id: string; title: string; category: GalleryCategory; summary: string | null; description: string | null
  location: string | null; completed_on: string | null; beneficiaries: string | null; image_url: string | null
}
