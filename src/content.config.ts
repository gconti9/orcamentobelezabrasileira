import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Lista oficial de procedimentos da clínica (a mesma do site). O app usa título, área, ordem e frase curta.
const procedimentos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/procedimentos' }),
  schema: z.object({
    title: z.string(),
    area: z.enum(['facial', 'corporal']),
    order: z.number(),
    short: z.string(),
  }).passthrough(),
});

export const collections = { procedimentos };
