/* =========================================================
   Gerador de Propostas — lógica do app.
   Tudo fica SÓ na memória (nada de localStorage, banco ou servidor).
   Especificação: docs/projetos/gerador-de-propostas.md
   ========================================================= */
import { toBlob, getFontEmbedCSS } from 'html-to-image';
import QRCode from 'qrcode';

type Grupo = 'laser' | 'facial' | 'corporal' | 'outro';
interface CatalogItem { id: string; grupo: Grupo; title: string; phrase: string }
interface Config {
  catalog: CatalogItem[];
  needsEvaluation: string[];
  laserAreas: string[];
  recados: { id: string; label: string; text: string; for?: string }[];
  steps: string[];
  payments: { id: string; label: string; laserOnly?: boolean }[];
  disclaimer: string;
  instagram: string;
  instagramHandle: string;
  phone: string;
  whatsapp: string;
  site: string;
  logo: string;
  symbol: string;
}
interface Item {
  uid: number;
  id: string;
  grupo: Grupo;
  title: string;
  phrase: string;
  areas: string[];
  sessions: string;
  price: number | null;
  from: number | null;
  payment: string;
  note: string;
}

const cfg: Config = JSON.parse(document.getElementById('ap-config')!.textContent!);
const $ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => r.querySelector<T>(s)!;
const $$ = <T extends Element = HTMLElement>(s: string, r: ParentNode = document) => [...r.querySelectorAll<T>(s)];

const form = $<HTMLFormElement>('[data-form]');
const itemsBox = $('[data-items]');
const proposal = $('[data-proposal]');
const stage = $('[data-stage]');
const pv = $('[data-pv]');
const warn = $('[data-warn]');
const sizeLabel = $('[data-size]');
const recadoArea = $<HTMLTextAreaElement>('textarea[name=recado]');

// ---------- Estado (memória) ----------
let items: Item[] = [];
let uid = 0;
let recadoTouched = false;
let qrSvg = '';

// ---------- Utilidades ----------
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
const brl = (v: number, cents = false) =>
  v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: cents || v % 1 ? 2 : 0, maximumFractionDigits: 2 });
const parseMoney = (s: string): number | null => {
  const digits = s.replace(/\D/g, '');
  return digits ? Number(digits) / 100 : null;
};
const fmtMoneyInput = (v: number | null) => (v == null ? '' : v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const firstName = (s: string) => s.trim().split(/\s+/)[0] ?? '';
const plusDays = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};
const fmtDate = (iso: string) => {
  if (!iso) return '';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}`;
};
const slug = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// ---------- Itens ----------
function addItem(id: string) {
  if (id === 'outro') {
    items.push({ uid: ++uid, id: 'outro', grupo: 'outro', title: '', phrase: '', areas: [], sessions: '', price: null, from: null, payment: 'avista', note: '' });
  } else {
    if (items.some((i) => i.id === id)) return;
    const c = cfg.catalog.find((x) => x.id === id)!;
    items.push({
      uid: ++uid,
      id,
      grupo: c.grupo,
      title: c.title,
      phrase: c.phrase,
      areas: [],
      sessions: c.grupo === 'laser' ? 'Pacote de 10 sessões' : '',
      price: null,
      from: null,
      payment: c.grupo === 'laser' ? '10x' : 'avista',
      note: '',
    });
  }
  renderItems();
  autoRecado();
  update();
  requestAnimationFrame(() => itemsBox.lastElementChild?.querySelector<HTMLInputElement>('[data-f=price]')?.focus({ preventScroll: false }));
}
function removeItem(u: number) {
  items = items.filter((i) => i.uid !== u);
  renderItems();
  autoRecado();
  update();
}

function itemCard(it: Item, idx: number) {
  const isLaser = it.grupo === 'laser';
  const pays = cfg.payments.filter((p) => !p.laserOnly || isLaser);
  return `
  <div class="ap-item" data-uid="${it.uid}">
    <div class="ap-item__head">
      <span class="ap-item__badge">${idx + 1} · ${it.grupo === 'outro' ? 'Outro' : isLaser ? 'Laser' : it.grupo === 'facial' ? 'Facial' : 'Corporal'}</span>
      <button type="button" class="ap-item__rm" data-rm="${it.uid}" aria-label="Remover ${esc(it.title || 'procedimento')}">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
      </button>
    </div>
    <div class="ap-item__grid">
      <label class="ap-field ap-wide"><span>Nome no card</span>
        <input class="ap-input" data-f="title" value="${esc(it.title)}" maxlength="48" placeholder="Ex.: Massagem com pedras" /></label>
      <label class="ap-field ap-wide"><span>Frase curtinha</span>
        <input class="ap-input" data-f="phrase" value="${esc(it.phrase)}" maxlength="90" placeholder="O que é, em uma frase" /></label>
      ${isLaser ? `<div class="ap-field ap-wide"><span>Áreas</span><div class="ap-chips ap-item__areas">${cfg.laserAreas
        .map((a) => `<button type="button" class="ap-chip" data-area="${esc(a)}" aria-pressed="${it.areas.includes(a)}">${esc(a)}</button>`)
        .join('')}</div></div>` : ''}
      <label class="ap-field"><span>Valor <b>*</b></span>
        <input class="ap-input" data-f="price" inputmode="numeric" value="${fmtMoneyInput(it.price)}" placeholder="0,00" /></label>
      <label class="ap-field"><span>Valor "de" (promoção)</span>
        <input class="ap-input" data-f="from" inputmode="numeric" value="${fmtMoneyInput(it.from)}" placeholder="opcional" /></label>
      <label class="ap-field"><span>Pagamento</span>
        <select class="ap-input ap-select" data-f="payment">${pays.map((p) => `<option value="${p.id}" ${p.id === it.payment ? 'selected' : ''}>${p.label}</option>`).join('')}</select></label>
      <label class="ap-field ap-wide"><span>Sessões</span>
        <input class="ap-input" data-f="sessions" value="${esc(it.sessions)}" maxlength="32" placeholder="Ex.: 1 sessão · Pacote de 4 sessões" /></label>
      <label class="ap-field ap-wide"><span>Observação</span>
        <input class="ap-input" data-f="note" value="${esc(it.note)}" maxlength="80" placeholder="Ex.: Avaliação antes de começar" /></label>
    </div>
  </div>`;
}

function renderItems() {
  itemsBox.innerHTML = items.map(itemCard).join('');
  $('[data-empty]').hidden = items.length > 0;
  $$('[data-add]').forEach((b) => b.setAttribute('aria-pressed', String(items.some((i) => i.id === b.dataset.add && b.dataset.add !== 'outro'))));
}

itemsBox.addEventListener('input', (e) => {
  const el = e.target as HTMLInputElement;
  const card = el.closest<HTMLElement>('[data-uid]');
  if (!card || !el.dataset.f) return;
  const it = items.find((i) => i.uid === Number(card.dataset.uid))!;
  const f = el.dataset.f as keyof Item;
  if (f === 'price' || f === 'from') {
    const v = parseMoney(el.value);
    (it as any)[f] = v;
    el.value = fmtMoneyInput(v);
    el.classList.remove('is-invalid');
  } else {
    (it as any)[f] = el.value;
  }
  update();
});
itemsBox.addEventListener('change', (e) => {
  const el = e.target as HTMLSelectElement;
  if (el.dataset.f === 'payment') {
    const it = items.find((i) => i.uid === Number(el.closest<HTMLElement>('[data-uid]')!.dataset.uid))!;
    it.payment = el.value;
    update();
  }
});
itemsBox.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const rm = t.closest<HTMLElement>('[data-rm]');
  if (rm) return removeItem(Number(rm.dataset.rm));
  const area = t.closest<HTMLElement>('[data-area]');
  if (area) {
    const it = items.find((i) => i.uid === Number(area.closest<HTMLElement>('[data-uid]')!.dataset.uid))!;
    const a = area.dataset.area!;
    it.areas = it.areas.includes(a) ? it.areas.filter((x) => x !== a) : [...it.areas, a];
    area.setAttribute('aria-pressed', String(it.areas.includes(a)));
    update();
  }
});

// Catálogo + busca
$('[data-catalog]').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-add]');
  if (!b) return;
  const id = b.dataset.add!;
  if (id !== 'outro' && items.some((i) => i.id === id)) {
    const it = items.find((i) => i.id === id)!;
    removeItem(it.uid);
  } else addItem(id);
});
$<HTMLInputElement>('[data-search]').addEventListener('input', (e) => {
  const q = slug((e.target as HTMLInputElement).value);
  $$('[data-cat]').forEach((cat) => {
    let any = false;
    $$('[data-add]', cat).forEach((b) => {
      const show = !q || slug(b.textContent || '').includes(q);
      b.hidden = !show;
      any ||= show;
    });
    cat.hidden = !any;
  });
});

// ---------- Recado ----------
function setRecado(id: string, byUser = false) {
  const r = cfg.recados.find((x) => x.id === id)!;
  recadoArea.value = r.text;
  $$('[data-recado]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.recado === id)));
  if (byUser) recadoTouched = true;
  countRecado();
  update();
}
function autoRecado() {
  if (recadoTouched) return;
  const g = items[0]?.grupo;
  const match = cfg.recados.find((r) => r.for && r.for === g);
  setRecado(match?.id ?? 'geral');
}
$('[data-recados]').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-recado]');
  if (b) setRecado(b.dataset.recado!, true);
});
const countRecado = () => ($('[data-count]').textContent = `${recadoArea.value.length}/200`);
recadoArea.addEventListener('input', () => {
  recadoTouched = true;
  $$('[data-recado]').forEach((b) => b.setAttribute('aria-pressed', 'false'));
  countRecado();
  update();
});
form.addEventListener('input', (e) => {
  const n = (e.target as HTMLInputElement).name;
  if (n && n !== 'recado') {
    (e.target as HTMLElement).classList.remove('is-invalid');
    update();
  }
});
form.addEventListener('change', () => update());

// ---------- A proposta ----------
function itemHtml(it: Item) {
  const isLaser = it.grupo === 'laser';
  // "Axilas, virilha completa e buço": só a primeira com maiúscula
  const areas =
    isLaser && it.areas.length
      ? it.areas
          .map((a, i) => (i === 0 ? a : a.charAt(0).toLowerCase() + a.slice(1)))
          .join(', ')
          .replace(/, ([^,]*)$/, ' e $1')
      : '';
  const price = it.price ?? 0;
  let pay = '';
  if (it.price != null) {
    if (it.payment === '10x' && isLaser) pay = `ou 10x de ${brl(price / 10, true)} sem juros`;
    else if (it.payment === 'pix') pay = 'no Pix';
    else if (it.payment === 'cartao') pay = 'no cartão';
    else if (it.payment === 'avista') pay = 'à vista';
  }
  const evalNote = cfg.needsEvaluation.includes(it.id) ? 'Confirmamos tudo com carinho na sua avaliação.' : '';
  const note = [it.note.trim(), evalNote].filter(Boolean).join(' ');
  return `
  <div class="pr-card">
    <p class="pr-card__name"><i></i><span>${esc(it.title || 'Procedimento')}</span></p>
    ${areas ? `<p class="pr-card__sub">${esc(areas)}</p>` : ''}
    ${it.phrase.trim() ? `<p class="pr-card__phrase">${esc(it.phrase.trim())}</p>` : ''}
    ${note ? `<p class="pr-card__note">✦ ${esc(note)}</p>` : ''}
    <div class="pr-card__foot">
      ${it.sessions.trim() ? `<span class="pr-card__sessions">${esc(it.sessions.trim())}</span>` : '<span></span>'}
      <div class="pr-card__price">
        ${it.from && it.price != null && it.from > it.price ? `<s>de ${brl(it.from)}</s>` : ''}
        <b>${it.price != null ? brl(price) : 'R$ —'}</b>
        ${pay ? `<span>${pay}</span>` : ''}
      </div>
    </div>
  </div>`;
}

function render() {
  const fd = new FormData(form);
  const nome = firstName(String(fd.get('nome') || ''));
  const atendente = firstName(String(fd.get('atendente') || ''));
  const recado = recadoArea.value.trim();
  const showTotal = fd.get('total') === 'on' && items.length > 1;
  const total = items.reduce((s, i) => s + (i.price ?? 0), 0);
  const validade = fmtDate(String(fd.get('validade') || ''));

  proposal.innerHTML = `
    <header class="pr-top">
      <div class="pr-top__row">
        <div class="pr-top__logo">${cfg.logo}</div>
        <div class="pr-top__mark">${cfg.symbol}</div>
      </div>
    </header>
    <section class="pr-hello">
      <h1>Oi${nome ? `, ${esc(nome)}` : ''}! 💛</h1>
      ${recado ? `<p>${esc(recado)}</p>` : ''}
    </section>
    <section class="pr-sec">
      <p class="pr-label">O que separei pra você</p>
      <div class="pr-items">${items.length ? items.map(itemHtml).join('') : '<div class="pr-card"><p class="pr-card__phrase" style="padding:0">Escolha os procedimentos no formulário.</p></div>'}</div>
      ${showTotal ? `<div class="pr-total"><p>Total</p><b>${brl(total)}</b></div>` : ''}
    </section>
    <section class="pr-sec">
      <p class="pr-label">E agora? É simples:</p>
      <ol class="pr-steps">${cfg.steps.map((s, i) => `<li><span>${i + 1}</span>${esc(s)}</li>`).join('')}</ol>
    </section>
    ${validade ? `<div class="pr-valid">⏳ <span>Proposta válida até <b>${validade}</b></span></div>` : ''}
    <footer class="pr-foot">
      <div class="pr-foot__row">
        <div class="pr-foot__qr" aria-label="QR Code do Instagram">${qrSvg}</div>
        <div class="pr-foot__links">
          <p class="pr-foot__sign">Com carinho${atendente ? `, ${esc(atendente)}` : ''} 🌸</p>
          <small>Recepção Beleza Brasileira</small>
          <a class="pr-ig" href="${cfg.instagram}" data-link="${cfg.instagram}">${esc(cfg.instagramHandle)}</a>
          <a href="${cfg.whatsapp}" data-link="${cfg.whatsapp}">WhatsApp ${esc(cfg.phone)}</a>
        </div>
      </div>
      <p class="pr-legal">Aponte a câmera para o QR e siga a gente · <a href="${cfg.site}" data-link="${cfg.site}">Centro, Feira de Santana</a><br />${esc(cfg.disclaimer)}</p>
    </footer>`;
  proposal.classList.toggle('is-compact', items.length >= 3);
  const h = Math.max(1920, proposal.scrollHeight);
  sizeLabel.textContent = `1080 × ${h}`;
  // O WhatsApp encaixa a imagem inteira na tela do celular. Num aparelho comum (390×844),
  // até ~2700 px de altura o texto de 34 px aparece com ~10,5 px ou mais. Acima disso, sugerimos o PDF.
  const tooLong = h > 2700;
  if (tooLong) warn.textContent = 'Ficou comprida para imagem: no celular a letra fica pequena. Prefira o PDF ou divida em duas propostas.';
  else if (warn.dataset.kind !== 'error') warn.textContent = '';
  fit();
}

let raf = 0;
function update() {
  cancelAnimationFrame(raf);
  raf = requestAnimationFrame(render);
}

// Escala da prévia
function fit() {
  const w = pv.clientWidth - 32;
  const s = Math.min(1, w / 1080);
  stage.style.transform = `scale(${s})`;
  stage.style.height = `${proposal.offsetHeight * s}px`;
  stage.style.width = '1080px';
  (stage.parentElement as HTMLElement).style.setProperty('--s', String(s));
}
new ResizeObserver(fit).observe(pv);

// ---------- Validação ----------
function validate(): string {
  const nome = form.elements.namedItem('nome') as HTMLInputElement;
  if (!nome.value.trim()) {
    nome.classList.add('is-invalid');
    nome.focus();
    return 'Falta o nome da cliente.';
  }
  if (!items.length) return 'Escolha pelo menos um procedimento.';
  const semValor = items.find((i) => i.price == null);
  if (semValor) {
    const el = $<HTMLInputElement>(`[data-uid="${semValor.uid}"] [data-f=price]`);
    el.classList.add('is-invalid');
    el.focus();
    return `Falta o valor de "${semValor.title || 'procedimento'}".`;
  }
  const semNome = items.find((i) => !i.title.trim());
  if (semNome) return 'Um dos procedimentos está sem nome.';
  if (items.some((i) => i.payment === '10x' && i.grupo !== 'laser')) return '10x sem juros é só para o laser.';
  return '';
}

// ---------- Gerar e compartilhar ----------
let fontCSS: string | null = null;
async function snapshot(): Promise<Blob> {
  render();
  await document.fonts.ready;
  fontCSS ??= await getFontEmbedCSS(proposal);
  const h = Math.max(1920, proposal.scrollHeight);
  const blob = await toBlob(proposal, {
    width: 1080,
    height: h,
    pixelRatio: 1,
    fontEmbedCSS: fontCSS,
    backgroundColor: '#faf5f2',
    style: { transform: 'none' },
  });
  if (!blob) throw new Error('Não consegui gerar a imagem.');
  return blob;
}

function fileName(ext: string) {
  const n = slug(firstName(String(new FormData(form).get('nome') || ''))) || 'cliente';
  return `proposta-beleza-brasileira-${n}.${ext}`;
}

async function shareOrDownload(blob: Blob, name: string, type: string) {
  const file = new File([blob], name, { type });
  const nav = navigator as Navigator & { canShare?: (d: unknown) => boolean };
  const isTouch = matchMedia('(hover: none)').matches;
  if (isTouch && nav.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Proposta Beleza Brasileira' });
      return 'shared';
    } catch (e) {
      if ((e as DOMException).name === 'AbortError') return 'cancel';
    }
  }
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return 'downloaded';
}

async function makePdf(png: Blob): Promise<Blob> {
  const { jsPDF } = await import('jspdf');
  const h = Math.max(1920, proposal.scrollHeight);
  const pdf = new jsPDF({ unit: 'px', format: [1080, h], orientation: 'portrait', hotfixes: ['px_scaling'], compress: true });
  const dataUrl = await new Promise<string>((res) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result));
    r.readAsDataURL(png);
  });
  pdf.addImage(dataUrl, 'PNG', 0, 0, 1080, h, undefined, 'FAST');
  // Links clicáveis por cima da imagem, nas posições reais dos textos
  const base = proposal.getBoundingClientRect();
  const s = base.width / 1080;
  $$<HTMLElement>('[data-link]', proposal).forEach((el) => {
    const r = el.getBoundingClientRect();
    pdf.link((r.left - base.left) / s, (r.top - base.top) / s, r.width / s, r.height / s, { url: el.dataset.link! });
  });
  const qr = $('.pr-foot__qr', proposal).getBoundingClientRect();
  pdf.link((qr.left - base.left) / s, (qr.top - base.top) / s, qr.width / s, qr.height / s, { url: cfg.instagram });
  pdf.setProperties({ title: 'Proposta Beleza Brasileira', creator: 'Beleza Brasileira' });
  return pdf.output('blob');
}

let busy = false;
async function make(kind: 'png' | 'pdf', btn: HTMLButtonElement) {
  if (busy) return;
  const err = validate();
  warn.textContent = err;
  warn.dataset.kind = err ? 'error' : '';
  if (err) {
    closePreview();
    return;
  }
  busy = true;
  const label = btn.innerHTML;
  $$<HTMLButtonElement>('[data-make]').forEach((b) => b.classList.add('is-busy'));
  btn.innerHTML = 'Gerando…';
  try {
    const png = await snapshot();
    const out = kind === 'png' ? png : await makePdf(png);
    const res = await shareOrDownload(out, fileName(kind), kind === 'png' ? 'image/png' : 'application/pdf');
    if (res !== 'cancel') showToast(res === 'shared' ? 'Prontinho! Enviado 💛' : kind === 'png' ? 'Imagem salva! Agora é só mandar no WhatsApp 💛' : 'PDF salvo, com os links clicáveis 💛');
  } catch (e) {
    console.error(e);
    warn.textContent = 'Algo deu errado ao gerar. Tente de novo.';
  } finally {
    busy = false;
    btn.innerHTML = label;
    $$<HTMLButtonElement>('[data-make]').forEach((b) => b.classList.remove('is-busy'));
  }
}
$$<HTMLButtonElement>('[data-make]').forEach((b) => b.addEventListener('click', () => make(b.dataset.make as 'png' | 'pdf', b)));

// ---------- Limpar (comportamento de calculadora) ----------
function clearAll() {
  items = [];
  recadoTouched = false;
  form.reset();
  (form.elements.namedItem('validade') as HTMLInputElement).value = plusDays(7);
  $<HTMLInputElement>('[data-search]').value = '';
  $$('[data-cat], [data-add]').forEach((el) => (el.hidden = false));
  $$('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
  warn.textContent = '';
  renderItems();
  setRecado('geral');
  hideToast();
  closePreview();
  window.scrollTo({ top: 0, behavior: 'smooth' });
  (form.elements.namedItem('nome') as HTMLInputElement).focus({ preventScroll: true });
}
$('[data-clear]').addEventListener('click', clearAll);

// ---------- Toast e prévia no celular ----------
const toast = $('[data-toast]');
function showToast(t: string) {
  $('[data-toast-text]').textContent = t;
  toast.hidden = false;
}
function hideToast() {
  toast.hidden = true;
}
$('[data-toast-clear]').addEventListener('click', clearAll);
$('[data-toast-close]').addEventListener('click', hideToast);

const side = $('[data-side]');
function openPreview() {
  side.classList.add('is-open');
  requestAnimationFrame(fit);
}
function closePreview() {
  side.classList.remove('is-open');
}
$('[data-preview-open]').addEventListener('click', openPreview);
$('[data-preview-close]').addEventListener('click', closePreview);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closePreview();
    hideToast();
  }
});

// ---------- Status de conexão (só informativo) ----------
const net = $('[data-net]');
function netStatus() {
  net.classList.toggle('is-off', !navigator.onLine);
  $('[data-net-text]').textContent = navigator.onLine ? 'Pronto para usar' : 'Sem internet · funcionando offline';
}
addEventListener('online', netStatus);
addEventListener('offline', netStatus);

// ---------- Início ----------
(async () => {
  qrSvg = await QRCode.toString(cfg.instagram, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#234f53', light: '#ffffff' } });
  (form.elements.namedItem('validade') as HTMLInputElement).value = plusDays(7);
  netStatus();
  renderItems();
  setRecado('geral');
  render();
})();

// ---------- Offline (PWA) ----------
const secure = location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname);
if ('serviceWorker' in navigator && secure) {
  addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {});
    // Aquece o cache com o módulo de PDF, para o PDF funcionar offline também
    const idle = (window as any).requestIdleCallback ?? ((f: () => void) => setTimeout(f, 2500));
    idle(() => import('jspdf').catch(() => {}));
  });
}
