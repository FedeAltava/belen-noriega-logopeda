export const SITE = {
  name: 'Belén Noriega Mayo — Logopeda en Castellón',
  shortName: 'Belén Noriega Logopeda',
  description:
    'Logopeda en Castellón de la Plana especializada en atención temprana, fisuras labio palatinas y terapia del habla. Más de 6 años de experiencia en CDIAT. Consulta presencial y online.',
  url: 'https://www.belennoriegalogopeda.es',
  locale: 'es_ES',
  twitter: '@belennoriegalogopeda',
  author: 'Belén Noriega Mayo',
} as const;

export const CONTACT = {
  phone: '+34 648 461 695',
  email: 'bchiquinquira40@gmail.com',
  address: 'Castellón de la Plana, Comunitat Valenciana',
  city: 'Castellón de la Plana',
  region: 'Comunitat Valenciana',
  country: 'ES',
  postalCode: '12001',
  mapsUrl: 'https://maps.google.com/?q=Castellon+de+la+Plana',
  linkedin: 'https://www.linkedin.com/in/belén-noriega-mayo-b72399159',
} as const;

// Holder data required by LSSI-CE art. 10. Replace every "[PENDIENTE: …]" value before launch.
export const LEGAL = {
  holder: SITE.author,
  nif: '[PENDIENTE: NIF]',
  address: '[PENDIENTE: domicilio profesional]',
  degree: 'Grado en Logopedia, Universidad de Valencia',
  college: '[PENDIENTE: colegio profesional]',
  collegeNumber: '[PENDIENTE: número de colegiada]',
  lastUpdated: '2026-11-26',
} as const;

export const SERVICES = [
  {
    id: 'atencion-temprana',
    title: 'Atención Temprana',
    shortDesc: 'Intervención especializada para bebés y niños de 0 a 6 años.',
    description:
      'Con más de 6 años de experiencia en el CDIAT Aspas Castellón Helix, acompaño a bebés y familias desde los primeros meses de vida. Detecto y trato dificultades en el desarrollo del lenguaje, la comunicación y la alimentación. Cuanto antes actuemos, mejores son los resultados.',
    icon: '🧸',
    color: 'var(--color-peach)',
  },
  {
    id: 'fisuras-labio-palatinas',
    title: 'Fisuras Labio Palatinas',
    shortDesc: 'Especialización en fisura labial, palatina y anomalías craneofaciales.',
    description:
      'Soy Vocal en la Asociación Española de Fisuras Faciales (SOCEFF) y cuento con formación específica en evaluación y tratamiento de fisuras y anomalías craneofaciales. Intervengo en alimentación neonatal, articulación, resonancia nasal e insuficiencia velo-faríngea.',
    icon: '🌱',
    color: 'var(--color-lavender)',
  },
  {
    id: 'terapia-habla',
    title: 'Terapia del Habla y Lenguaje',
    shortDesc: 'Tartamudez, dislalias, apraxia del habla y trastornos del lenguaje.',
    description:
      'Trabajo la corrección de errores de articulación, dislalias, tartamudez y apraxia del habla infantil (AHI). También intervengo en trastornos del lenguaje asociados al TEA, retrasos en el desarrollo y dificultades de comunicación en niños y adultos.',
    icon: '🗣️',
    color: 'var(--color-sage)',
  },
] as const;

export const NAV_LINKS = [
  { label: 'Inicio', href: '/' },
  { label: 'Servicios', href: '/servicios' },
  { label: 'Sobre mí', href: '/sobre-mi' },
  { label: 'Blog', href: '/blog' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contacto', href: '/contacto' },
] as const;
