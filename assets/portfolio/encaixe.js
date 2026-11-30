// Encaixe da leitura: a página não descansa com a divisa entre dois conteúdos no meio da tela.
// (Na abertura presa quem encaixa é o encaixarAbertura() do abertura.js; este arquivo cuida do resto da página.)
//
// Só age DEPOIS que a pessoa para de rolar, nunca durante: a rolagem contínua é sempre livre. E só depois de um gesto
// dela (roda, tecla de rolar, dedo, barra): a rolagem do próprio navegador (Ctrl+F, foco do Tab, caso que abre, Voltar)
// fica onde ele deixou. Parou:
//   - gesto curto (até uma janela) que passou por cima do início de um conteúdo para nele (uma página do teclado ou
//     um deslize não pulam uma faixa inteira); na roda, só com até dois passos (giro maior não volta para trás);
//   - gesto mínimo volta ao início da seção: descendo, até 36 px depois do início; subindo, quando falta menos de 8%
//     da janela para chegar a ele;
//   - com a divisa entre duas seções à vista, completa no sentido do gesto: descendo, vai ao início da próxima
//     (se a divisa entrou menos de 36 px pela base, ou se a próxima começava mais de uma janela abaixo de onde o gesto
//     saiu, mostra antes o fim da seção atual); subindo, mostra o fim da seção de cima (ou o início dela, se cabe);
//     36 px é menos que um toque de seta do teclado (40 px) e que um passo da roda (100 px): um gesto só já completa;
//   - seção que passa da janela só pelo respiro de baixo (até 15% da janela, como cada faixa) conta como seção que cabe:
//     um passo da roda já leva ao início do conteúdo seguinte (ou do anterior);
//   - sem divisa à vista (no meio de uma seção mais alta que a janela: um caso aberto, "Todos os sistemas" preso,
//     "Casos completos"): nada. Dentro de seção alta a rolagem é livre.
// Roda do mouse: o gesto acabou quando a roda fica 100 ms parada e a página parou de andar (a rolagem suave da roda
// terminou; se ela ainda anda 250 ms depois do último passo, decide assim mesmo); a passagem até o destino dura no máximo
// 0,3 s e encurta se a decisão atrasou: do último passo da roda até parar, uns 0,4 s (medido em 27/11: 350 a 513 ms).
// Teclado, toque e barra arrastada: decide 120 ms depois do último movimento.
// Não age logo depois de um salto pedido por link (âncoras, lateral) nem de um caso abrir ou fechar, enquanto um botão
// do mouse ou um dedo está apertado, nem com movimento reduzido. Qualquer roda, tecla, toque ou clique durante a
// passagem a interrompe.
import { marcador } from './marcador.js';

const ESPERA = 120;          // ms sem rolagem para considerar que parou (teclado, toque, barra)
const ESPERA_RODA = 100;     // ms sem evento de roda: o gesto da roda acabou
const PASSAGEM = 300;        // ms, no máximo, da passagem até o encaixe
const LIMIAR = 36;           // px: movimento menor que isto é gesto mínimo (volta de onde saiu)
const VOLTA = .08;           // fração da janela: subindo, a menos disto do início da seção, termina de chegar nele
const FOLGA = .15;           // fração da janela: seção até isto mais alta que a janela conta como seção que cabe

export function iniciarEncaixe() {
  const reduz = matchMedia('(prefers-reduced-motion: reduce)');
  const html = document.documentElement, leitura = document.querySelector('.leitura');
  // seções da leitura, na ordem. Seção presa pelo ScrollTrigger ("Todos os sistemas") fica dentro de um .pin-spacer.
  const secoes = leitura ? [...leitura.querySelectorAll(':scope > section, :scope > footer, :scope > .pin-spacer > section')] : [];
  if (!secoes.length) return;

  // Inícios das seções (posição na página), medidos só quando a altura muda. Seção presa vale pela caixa do .pin-spacer
  // (enquanto presa, a seção em si está fixa na janela).
  let inicios = [], altura = -1;
  function medir() {
    altura = html.scrollHeight;
    inicios = secoes.map(s => { const c = s.parentElement.classList.contains('pin-spacer') ? s.parentElement : s; return Math.round(c.getBoundingClientRect().top + scrollY); });
  }
  window.ScrollTrigger?.addEventListener('refresh', medir);

  let yAntes = scrollY, sentido = 1, relogio = 0, relogioRoda = 0, pausaAte = 0, apertado = false;
  let anim = 0, proprio = -1;                    // passagem em andamento; última posição posta por ela
  let rodaAte = -1e9, rodaY0 = 0, rodaSoma = 0, rodaHora = 0;   // gesto da roda: último evento, onde começou, quanto pediu e a hora do evento
  let rolouEm = -1e9, inicioY = scrollY;         // outros gestos: último movimento e onde o gesto começou
  // gestoAte: até quando a rolagem conta como gesto da pessoa (tecla, dedo, barra; a roda tem caminho próprio); cada
  // evento de rolagem dele estende o prazo. Fora dele a rolagem é do navegador e não há encaixe.
  let gestoAte = 0, naBarra = false, yToque = 0;
  const PRAZO = 1000;   // ms; folgado: em máquina ocupada a rolagem da tecla demora a começar
  const TECLAS = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End']);
  const antes = marcador.aoNavegar;
  marcador.aoNavegar = () => { antes?.(); parar(); pausaAte = performance.now() + 1600; };   // salto pedido por link: sem encaixe por cima

  // Onde descansar quando um gesto de y0 até y (no sentido "sentido") termina; null = fica onde está.
  // curto = false: giro grande da roda, que não volta ao primeiro início que cruzou.
  function alvo(y, y0, curto = true) {
    const vh = innerHeight, max = html.scrollHeight - vh;
    const fimDoPalco = Number.isFinite(marcador.fimDoPalco) ? marcador.fimDoPalco : -1;   // página estática: não há palco preso
    if (html.scrollHeight !== altura) medir();
    if (y <= fimDoPalco + 1 || y >= max - 1) return null;          // abertura presa (outro encaixe) ou fim da página
    if (curto && Math.abs(y - y0) <= vh) {                          // gesto curto que passou por cima do início de um conteúdo
      const passou = sentido > 0 ? inicios.find(v => v > y0 + 1 && v < y - 1) : inicios.findLast(v => v < y0 - 1 && v > y + 1);
      if (passou !== undefined) return passou;
    }
    // divisas: o início de cada seção; a primeira também vale como "fim da abertura" quando se sobe
    let i = -1;
    while (i + 1 < inicios.length && inicios[i + 1] <= y + 1) i++;           // seção em que o topo da janela está (-1: saída da abertura)
    const topo = i >= 0 ? inicios[i] : Math.max(0, fimDoPalco), prox = inicios[i + 1] ?? Infinity;
    if (Math.abs(y - topo) <= 1) return null;                                // já está num início
    if (i >= 0 && y - topo <= (sentido < 0 ? vh * VOLTA : LIMIAR)) return topo;   // gesto mínimo (ou quase chegando, na subida): início da seção
    const cabe = prox - topo <= vh * (1 + FOLGA);                             // passa da janela só pelo respiro de baixo
    const r = prox - y;                                                       // onde a próxima divisa aparece na janela
    if (r >= vh && !cabe) return null;                                        // nenhuma divisa à vista: rolagem livre
    const fim = cabe ? topo : Math.max(topo, prox - vh);                      // fim da seção atual encostado na base da janela
    if (Math.abs(y - fim) <= 1) return null;
    if (sentido > 0) {
      if (r > vh - LIMIAR && !cabe) return fim;
      // a próxima começava mais de uma janela abaixo de onde o gesto saiu: o fim desta seção primeiro
      if (!cabe && prox - y0 > vh * (1 + FOLGA) && fim > y0 + LIMIAR) return fim;
      return prox;
    }
    return r >= LIMIAR ? fim : prox;
  }
  // Passagem até o destino: rolagem posta quadro a quadro, curta e com duração fixa (a rolagem suave do navegador cresce
  // com a distância e passava de meio segundo). Sai e chega devagar: emenda na rolagem da roda que ainda está terminando
  // e, se a pessoa rolar de novo logo no começo, a página quase não saiu do lugar.
  function parar() { if (anim) { cancelAnimationFrame(anim); anim = 0; } }
  // ate: hora em que a passagem tem de terminar (roda); se a decisão atrasou (quadro demorado), a passagem encurta.
  function passar(para, ate = Infinity) {
    parar();
    const de = scrollY, d = para - de, dur = Math.max(140, Math.min(PASSAGEM, 160 + Math.abs(d) * .2, ate - performance.now()));
    let t0 = 0;
    proprio = de;
    const passo = agora => {
      if (Math.abs(scrollY - proprio) > 40) { anim = 0; return; }   // outro código levou a página para outro lugar: cede
      t0 ||= agora;
      const k = Math.min(1, (agora - t0) / dur), e = (1 - Math.cos(Math.PI * k)) / 2;
      proprio = k < 1 ? Math.round(de + d * e) : para;
      scrollTo({ top: proprio, behavior: 'instant' });
      anim = k < 1 ? requestAnimationFrame(passo) : 0;
    };
    anim = requestAnimationFrame(passo);
  }
  function encaixar(y, y0, ate, curto) {
    gestoAte = 0;
    if (reduz.matches || apertado || anim || performance.now() < pausaAte) return;
    const a = alvo(y, y0, curto);
    if (a === null) return;
    const destino = Math.min(Math.round(a), html.scrollHeight - innerHeight);
    if (Math.abs(destino - scrollY) < 2 && Math.abs(destino - y) < 2) return;
    clearTimeout(relogio);
    passar(destino, ate);
  }
  function agendar() { clearTimeout(relogio); relogio = setTimeout(() => encaixar(scrollY, inicioY), ESPERA); }

  // Roda: decide quando o gesto acabou e a rolagem suave da roda parou (nada de disputar a página com ela).
  function decidirRoda() {
    const agora = performance.now();
    if (agora - rolouEm < 50 && agora - rodaAte < ESPERA_RODA + 150) { relogioRoda = setTimeout(decidirRoda, 25); return; }   // a página ainda anda
    if (!rodaSoma) return;
    sentido = rodaSoma > 0 ? 1 : -1;
    encaixar(scrollY, rodaY0, rodaHora + ESPERA_RODA + PASSAGEM, Math.abs(rodaSoma) <= 250);   // até uns dois passos: gesto curto
  }
  addEventListener('wheel', e => {
    if (e.ctrlKey || !e.deltaY) return;                                       // pinça (zoom) ou roda de lado
    parar(); pausaAte = 0; gestoAte = 0;
    const agora = performance.now();
    // começo de um gesto: com a página parada, vale a última posição vista na rolagem (o navegador já pode ter aplicado
    // parte do primeiro passo)
    if (agora - rodaAte > ESPERA_RODA) { rodaY0 = agora - rolouEm > ESPERA_RODA ? yAntes : scrollY; rodaSoma = 0; }
    rodaAte = agora; rodaHora = e.timeStamp || agora;
    rodaSoma += e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
    clearTimeout(relogioRoda);
    relogioRoda = setTimeout(decidirRoda, ESPERA_RODA);
  }, { passive: true });
  addEventListener('keydown', e => {
    parar();
    // atalho (Ctrl+F, F3): a busca rola sozinha
    if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'F3') { gestoAte = 0; clearTimeout(relogio); return; }
    if (!TECLAS.has(e.key) || e.target.closest?.('input,textarea,select,[contenteditable]')) return;   // Tab e outras: o foco rola sozinho
    pausaAte = 0; gestoAte = performance.now() + PRAZO;
  }, { passive: true });
  // barra de rolagem: o botão do mouse apertado fora da área da página
  addEventListener('pointerdown', e => {
    apertado = true; parar();
    naBarra = e.pointerType === 'mouse' && (e.clientX >= html.clientWidth || e.clientY >= html.clientHeight);
    if (naBarra) { gestoAte = Infinity; pausaAte = 0; }
  }, { passive: true });
  ['pointerup', 'pointercancel'].forEach(ev => addEventListener(ev, () => { apertado = false; if (naBarra) { naBarra = false; gestoAte = performance.now() + PRAZO; agendar(); } }, { passive: true }));
  addEventListener('touchstart', () => { apertado = true; yToque = scrollY; parar(); pausaAte = 0; }, { passive: true });
  // fim do toque: a rolagem logo depois é do deslize (inércia); toque que não mexeu a página não agenda nada
  ['touchend', 'touchcancel'].forEach(ev => addEventListener(ev, () => { apertado = false; gestoAte = performance.now() + PRAZO; if (Math.abs(scrollY - yToque) > 1) agendar(); }, { passive: true }));
  // caso que abre ou fecha: o navegador ajusta a rolagem sozinho
  document.addEventListener('toggle', () => { parar(); clearTimeout(relogio); gestoAte = 0; pausaAte = performance.now() + 800; }, true);
  addEventListener('scroll', () => {
    const y = scrollY, agora = performance.now();
    if (Math.abs(y - proprio) < 1.5) { yAntes = y; return; }                 // rolagem da própria passagem
    proprio = -1;
    if (agora - rolouEm > ESPERA) inicioY = yAntes;                           // começo de um gesto
    rolouEm = agora;
    if (y !== yAntes) sentido = y > yAntes ? 1 : -1;
    yAntes = y;
    if (agora >= gestoAte) return;                                           // rolagem do navegador, não da pessoa
    gestoAte = Math.max(gestoAte, agora + PRAZO);
    if (!apertado && agora - rodaAte > ESPERA_RODA) agendar();               // durante o gesto da roda, quem decide é ela
  }, { passive: true });
  medir();
}
