/**
 * Contenus de départ affichés tant que la base de données n'est pas branchée
 * (ou vide). Ils reprennent uniquement les informations fournies par
 * l'association, à l'identique de supabase/migrations/0002_seed.sql.
 */
import type { ActionItem, NewsItem, TeamMember } from '~/lib/types'

export const defaultActions: ActionItem[] = [
  {
    id: 'education', slug: 'education', category: 'education', tag: '(ODD 4) Objectif ONU : éducation de qualité', title: 'Éducation',
    summary: 'Construire des salles de classe, fournir le matériel scolaire, aider aux frais de scolarité et accompagner les élèves par le soutien scolaire.',
    description: "Dans les zones reculées, trop d'enfants apprennent dans des abris de fortune, sans fournitures, ou quittent l'école faute de pouvoir payer leur scolarité. Nous construisons des salles de classe, distribuons des fournitures scolaires, aidons les familles à régler les frais de scolarité et organisons du soutien scolaire pour que chaque élève puisse aller au bout de son parcours.",
    image_url: null,
  },
  {
    id: 'eau-potable', slug: 'eau-potable', category: 'water', tag: '(ODD 6) Objectif ONU : eau potable', title: 'Eau potable',
    summary: "Réaliser des forages dans les zones qui en manquent, pour que chaque famille ait accès à une eau saine, près de chez elle.",
    description: "L'accès à l'eau potable conditionne la santé, l'hygiène et la scolarité des enfants, souvent chargés de la corvée d'eau. Nous construisons des forages dans les communautés qui en sont privées, pour offrir une eau saine, accessible et durable.",
    image_url: null,
  },
  {
    id: 'sensibilisation', slug: 'sensibilisation', category: 'advocacy', tag: 'Plaidoyer', title: 'Sensibilisation',
    summary: "Défendre l'éducation et les droits des enfants démunis, en partenariat avec les écoles et les communautés.",
    description: "Avec les écoles, nous menons des actions de sensibilisation et de plaidoyer pour l'éducation et les droits des enfants démunis : informer les familles, mobiliser les communautés et faire entendre la voix de ceux qu'on oublie.",
    image_url: null,
  },
]

export const defaultTeam: TeamMember[] = [
  { id: 't1', name: 'TCHALA Hèzou Pyabalo Gerard', role: 'Président', photo_url: null },
  { id: 't2', name: 'EGAH Amèvi Benjamin', role: 'Vice-président(e)', photo_url: null },
  { id: 't3', name: 'GBENADE Edoh Koffi Severin', role: 'Secrétaire', photo_url: null },
  { id: 't4', name: 'MANDJE Déafon Raphael', role: 'Organisateur et Trésorier', photo_url: null },
  { id: 't5', name: 'Germaine Adjanou Esse', role: "Trésorière et organisatrice adjointe", photo_url: null },
]

export const defaultNews: NewsItem[] = [
  {
    id: 'declaration', slug: 'declaration-association', kind: 'article',
    title: "Déclaration officielle de l'association",
    excerpt: "Le 5 novembre 2025, la déclaration de Semeurs d'Espérance a été déposée auprès du Ministère de l'Administration territoriale.",
    body: "Le 5 novembre 2025, la déclaration de Semeurs d'Espérance a été déposée auprès du Ministère de l'Administration territoriale. L'association, à but non lucratif et de droit togolais, a son siège à Lomé, quartier Agbalépédogan (Commune Golfe 4).",
    published_at: '2025-11-05T00:00:00.000Z', event_date: null, location: null, illustration: 'hope', image_url: null,
  },
  {
    id: 'creation', slug: 'naissance-semeurs-esperance', kind: 'article',
    title: "Naissance de Semeurs d'Espérance",
    excerpt: "Le 3 novembre 2025, à Lomé, l'Assemblée générale constitutive a donné vie à notre association, autour d'une devise : Foi – Action – Vivre ensemble.",
    body: "Le 3 novembre 2025, à Lomé, l'Assemblée générale constitutive a donné naissance à Semeurs d'Espérance, sur la base de statuts datés du 1er novembre 2025. Ses fondateurs ont voulu une communauté d'action inspirée par la foi, ouverte à tous, pour rendre l'éducation et l'eau potable accessibles aux jeunes et aux communautés défavorisées.",
    published_at: '2025-11-03T00:00:00.000Z', event_date: null, location: null, illustration: 'education', image_url: null,
  },
]
