// Dados do Gerador de Propostas da Recepção (docs/projetos/gerador-de-propostas.md).
// Nenhum dado de cliente fica aqui: só textos fixos da clínica.

/** Frase de 1 linha para o card da proposta (seção 8 da especificação). */
export const CARD_PHRASE: Record<string, string> = {
  laser: 'Pele lisinha, sem lâmina e quase sem dor.',
  botox: 'Suaviza as linhas de expressão, com resultado natural.',
  skinbooster: 'Hidratação profunda pra pele ficar com brilho e viço.',
  'bioestimulador-de-colageno': 'Ajuda a pele a ficar mais firme, aos pouquinhos.',
  preenchimento: 'Devolve volume e contorno com harmonia.',
  'limpeza-de-pele-profunda': 'Tchau, cravos! Pele limpinha e renovada.',
  microagulhamento: 'Renova a pele e suaviza marcas de acne.',
  'peeling-quimico': 'Ajuda a clarear manchas e uniformizar a pele.',
  'spa-facial': 'Um momento só seu, pra pele e pra mente.',
  'secagem-de-microvasos': 'Pernas mais bonitas, sem os vasinhos aparentes.',
  'gordura-localizada': 'Ajuda a reduzir medidas naquela área teimosa.',
  flacidez: 'Devolve firmeza à pele do corpo.',
  'gerenciamento-de-peso': 'Emagrecer com saúde e com acompanhamento de perto.',
  'ganho-de-massa-magra': 'Um empurrãozinho pro seu treino render mais.',
  'definicao-muscular': 'Realça o contorno que o seu treino merece.',
  'clareamento-de-pele': 'Uniformiza axilas, virilha e outras áreas.',
  'massagem-relaxante': 'Uma pausa de verdade pro corpo e pra cabeça.',
  'drenagem-linfatica': 'Menos inchaço e uma sensação boa de leveza.',
};

/** Procedimentos que levam o aviso "confirmamos na avaliação" (regra da seção 9). */
export const NEEDS_EVALUATION = ['botox', 'skinbooster', 'bioestimulador-de-colageno', 'preenchimento', 'secagem-de-microvasos'];

export const LASER_AREAS = [
  'Buço', 'Queixo', 'Rosto completo', 'Barba', 'Pescoço',
  'Axilas', 'Braços', 'Antebraços', 'Peito', 'Abdômen', 'Costas', 'Linha alba',
  'Virilha simples', 'Virilha completa', 'Perianal', 'Glúteos', 'Coxas', 'Meia perna', 'Perna inteira', 'Pés e mãos',
];

export type Grupo = 'laser' | 'facial' | 'corporal';

/** Recadinhos de abertura. {nome} vira o nome da cliente. */
export const RECADOS: { id: string; label: string; text: string; for?: Grupo }[] = [
  { id: 'geral', label: 'Geral', text: 'Separei aqui, com carinho, tudo o que a gente conversou.' },
  { id: 'primeira', label: 'Primeira vez', text: 'Que alegria ter você por aqui! Montei tudinho pra você ver com calma.' },
  { id: 'laser', label: 'Laser', text: 'Bora dar tchau pra lâmina? 😉 Olha só o que separei pra você.', for: 'laser' },
  { id: 'facial', label: 'Facial', text: 'Sua pele vai amar. Separei com carinho o que a gente conversou.', for: 'facial' },
  { id: 'corporal', label: 'Corporal', text: 'Cuidar do corpo é cuidar de você. Olha o que eu preparei.', for: 'corporal' },
  { id: 'retorno', label: 'Já é cliente', text: 'Que bom te ver de novo por aqui! Separei sua próxima etapa.' },
  { id: 'presente', label: 'Presente', text: 'Que presente lindo você está escolhendo. Olha as opções:' },
];

export const STEPS = [
  'Me responde aqui no WhatsApp',
  'A gente marca o melhor horário pra você',
  'Você chega e a gente cuida do resto',
];

export const PAYMENTS = [
  { id: '10x', label: 'Em até 10x sem juros', laserOnly: true },
  { id: 'avista', label: 'À vista' },
  { id: 'pix', label: 'No Pix' },
  { id: 'cartao', label: 'No cartão' },
  { id: 'nenhum', label: 'Não mostrar' },
];

export const DISCLAIMER = 'Valores sujeitos à avaliação. Indicações e resultados variam de pessoa para pessoa.';
