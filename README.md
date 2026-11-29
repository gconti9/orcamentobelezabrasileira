# Orçamento · Beleza Brasileira

App da recepção da clínica **Beleza Brasileira** (Feira de Santana-BA) para gerar propostas e orçamentos bonitos para mandar no WhatsApp, em **imagem** ou **PDF com links clicáveis**.

- Funciona **offline** depois da primeira visita (PWA: dá para instalar no celular e no computador).
- **Não guarda nenhum dado de cliente.** Tudo fica só na memória da tela; "Limpar tudo" apaga.
- Identidade visual da marca (Fraunces + Poppins, turquesa e marrom), textos curtos e acolhedores, pensados para leitura fácil (inclusive para quem tem TDAH).
- Fora do Google (`noindex` + `robots.txt`).

## Como usar (recepção)

1. Abra **https://orcamentobelezabrasileira.vercel.app** uma vez com internet e instale:
   - **Android (Chrome):** menu ⋮ → "Instalar app".
   - **iPhone (Safari):** Compartilhar → "Adicionar à Tela de Início".
   - **Computador (Chrome/Edge):** ícone de instalar na barra de endereço.
2. Nome da cliente → toque nos procedimentos → valor (digite como no app do banco: `39000` = R$ 390,00).
3. **Imagem para o WhatsApp** ou **PDF com links**.
4. **Limpar tudo** para a próxima.

## Regras automáticas

- "10x sem juros" só aparece na depilação a laser.
- Botox, preenchimento, skinbooster, bioestimulador e secagem de vasinhos levam o aviso "confirmamos tudo na sua avaliação".
- A partir de 3 procedimentos o app sugere o PDF (a imagem fica comprida demais no WhatsApp).

## Desenvolvimento

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # gera dist/
```

- Astro 7 (site estático), html-to-image, jsPDF, qrcode.
- Textos fixos (frases, recadinhos, passos, formas de pagamento): `src/data/propostas.ts`.
- Lista de procedimentos: `src/content/procedimentos/*.md` (a mesma do site da clínica).
- Dados da clínica (Instagram, WhatsApp): `src/data/site.ts`.
- Offline: `public/sw.js`. **Ao mudar o app, aumente `VERSION`** para os celulares pegarem a versão nova.

## Deploy (Vercel)

Importar o repositório, framework **Astro**, sem configuração extra. Variável opcional `SITE_URL` = endereço do site da clínica (vai como link no PDF; padrão `https://belezabrasileirafsa.vercel.app`; troque quando o domínio próprio for conectado).
