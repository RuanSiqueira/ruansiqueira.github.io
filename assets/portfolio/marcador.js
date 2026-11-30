// Navegador lateral de seções em forma de camadas, mais a barra de progresso: um só para a página inteira
// (abertura, capítulos 01 a 05, e depois as seções da leitura). Substitui o contador solto do rodapé.
// As seções são todos os elementos com data-nome, na ordem do HTML; cada uma vira uma lâmina da pilha, com um link real.
// A pilha "folheia" com a rolagem: cada lâmina recebe --a (0 a 1, quanto ela é a atual) e --p (0 a 1, quão perto está
// da atual) e o CSS faz o resto. Na abertura viva (palco preso) quem diz a posição é o abertura.js, em marcador.posicao;
// no resto da página vale a seção cujo topo já passou do meio da tela, com a fração até a próxima.
// Na abertura viva a pilha muda só na troca de capítulo, e a passagem é uma transição do CSS (transform e opacity, feita
// pelo compositor): ali a posição muda a cada quadro da rolagem, e as lâminas reescritas a cada quadro eram o maior gasto
// da lateral (medido em 27/11). Na leitura ela continua folheando, porque a posição só tem fração na passagem de uma
// seção para a outra; parada no meio dessa passagem, a pilha mostra o meio-termo, como antes.
const html = document.documentElement;
const itens = [...document.querySelectorAll('[data-nome]')];
const nav = document.querySelector('.camadas');
const barra = document.querySelector('.progresso i');
const reduz = matchMedia('(prefers-reduced-motion: reduce)');
const celular = matchMedia('(max-width: 719px)');
const dois = n => String(n).padStart(2, '0');
const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const GRUPOS = [0, 5, 10];   // onde começa cada grupo: abertura, os 5 principais, o resto

// Monta a lista: um link por seção. O nome fica no próprio link (lido pelo leitor de tela e mostrado no leque).
const lista = document.createElement('ol');
const laminas = itens.map((el, i) => {
  el.id ||= 'secao-' + dois(i + 1);
  const li = document.createElement('li');
  if (i && GRUPOS.includes(i)) li.className = 'vao';
  if (i >= itens.length / 2) li.classList.add('sobe');   // metade de baixo: o nome da atual cresce para cima (CSS)
  li.innerHTML = `<a href="#${el.id}"><i class="lamina" aria-hidden="true"></i><span class="rotulo"><b>${dois(i + 1)}</b> <span></span></span></a>`;
  lista.append(li);
  return { li, link: li.firstChild, nome: li.querySelector('.rotulo span'), texto: '' };
});
nav.append(lista);
nav.style.setProperty('--n', itens.length);   // o CSS calcula o passo entre as lâminas para a pilha caber na janela

let ativo = -1, ultimoY = -1, ultimoH = -1, yAntes = scrollY, chaveRot = '', barraEscrita = '', ultimoLogo = false;

let alturaDaPagina = 0, alturaLidaEm = -1e9;
// Início de cada seção na página. Seção presa pelo ScrollTrigger fica dentro de um .pin-spacer: vale a caixa dele
// (presa, a seção em si está fixa na janela). Refeito quando a altura da página muda e quando o ScrollTrigger refaz as medidas.
let topos = [];
function medirTopos() {
  const y = scrollY;
  topos = itens.map(el => { const c = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el; return c.getBoundingClientRect().top + y; });
}
window.ScrollTrigger?.addEventListener('refresh', () => { medirTopos(); alturaLidaEm = -1e9; });
export const marcador = {
  posicao: 0,           // posição na abertura viva: capítulo de 0 a 4, com fração durante a troca (escrita pelo abertura.js)
  fimDoPalco: Infinity, // rolagem em que o palco preso solta (escrita pelo abertura.js)
  irPara: null,         // leva a um capítulo da abertura viva (definida pelo abertura.js)
  aoNavegar: null,      // avisado antes de qualquer rolagem feita por clique (o abertura.js segura o encaixe da abertura)
  aoMudar: null,        // chamado quando a seção atual troca (a plaqueta do logotipo usa para dar uma volta)
  atualizar() {
    // a altura da página é lida no máximo 4 vezes por segundo: lida a cada quadro, forçava o navegador a refazer as medidas
    const vh = innerHeight, y = scrollY, agora = performance.now();
    if (agora - alturaLidaEm > 250 || vh !== ultimoH) {
      const h = html.scrollHeight; alturaLidaEm = agora;
      if (h !== alturaDaPagina || vh !== ultimoH) { alturaDaPagina = h; medirTopos(); }
    }
    const max = alturaDaPagina - vh;
    ultimoY = y; ultimoH = vh;
    const b = `scaleX(${max > 0 ? Math.min(1, y / max).toFixed(4) : 0})`;
    if (b !== barraEscrita) barra.style.transform = barraEscrita = b;

    // Posição contínua na lista de seções.
    const vivo = html.classList.contains('tem-3d');
    const naAbertura = vivo && y <= marcador.fimDoPalco + 4;
    let pos;
    if (naAbertura) pos = marcador.posicao;
    else {
      // última seção cujo topo já subiu até 30% da tela (com "meio da tela", uma seção curta no topo perdia a vez
      // para a seguinte); na cena viva, as da abertura não contam: estão sobrepostas
      let k = vivo ? 4 : 0, topoProx = null;
      itens.forEach((el, i) => {
        if (vivo && el.classList.contains('cap')) return;
        const t = topos[i] - y;   // posição guardada: nenhuma leitura de layout por quadro
        if (t <= vh * .3) { k = i; topoProx = null; } else if (topoProx === null) topoProx = t;
      });
      // a lâmina folheia enquanto o topo da próxima seção sobe de 50% para 30% da tela (a marca troca aos 40%)
      pos = k + (topoProx === null ? 0 : limita((vh * .5 - topoProx) / (vh * .2)));
    }
    const atual = Math.round(limita(pos, 0, itens.length - 1));
    const folha = naAbertura ? atual : pos;   // na abertura viva, só a seção atual (a transição do CSS faz a passagem)
    laminas.forEach((l, i) => {
      const d = Math.abs(i - folha);
      // só quando o valor muda: a cada quadro, as 16 lâminas eram reescritas mesmo paradas
      const a = limita(1 - d).toFixed(2), p = limita(1 - d / 5).toFixed(2);
      if (a !== l.a) l.li.style.setProperty('--a', l.a = a);
      if (p !== l.p) l.li.style.setProperty('--p', l.p = p);
      const texto = itens[i].dataset.nome;
      if (texto !== l.texto) l.nome.textContent = l.texto = texto;   // o nome muda quando o idioma muda
    });
    if (atual !== ativo) {
      laminas.forEach((l, i) => (i === atual ? l.link.setAttribute('aria-current', 'true') : l.link.removeAttribute('aria-current')));
      if (ativo !== -1) marcador.aoMudar?.(atual);
      ativo = atual;
    }
    // Cores: claras sobre seção escura. Fora da abertura viva a página está "lendo" (o logotipo se recolhe).
    html.classList.toggle('lendo', !naAbertura);
    html.classList.toggle('marcador-claro', itens[atual].matches('.escuro, .quem'));
    // Logotipo: na leitura, só com a página no início de uma seção (no alto, o respiro vazio dela); senão cobria texto
    if (y !== yAntes || !ultimoLogo) {
      const fora = !naAbertura && !topos.some((t, i) => !(vivo && itens[i].classList.contains('cap')) && Math.abs(y - t) <= 2);
      html.classList.toggle('logo-fora', fora);
      yAntes = y; ultimoLogo = true;
    }
    // Celular: a pílula da abertura tem a largura do nome da seção atual (em inglês há nomes mais longos que a pilha).
    const chave = atual + laminas[atual].texto + naAbertura;
    if (chave !== chaveRot) { chaveRot = chave; nav.style.setProperty('--rot', laminas[atual].nome.parentNode.scrollWidth + 'px'); }
  },
};

// Clique numa camada: vai à seção. No celular, o primeiro toque só abre a folha com os nomes.
nav.addEventListener('click', e => {
  const link = e.target.closest('a');
  if (celular.matches && !nav.classList.contains('aberta')) { e.preventDefault(); nav.classList.add('aberta'); return; }
  if (!link) return;
  e.preventDefault();
  nav.classList.remove('aberta');
  irPara(itens[laminas.findIndex(l => l.link === link)]);
  link.blur();   // fecha o leque depois do clique
  recolher();
});
// Fecha o leque mesmo com o ponteiro ainda em cima dele: a pilha deixa de reagir ao ponteiro (.recolhida) até ele
// sair de cima da pilha estreita. Sem isto o leque continuava aberto por cima do começo das linhas de texto, e o
// clique seguinte (num "Competências", por exemplo) caía num link do leque e levava a página para outra seção.
function recolher() {
  if (celular.matches || nav.classList.contains('recolhida')) return;
  nav.classList.add('recolhida');
  const solta = e => {
    const r = nav.getBoundingClientRect();
    if (e.clientX <= r.right + 8 && e.clientY >= r.top - 8 && e.clientY <= r.bottom + 8) return;
    nav.classList.remove('recolhida');
    removeEventListener('pointermove', solta);
  };
  addEventListener('pointermove', solta);
}
// Vai a uma seção: na abertura viva, à posição de rolagem do capítulo; no resto, rolagem suave nativa.
function irPara(el) {
  marcador.aoNavegar?.();
  if (html.classList.contains('tem-3d') && el.classList.contains('cap') && marcador.irPara) marcador.irPara(itens.indexOf(el));
  else {
    // saindo de dentro da abertura presa o salto é imediato (a rolagem suave disputaria com o encaixe dela);
    // no resto da página, rolagem suave nativa
    const daAbertura = html.classList.contains('tem-3d') && scrollY <= marcador.fimDoPalco + 4;
    el.scrollIntoView({ behavior: reduz.matches || daAbertura ? 'instant' : 'smooth', block: 'start' });
  }
}
// Qualquer link da página que aponte para uma seção (menu do topo, "Ver todos os sistemas") usa o mesmo caminho,
// para funcionar também de dentro da abertura presa.
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]');
  if (!a || nav.contains(a) || a.dataset.acao || a.dataset.lingua) return;
  const alvo = document.getElementById(a.getAttribute('href').slice(1));
  if (!alvo || !itens.includes(alvo)) return;
  e.preventDefault();
  irPara(alvo);
});
addEventListener('click', e => { if (!nav.contains(e.target)) nav.classList.remove('aberta'); });
addEventListener('keydown', e => { if (e.key === 'Escape') { nav.classList.remove('aberta'); if (nav.contains(document.activeElement)) document.activeElement.blur(); } });

html.classList.add('js');
// Uma leitura por quadro, só quando a rolagem ou a altura da janela mudam.
const seMudou = () => { if (scrollY !== ultimoY || innerHeight !== ultimoH) marcador.atualizar(); };
if (window.gsap) gsap.ticker.add(seMudou); else addEventListener('scroll', seMudou, { passive: true });
addEventListener('load', () => marcador.atualizar());
marcador.atualizar();
