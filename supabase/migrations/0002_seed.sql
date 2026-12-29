-- =============================================================================
-- Données de départ : uniquement les informations fournies par l'association.
-- Tout reste modifiable depuis l'espace administrateur.
-- =============================================================================

insert into public.actions (slug, category, tag, title, summary, description, sort_order) values
('education', 'education', '(ODD 4) Objectif ONU : éducation de qualité', 'Éducation',
 'Construire des salles de classe, fournir le matériel scolaire, aider aux frais de scolarité et accompagner les élèves par le soutien scolaire.',
 'Dans les zones reculées, trop d''enfants apprennent dans des abris de fortune, sans fournitures, ou quittent l''école faute de pouvoir payer leur scolarité. Nous construisons des salles de classe, distribuons des fournitures scolaires, aidons les familles à régler les frais de scolarité et organisons du soutien scolaire pour que chaque élève puisse aller au bout de son parcours.',
 1),
('eau-potable', 'water', '(ODD 6) Objectif ONU : eau potable', 'Eau potable',
 'Réaliser des forages dans les zones qui en manquent, pour que chaque famille ait accès à une eau saine, près de chez elle.',
 'L''accès à l''eau potable conditionne la santé, l''hygiène et la scolarité des enfants, souvent chargés de la corvée d''eau. Nous construisons des forages dans les communautés qui en sont privées, pour offrir une eau saine, accessible et durable.',
 2),
('sensibilisation', 'advocacy', 'Plaidoyer', 'Sensibilisation',
 'Défendre l''éducation et les droits des enfants démunis, en partenariat avec les écoles et les communautés.',
 'Avec les écoles, nous menons des actions de sensibilisation et de plaidoyer pour l''éducation et les droits des enfants démunis : informer les familles, mobiliser les communautés et faire entendre la voix de ceux qu''on oublie.',
 3)
on conflict (slug) do nothing;

insert into public.news (slug, kind, title, excerpt, body, published_at, illustration) values
('naissance-semeurs-esperance', 'article', 'Naissance de Semeurs d''Espérance',
 'Le 3 novembre 2025, à Lomé, l''Assemblée générale constitutive a donné vie à notre association, autour d''une devise : Foi – Action – Vivre ensemble.',
 'Le 3 novembre 2025, à Lomé, l''Assemblée générale constitutive a donné naissance à Semeurs d''Espérance, sur la base de statuts datés du 1er novembre 2025. Ses fondateurs ont voulu une communauté d''action inspirée par la foi, ouverte à tous, pour rendre l''éducation et l''eau potable accessibles aux jeunes et aux communautés défavorisées.',
 '2025-11-03', 'education'),
('declaration-association', 'article', 'Déclaration officielle de l''association',
 'Le 5 novembre 2025, la déclaration de Semeurs d''Espérance a été déposée auprès du Ministère de l''Administration territoriale.',
 'Le 5 novembre 2025, la déclaration de Semeurs d''Espérance a été déposée auprès du Ministère de l''Administration territoriale. L''association, à but non lucratif et de droit togolais, a son siège à Lomé, quartier Agbalépédogan (Commune Golfe 4).',
 '2025-11-05', 'hope')
on conflict (slug) do nothing;

insert into public.team_members (name, role, sort_order) values
('TCHALA Hèzou Pyabalo Gerard', 'Président', 1),
('EGAH Amèvi Benjamin', 'Vice-président(e)', 2),
('GBENADE Edoh Koffi Severin', 'Secrétaire', 3),
('MANDJE Déafon Raphael', 'Organisateur et Trésorier', 4),
('Germaine Adjanou Esse', 'Trésorière et organisatrice adjointe', 5);
