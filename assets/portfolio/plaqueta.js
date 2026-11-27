// Plaqueta do logotipo (o cartão RS, RUAN SIQUEIRA, ENGENHEIRO DE SOFTWARE do canto): a mesma plaqueta 3D de antes,
// sem WebGL. As imagens (pasta plaqueta/: frente em PT e EN, verso, sombra e as silhuetas, em 1x, 2x e 3x, WebP com PNG
// de reserva) foram tiradas da própria cena 3D antiga, com a placa de vídeo; em repouso, no computador, a tela mostra os
// mesmos pixels de antes. Aqui elas montam um cartão de CSS 3D: frente e verso de costas um para o outro e as duas
// pontas como borda, que dão a espessura no giro. Todo o movimento é transform e opacity, feito pelo compositor:
//   - inclinação na direção do ponteiro do mouse: no máximo uma escrita por quadro e transição de .6 s, sem ler layout;
//   - giro de uma volta (entrada e troca de seção): animação do navegador (Web Animations);
//   - a luz da cena antiga: a face escurece ao se afastar dela (uma silhueta preta por cima, com opacidade);
//   - o recolher na leitura continua no abertura.css (transform do .logotipo, que leva a plaqueta junto).
// Parada, nada roda (nenhum laço). Só a cena viva usa: sem WebGL ou com movimento reduzido vale o cartão HTML plano.
//
// iniciarPlaqueta(cartao) -> Promise<{ girar, idioma }>
//   cartao    o a.logotipo: continua sendo o link e o texto do leitor de tela (a plaqueta vai dentro, aria-hidden)
//   resolve   com as imagens já decodificadas: quem chama pode esconder o cartão HTML (classe tem-3d) sem piscar
//   girar()   uma volta; chamada no meio de um giro, segue de onde está e termina numa volta inteira
//   idioma()  põe a frente do idioma atual (idiomas.js); a imagem do outro idioma é baixada na primeira troca
// As imagens saem de novo com capturar.mjs + converter.py (trabalho de desempenho de 27/11/2026, frente B).
import { idioma as lingua } from './idiomas.js';

const PASTA = new URL('./plaqueta/', import.meta.url).href;

// Medidas em px para o cartão de 68 px de altura (o do computador, em que as imagens foram tiradas); noutra altura de
// cartão (celular) tudo escala junto. A caixa é a do canvas antigo: a placa com 30 px de folga em volta.
const ALT = 68, LARG = 287, ALTURA = 128, FOLGA = 30;
const ESP = 8.16;                            // espessura da placa (.12 da altura)
const PONTAS = [26.92, 255.58];              // x das duas pontas da placa nas imagens, na meia altura (medido nelas)
// Eixo do giro no meio da placa como ela aparece na imagem (2 px à esquerda do centro da caixa, efeito da pose de
// repouso): girando em volta dele, o verso cai no mesmo lugar em que a cena antiga o mostrava e as pontas encostam nas
// duas faces.
const EIXO = (PONTAS[0] + PONTAS[1]) / 2;
const COR_BORDA = '#E6E0CC';                 // a ponta da placa de frente para a câmera, medida na cena

// Luz da cena antiga: ambiente 2,0 mais direcional 1,64 vinda de (-4, 6, 7), material fosco, plaqueta em repouso em
// rx -.04 e ry .07 (radianos, no sentido do three.js). O brilho de uma face vira a opacidade da silhueta preta por cima
// dela; o navegador mistura as cores em sRGB, daí o expoente 1/2,2. Conferido contra a cena antiga a cada 15 graus do
// giro (diferença de até 0,2% onde escurece) e na inclinação máxima (os mesmos 4,3% mais escura).
const RX = -.04, RY = .07, L = [-4, 6, 7].map(v => v / Math.hypot(4, 6, 7));
const luz = (rx, ry, lado) => 2 + 1.64 * Math.max(0, lado * (L[0] * Math.sin(ry) - L[1] * Math.cos(ry) * Math.sin(rx) + L[2] * Math.cos(ry) * Math.cos(rx)));
const REPOUSO = luz(RX, RY, 1);   // o verso, de frente para a câmera, recebe a mesma luz
const escuro = (rx, ry, lado) => +(1 - Math.min(1, luz(rx, ry, lado) / REPOUSO) ** (1 / 2.2)).toFixed(3);

const VOLTA = 2 * Math.PI, DURACAO = 1100, PASSOS = 24;
const suave = f => (f < .5 ? 2 * f * f : 1 - 2 * (1 - f) * (1 - f));   // power2.inOut, o mesmo do giro de antes
const limita = v => Math.min(1, Math.max(-1, v));
const px = v => `${+v.toFixed(2)}px`;
const SAI = '.6s cubic-bezier(.25,.46,.45,.94)';   // power2.out, o da inclinação de antes

const CSS = `
.logo3d{position:absolute;pointer-events:none;left:${px(-FOLGA)};top:${px(-FOLGA)};width:${px(LARG)};height:${px(ALTURA)};transform-origin:${px(FOLGA)} ${px(FOLGA)}}
.logo3d>*,.logo3d .gira,.logo3d .face,.logo3d .luz{position:absolute;inset:0}
.logo3d img{display:block;width:100%;height:100%}
.logo3d .inclina,.logo3d .gira{transform-style:preserve-3d;transform-origin:${px(EIXO)} 50% ${px(-ESP / 2)}}
.logo3d .inclina{transition:transform ${SAI}}
.logo3d .face,.logo3d .luz,.logo3d .borda{-webkit-backface-visibility:hidden;backface-visibility:hidden}
.logo3d .verso{transform-origin:${px(EIXO)} 50%;transform:translateZ(${px(-ESP)}) rotateY(180deg)}
.logo3d .luz{opacity:0;will-change:opacity;transition:opacity ${SAI}}
.logo3d .borda{position:absolute;top:${px(FOLGA)};width:${px(ESP + 1)};height:${px(ALT)};margin-left:${px(-ESP / 2 - .5)};border-radius:2px;background:${COR_BORDA}}
`;

const elemento = (tag, classe, filhos = []) => { const e = document.createElement(tag); e.className = classe; e.append(...filhos); return e; };

// Imagem nas densidades dadas (o navegador escolhe pela tela), já decodificada; sem WebP, o PNG de reserva.
async function imagem(nome, classe = '', densidades = [1, 2, 3]) {
  const img = elemento('img', classe);
  img.alt = '';
  for (const ext of ['webp', 'png']) {
    img.srcset = densidades.map(d => `${PASTA}${nome}@${d}x.${ext} ${d}x`).join(', ');
    try { await img.decode(); break; } catch { /* tenta o PNG; sem nenhum dos dois, segue sem travar a página */ }
  }
  return img;
}

export async function iniciarPlaqueta(cartao) {
  document.head.append(elemento('style', '', [CSS]));
  const frentes = { [lingua.sufixo]: imagem('frente' + lingua.sufixo) };   // sufixo do idioma -> imagem (promessa)
  const [frente, verso, sombra, luzFrente, luzVerso] = await Promise.all([frentes[lingua.sufixo], imagem('verso'),
    imagem('sombra', '', [1]), imagem('silhueta', 'luz'), imagem('silhueta_verso', 'luz')]);

  // sombra parada | inclina (ponteiro) > gira (volta) > frente e verso (cada um com a sua silhueta) e as duas pontas
  const faceFrente = elemento('span', 'face', [frente, luzFrente]);
  const pontas = PONTAS.map((x, i) => {
    const b = elemento('i', 'borda');
    Object.assign(b.style, { left: px(x), transform: `translateZ(${px(-ESP / 2)}) rotateY(${i ? 90 : -90}deg)` });
    return b;
  });
  const gira = elemento('span', 'gira', [faceFrente, elemento('span', 'face verso', [verso, luzVerso]), ...pontas]);
  const inclina = elemento('span', 'inclina', [gira]);
  const caixa = elemento('span', 'logo3d', [sombra, inclina]);
  caixa.setAttribute('aria-hidden', 'true');
  cartao.append(caixa);

  // Tamanho: a montagem é a do cartão de 68 px; noutra altura escala inteira, com a perspectiva da câmera antiga para
  // aquela altura. O centro do cartão (para a inclinação) é lido só aqui, sem a transformação do recolher.
  let centro = [0, 0];
  const tamanho = () => {
    const h = cartao.clientHeight, k = h / ALT, s = getComputedStyle(cartao);
    if (!h) return;
    caixa.style.transform = Math.abs(k - 1) < .005 ? '' : `scale(${k.toFixed(4)})`;
    caixa.style.perspective = px(((h + 2 * FOLGA) / 2 / Math.tan(Math.PI / 18) - ESP * k / 2) / k);
    centro = [parseFloat(s.left) + cartao.offsetWidth / 2, parseFloat(s.top) + h / 2];
  };
  tamanho();
  addEventListener('resize', tamanho);

  // Inclinação (no sentido do three.js, somada ao repouso): o ponteiro só anota onde está; a escrita sai uma vez por
  // quadro (giro da plaqueta e luz da face) e as transições do CSS fazem o resto.
  let ponteiro = [0, 0], pedido = 0, inc = [0, 0], escrito = '';
  const inclinar = () => {
    pedido = 0;
    inc = [limita((ponteiro[1] - centro[1]) / 500) * .12, limita((ponteiro[0] - centro[0]) / 700) * .2];
    const t = `rotateX(${(-inc[0]).toFixed(4)}rad) rotateY(${inc[1].toFixed(4)}rad)`;   // rx do three.js = rotateX ao contrário
    if (t === escrito) return;
    inclina.style.transform = escrito = t;
    luzFrente.style.opacity = escuro(RX + inc[0], RY + inc[1], 1);
  };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    ponteiro = [e.clientX, e.clientY];
    pedido ||= requestAnimationFrame(inclinar);
  });

  // Giro: uma volta em 1,1 s, sempre terminando numa volta inteira (visualmente o repouso), com a luz de cada face.
  let giro = null;   // { de, para, animacoes } enquanto gira
  function girar() {
    const f = giro ? Math.min(1, (giro.animacoes[0].currentTime ?? DURACAO) / DURACAO) : 1;
    const de = giro ? giro.de + (giro.para - giro.de) * suave(f) : 0, para = (Math.round(de / VOLTA) + 1) * VOLTA;
    giro?.animacoes.forEach(a => a.cancel());
    const angulos = Array.from({ length: PASSOS + 1 }, (_, i) => de + (para - de) * suave(i / PASSOS));
    const [rx, ry] = [RX + inc[0], RY + inc[1]];
    const este = giro = { de, para, animacoes: [
      gira.animate(angulos.map(a => ({ transform: `rotateY(${a.toFixed(4)}rad)` })), DURACAO),
      luzFrente.animate(angulos.map(a => ({ opacity: escuro(rx, ry + a, 1) })), DURACAO),
      luzVerso.animate(angulos.map(a => ({ opacity: escuro(rx, ry + a, -1) })), DURACAO),
    ] };
    este.animacoes[0].finished.then(() => { if (giro === este) giro = null; }, () => {});
  }

  async function idioma() {
    const suf = lingua.sufixo, img = await (frentes[suf] ??= imagem('frente' + suf));
    if (suf === lingua.sufixo && img !== faceFrente.firstChild) faceFrente.replaceChild(img, faceFrente.firstChild);
  }

  return { girar, idioma };
}
