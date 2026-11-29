// @ts-check
import { defineConfig } from 'astro/config';

// Endereço do SITE DA CLÍNICA (não deste app): vira o link "site" e entra no PDF.
// Para trocar, defina SITE_URL na Vercel.
const site = process.env.SITE_URL ?? 'https://belezabrasileirafsa.vercel.app';

export default defineConfig({
  site,
  trailingSlash: 'always',
});
