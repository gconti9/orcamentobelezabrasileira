// Fonte única de verdade para NAP, horário e navegação.
// NAP idêntico ao padrão definido em docs/09 (seção 5).

export const SITE = {
  name: 'Beleza Brasileira',
  tagline: 'Beleza que acolhe.',
  description:
    'Clínica de estética em Feira de Santana: depilação a laser para todos os tons de pele, estética facial e corporal. Agende sua avaliação.',
  /** Vem de astro.config (domínio real na Vercel). */
  url: String(import.meta.env.SITE ?? 'https://belezabrasileirafsa.com.br').replace(/\/$/, ''),
  phoneDisplay: '(75) 98246-5968',
  phoneE164: '+5575982465968',
  whatsapp: '5575982465968',
  instagram: 'https://www.instagram.com/belezabrasileirafsa/',
  instagramHandle: '@belezabrasileirafsa',
  address: {
    street: 'Av. Getúlio Vargas, 986',
    district: 'Centro',
    city: 'Feira de Santana',
    state: 'BA',
    zip: '44001-496',
    country: 'BR',
  },
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Beleza+Brasileira+Av.+Get%C3%BAlio+Vargas+986+Feira+de+Santana',
  directionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=Beleza+Brasileira+Av.+Get%C3%BAlio+Vargas+986+Centro+Feira+de+Santana+BA',
  /** Mapa incorporado (sem chave de API), com o pin da ficha do Google. */
  mapsEmbed:
    'https://www.google.com/maps?q=Beleza+Brasileira,+Av.+Get%C3%BAlio+Vargas,+986+-+Centro,+Feira+de+Santana+-+BA,+44001-496&z=16&output=embed',
  since: 2020,
  proof: {
    rating: 4.9,
    reviews: 92,
    clients: 5000,
    followers: 17600,
  },
} as const;

/** 0 = domingo … 6 = sábado. null = fechado. Horário de Brasília. */
export const HOURS: Record<number, [string, string] | null> = {
  0: null,
  1: ['08:00', '20:00'],
  2: ['08:00', '20:00'],
  3: ['08:00', '20:00'],
  4: ['08:00', '20:00'],
  5: ['08:00', '20:00'],
  6: ['08:00', '16:00'],
};

export const HOURS_LABEL = [
  { days: 'Segunda a sexta', time: '08h às 20h' },
  { days: 'Sábado', time: '08h às 16h' },
  { days: 'Domingo', time: 'Fechado' },
];

export const NAV = [
  { href: '/depilacao-a-laser/', label: 'Depilação a laser' },
  { href: '/estetica-facial/', label: 'Estética facial' },
  { href: '/estetica-corporal/', label: 'Estética corporal' },
  { href: '/nossa-historia/', label: 'Nossa história' },
  { href: '/a-clinica/', label: 'A clínica' },
  { href: '/blog/', label: 'Blog' },
  { href: '/contato/', label: 'Contato' },
];

export function waLink(message: string) {
  return `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(message)}`;
}

/** Trechos curtos de avaliações públicas do Google (nome + inicial).
 *  ⚠️ Pedir autorização antes de publicar (docs/11). */
export const REVIEWS = [
  { text: 'Fechei um pacote de depilação a laser, não dói nadinha. As meninas da recepção são uns amores.', name: 'Andréa R.' },
  { text: 'Atendimento humanizado e preço acessível. Recomendo!', name: 'Joice V.' },
  { text: 'Fiz limpeza de pele e SPA facial. Saí super relaxada e satisfeita.', name: 'Graziella M.' },
  { text: 'Faço barba completa e gosto bastante. Poucas sessões e já vejo resultado.', name: 'Arley Q.' },
  { text: 'Trabalho feito com carinho, dedicação e segurança.', name: 'Luciene A.' },
  { text: 'Espaço maravilhoso, ambiente agradável e um atendimento diferenciado.', name: 'Daniele A.' },
  { text: 'Sessões a laser indolor, resultados maravilhosos.', name: 'Wendel C.' },
  { text: 'Já na primeira sessão da depilação a laser senti a diferença.', name: 'Eveline H.' },
  { text: 'Faço todas as áreas e todos os resultados são fantásticos. O laser é quase indolor!', name: 'Victória P.' },
  { text: 'Ótimo local, atendimento maravilhoso e resultado excelente!', name: 'Lays V.' },
] as const;
