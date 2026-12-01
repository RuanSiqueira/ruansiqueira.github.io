// Primeira tela: o hub e o AI Library Hub se alternam no capítulo 01 (pedido do dono, 01/12/2026).
// A página é dona do estado e do tempo; a cena 3D (abertura.js) só escuta. Contrato:
//   html[data-projeto] = 'hub' | 'biblioteca' (o CSS usa: "Primeira tela", no fim do abertura.css)
//   evento 'portfolio:projeto' no document, detail { projeto, imediato }; imediato = sem animação (movimento reduzido,
//   volta ao sair do capítulo 01, troca de idioma, cena que acabou de ficar pronta).
// Alterna a cada 6 s só com o capítulo 01 na tela, aba visível e ninguém tendo escolhido: clique na pílula ou foco dentro
// do bloco param de vez (fica o que está à vista). Com movimento reduzido não alterna sozinha (a pílula troca na hora).
// Saindo de vez do capítulo 01 (coberto pelo 02 na cena viva; fora da janela na página parada) volta ao hub na hora;
// voltando, retoma a alternância ou mostra de novo o que o visitante escolheu.
// Página parada (?sem3d, sem WebGL, movimento reduzido): troca a imagem do capítulo (tela 1 ou 7, no idioma).
import { idioma, t } from './idiomas.js';
import { marcador } from './marcador.js';

const html = document.documentElement;
const secao = document.querySelector('.cap');            // capítulo 01
const bloco = secao.querySelector('.bloco');
const botoes = [...bloco.querySelectorAll('.projetos button')];
const versoes = [...bloco.querySelectorAll('[data-versao]')];
const img = secao.querySelector('.estatica');
const TEX = new URL('./tex/', import.meta.url).href;
const TELA = { hub: 1, biblioteca: 7 };
// texto alternativo da imagem na página parada (em português: são as chaves do dicionário do idiomas.js)
const ALT = {
  hub: 'Notebook mostrando o painel inicial do hub de sistemas, com dados fictícios',
  biblioteca: 'Notebook mostrando a página inicial do AI Library Hub, no tema escuro',
};
const INTERVALO = 6000;
const reduz = matchMedia('(prefers-reduced-motion: reduce)');

let projeto = 'hub';
let escolha = null;     // o que o visitante escolheu (ou o que estava à vista quando ele focou no bloco): para de vez
let onde = '';          // 'espera' (cena montando ou mergulho), 'na-tela' (capítulo atual), 'perto' (ainda à vista), 'fora'
let visivel = 0;        // página parada: fração do capítulo 01 dentro da janela
let relogio = 0;
let lingua = idioma.lingua;
html.dataset.projeto = projeto;

const avisar = imediato => document.dispatchEvent(new CustomEvent('portfolio:projeto', { detail: { projeto, imediato } }));

function ondeEsta() {
  if (html.classList.contains('espera-3d') || html.classList.contains('mergulhando')) return 'espera';
  if (html.classList.contains('tem-3d')) {
    // cena viva: o abertura.js escreve em marcador.posicao o capítulo corrente (0 a 4, com fração na passagem)
    const p = scrollY > marcador.fimDoPalco + 4 ? 9 : marcador.posicao;
    return p < .5 ? 'na-tela' : p < 1 ? 'perto' : 'fora';
  }
  return visivel >= .5 ? 'na-tela' : visivel > 0 ? 'perto' : 'fora';
}

function mostrar(novo, imediato) {
  projeto = novo;
  if (imediato) html.classList.add('projeto-imediato');   // abertura.css: esta troca não tem transição
  html.dataset.projeto = novo;
  versoes.forEach(v => {
    const oculta = v.dataset.versao !== novo;
    v.inert = oculta;
    if (oculta) v.setAttribute('aria-hidden', 'true'); else v.removeAttribute('aria-hidden');
  });
  botoes.forEach(b => b.setAttribute('aria-pressed', String(b.value === novo)));
  // Capítulo escuro: o marcador.js clareia a lateral e a barra de progresso. Na cena viva o abertura.js acerta o .escuro
  // da camada de texto (o topo) e do palco só na troca de capítulo; com o 01 na tela, quem acerta é esta troca.
  const escuro = novo === 'biblioteca';
  secao.classList.toggle('escuro', escuro);
  if (onde === 'na-tela' && html.classList.contains('tem-3d')) {
    document.querySelector('.sobre-cena')?.classList.toggle('escuro', escuro);
    document.getElementById('palco').classList.toggle('escuro', escuro);
  }
  marcador.atualizar();
  trocarImagem(imediato);
  avisar(imediato);
  if (imediato) requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove('projeto-imediato')));
}

// Página parada: a imagem do capítulo. Com animação, a tela escurece, troca e volta (como a troca entre capítulos).
function trocarImagem(imediato) {
  if (html.classList.contains('tem-3d') || !img) return;   // na cena viva quem troca é a tela do notebook
  const por = () => {   // lê o estado na hora: uma troca que chega no meio de outra vale a última
    const base = `${TEX}tela_${TELA[projeto]}${idioma.sufixo}`;
    img.onerror = () => { img.onerror = null; img.src = base + '.png'; };
    img.src = base + '.webp';
    img.alt = t(ALT[projeto]);
  };
  if (imediato || reduz.matches || !img.animate) { por(); return; }
  const apaga = img.animate([{ filter: 'brightness(1)' }, { filter: 'brightness(.15)' }], { duration: 250, easing: 'ease-in', fill: 'forwards' });
  apaga.finished.then(() => { por(); return img.decode().catch(() => {}); }).then(() => {
    apaga.cancel();
    img.animate([{ filter: 'brightness(.15)' }, { filter: 'brightness(1)' }], { duration: 350, easing: 'ease-out' });
  }, () => {});
}

function agendar() {
  clearTimeout(relogio);
  if (escolha || onde !== 'na-tela' || document.hidden || reduz.matches) return;
  relogio = setTimeout(() => { mostrar(projeto === 'hub' ? 'biblioteca' : 'hub', false); agendar(); }, INTERVALO);
}

function sincronizar() {
  const agora = ondeEsta();
  if (agora === onde) return;
  const antes = onde;
  onde = agora;
  if (agora === 'fora' && projeto !== 'hub') mostrar('hub', true);                        // saiu de vez: volta ao hub
  else if (antes === 'fora' && escolha && escolha !== projeto) mostrar(escolha, true);  // voltou: o que ele escolheu
  else if (antes === 'espera') avisar(true);                                            // cena pronta: o estado de agora
  agendar();
}

botoes.forEach(b => b.addEventListener('click', () => {
  escolha = b.value;
  clearTimeout(relogio);
  if (b.value !== projeto) mostrar(b.value, reduz.matches);
}));
bloco.addEventListener('focusin', () => { if (!escolha) { escolha = projeto; clearTimeout(relogio); } });
document.addEventListener('visibilitychange', agendar);
reduz.addEventListener?.('change', agendar);
// Troca de idioma: o abertura.js troca textos e telas no próprio link; depois dele (aqui, no document), a imagem e a cena
// voltam ao estado de agora no idioma novo.
document.addEventListener('click', e => {
  if (!e.target.closest?.('[data-lingua]') || idioma.lingua === lingua) return;
  lingua = idioma.lingua;
  trocarImagem(true);
  avisar(true);
});
new IntersectionObserver(([e]) => { visivel = e.isIntersecting ? e.intersectionRatio : 0; sincronizar(); }, { threshold: [0, .5] }).observe(secao);
// cena viva: a posição muda a cada quadro da rolagem (o abertura.js segue a rolagem com atraso), então confere no ritmo dela
if (window.gsap) window.gsap.ticker.add(sincronizar); else addEventListener('scroll', sincronizar, { passive: true });
sincronizar();
