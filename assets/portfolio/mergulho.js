// "Abrir o hub": a câmera mergulha na tela do notebook e, no fim do caminho, a página NAVEGA para a demonstração real
// (demo/index.html, ou demo/index.html#/<id> quando o link é de um sistema).
// Veio do estudo efeitos/mergulho do protótipo. Lá o destino era um hub simplificado em HTML desenhado por cima da
// tela; aqui todo "Abrir o hub" é um link de verdade e este arquivo só enfeita o clique simples.
//
// Como a emenda some:
//   1) no começo do caminho a tela do notebook escurece um instante e passa a mostrar uma foto do painel da
//      demonstração (hub_tela.webp em tela larga, hub_tela_cel.webp no celular; com _en quando a página está em inglês);
//   2) a câmera termina exatamente de frente para a tela, na distância em que ela cobre a janela inteira;
//   3) nesse ponto a página grava uma marca em sessionStorage e chama location.assign(href): a demonstração abre
//      no mesmo desenho da foto e, vendo a marca, toca uma entrada curta.
// É o link puro, sem nada disto: sem WebGL, com movimento reduzido, fora da abertura (o notebook não está na tela),
// ou em clique com Ctrl, Shift, Alt, Meta ou botão do meio (abrir em outra aba continua funcionando).
// Um número só comanda tudo: "prog", de 0 (portfólio) a 1 (de frente para a tela).

export const MARCA_DO_MERGULHO = 'plaqueta-mergulho';   // sessionStorage: '1' quando a chegada veio do mergulho

const AQUI = new URL('./', import.meta.url).href;       // as fotos ficam ao lado deste arquivo
const rad = g => g * Math.PI / 180;
const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const cubica = f => (f < .5 ? 4 * f * f * f : 1 - 4 * (1 - f) ** 3); // acelera e freia, bem plana nas pontas
const DIST = 10, CAMPO = 30;                  // câmera do portfólio (as mesmas do abertura.js)
const TROCA_ATE = .1;                         // trecho inicial em que a tela escurece e troca para a foto do hub
const DURACAO = 1.7;                          // segundos do caminho da câmera

const links = () => [...document.querySelectorAll('a[data-acao="abrir-hub"][href]')];

// O navegador já pode ir buscando a demonstração (chamado ao chegar no capítulo 5). Uma vez só.
let previsto = false, aoPrever = null;
export function preverDemo() {
  if (previsto) return;
  const a = links()[0];
  if (!a) return;
  previsto = true;
  const dica = document.createElement('link');
  dica.rel = 'prefetch';
  dica.href = a.href.split('#')[0];
  document.head.append(dica);
  aoPrever?.();
}

// cena = a cena 3D do abertura.js (ou null). opcoes:
//   naAbertura() = o notebook está na tela agora?   pausar() / retomar() = o abertura.js para e volta a desenhar a cena
export function iniciarMergulho(cena, { naAbertura, pausar, retomar }) {
  const html = document.documentElement;
  const reduz = matchMedia('(prefers-reduced-motion: reduce)');
  const F = cena?.ferramentas;   // { THREE, camera, tela, matTela, notebook, desenhar }

  // Página estática: sem capítulo "vivo" para avisar, o quinto capítulo entrando na janela faz as vezes.
  if (!F && 'IntersectionObserver' in window) {
    const ultimo = [...document.querySelectorAll('.cap')].pop();
    if (ultimo) new IntersectionObserver((e, o) => { if (e.some(x => x.isIntersecting)) { o.disconnect(); preverDemo(); } }).observe(ultimo);
  }
  if (!F || !window.gsap) return;   // sem cena: os links são links e nada mais

  const estado = { prog: 0 };
  let andando = false;

  // ── Foto do painel da demonstração e o caminho da câmera até a tela, calculado para a pose atual do notebook
  const fotos = {};   // por idioma e tamanho: { pronta, larga, cel }, porque a foto tem de ter os textos do idioma
  let foto = null, texCel = null, mapaAntes = null;
  let ini, fim, alvo;
  function carregar() {
    const T = F.THREE, afinar = t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    // Só a foto do tamanho e do idioma em uso (tela larga OU celular), em WebP com PNG de reserva.
    const cel = innerWidth < 760, suf = html.lang.startsWith('en') ? '_en' : '', chave = suf + (cel ? '|cel' : '');
    const f = (fotos[chave] ??= { larga: null, cel: null, pronta: null });
    const com = (carregador, nome) => carregador.loadAsync(`${AQUI}${nome}.webp`).catch(() => carregador.loadAsync(`${AQUI}${nome}.png`));
    f.pronta ??= (cel
      ? com(new T.ImageLoader(), `hub_tela_cel${suf}`).then(i => { f.cel = i; })
      : com(new T.TextureLoader(), `hub_tela${suf}`).then(t => { f.larga = afinar(t); })).catch(() => {});
    foto = f;
    return f.pronta;
  }
  function preparar() {
    const T = F.THREE, aspecto = innerWidth / innerHeight;
    const LT = F.tela.geometry.parameters.width, AT = F.tela.geometry.parameters.height;
    ini ??= { pos: new T.Vector3(0, 0, DIST), alvo: new T.Vector3(), cima: new T.Vector3(0, 1, 0) };
    fim = { pos: new T.Vector3(), alvo: new T.Vector3(), cima: new T.Vector3(), quat: new T.Quaternion() };
    alvo = new T.Vector3();
    // No celular a tela (16:10) mostra a foto de celular numa faixa central com a proporção da janela; os lados
    // continuam o que a foto tem na borda esquerda (barra e fundo), esticado.
    texCel?.dispose(); texCel = null;
    const fotoCel = foto.cel;
    if (innerWidth < 760 && fotoCel) {
      const c = document.createElement('canvas');
      c.width = 2880; c.height = 1800;
      const g = c.getContext('2d'), faixa = c.height * aspecto;
      const cheia = fotoCel.width / aspecto, usa = Math.min(fotoCel.height, cheia);   // altura da foto que cabe na janela
      g.fillStyle = '#eef2f7'; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(fotoCel, 0, 0, 1, usa, 0, 0, c.width, c.height * usa / cheia);
      g.drawImage(fotoCel, 0, 0, fotoCel.width, usa, (c.width - faixa) / 2, 0, faixa, c.height * usa / cheia);
      texCel = new T.CanvasTexture(c);
      texCel.colorSpace = T.SRGBColorSpace; texCel.anisotropy = 8;
    }
    // Trecho da tela com a proporção da janela: a tela "cobre" a janela, cortando o que sobra.
    // Janela mais larga que 16:10: usa a largura toda e a parte de CIMA da tela (a barra do hub nunca é cortada).
    // Janela mais estreita: usa a altura toda e a faixa central.
    F.notebook.updateMatrixWorld(true);
    const sh = Math.min(AT, LT / aspecto), cy = (AT - sh) / 2;
    const escala = new T.Vector3();
    fim.alvo.set(0, cy, 0).applyMatrix4(F.tela.matrixWorld);
    F.tela.matrixWorld.decompose(new T.Vector3(), fim.quat, escala);
    fim.cima.set(0, 1, 0).applyQuaternion(fim.quat);
    const recuo = (sh * escala.y / 2) / Math.tan(rad(CAMPO / 2));   // distância em que "sh" ocupa a altura toda
    fim.pos.copy(fim.alvo).add(new T.Vector3(0, 0, recuo).applyQuaternion(fim.quat));
    mapaAntes = F.matTela.map;
  }
  function cameraEm(prog) {
    // O olhar chega à tela antes do corpo: primeiro enquadra, depois entra.
    const olhar = cubica(limita(prog / .6)), c = F.camera;
    c.position.lerpVectors(ini.pos, fim.pos, cubica(prog));
    c.up.lerpVectors(ini.cima, fim.cima, olhar).normalize();
    c.lookAt(alvo.lerpVectors(ini.alvo, fim.alvo, olhar));
    c.updateMatrixWorld(true);
    // A tela escurece, troca para a foto do hub e volta a acender.
    const meio = TROCA_ATE / 2, novo = prog >= meio ? (texCel ?? foto.larga ?? mapaAntes) : mapaAntes;
    if (F.matTela.map !== novo) { F.matTela.map = novo; F.matTela.needsUpdate = true; }
    F.matTela.color.setScalar(limita(Math.abs(prog - meio) / meio));
  }
  function aplicar() {
    html.style.setProperty('--vis', limita(1 - estado.prog * 4).toFixed(3));   // o HTML do portfólio some no primeiro quarto
    cameraEm(estado.prog);
    F.desenhar();
  }
  // Volta tudo ao começo: usado quando a página reaparece vinda do histórico (botão Voltar do navegador).
  function repor() {
    gsap.killTweensOf(estado);
    const estava = andando || estado.prog > 0;
    estado.prog = 0; andando = false;
    html.classList.remove('mergulhando');
    html.style.removeProperty('--vis');
    if (!estava || !ini) return;
    cameraEm(0);
    F.camera.position.copy(ini.pos); F.camera.up.copy(ini.cima); F.camera.lookAt(ini.alvo);
    retomar();   // o abertura.js repõe a tela do capítulo e redesenha
  }

  // Clique simples = botão principal, sem tecla de modificação (os outros abrem aba ou janela: ficam com o navegador).
  const cliqueSimples = ev => ev.button === 0 && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey && !ev.altKey;
  async function abrir(ev) {
    const a = ev.currentTarget;
    if (ev.defaultPrevented || !cliqueSimples(ev) || (a.target && a.target !== '_self')) return;
    if (reduz.matches || !naAbertura()) return;   // link puro
    ev.preventDefault();
    if (andando) return;
    andando = true;
    const destino = a.href;
    try {
      pausar();
      await carregar();
      preparar();
      html.classList.add('mergulhando');
    } catch (erro) { console.warn('Mergulho indisponível, abrindo o link direto.', erro); location.assign(destino); return; }
    gsap.to(estado, { prog: 1, duration: DURACAO, ease: 'none', onUpdate: aplicar,
      onComplete() {
        estado.prog = 1; aplicar();
        try { sessionStorage.setItem(MARCA_DO_MERGULHO, '1'); } catch { /* sem armazenamento: a demonstração abre sem a entrada curta */ }
        location.assign(destino);
      } });
  }

  // A foto do hub só é baixada quando o mergulho fica provável: ponteiro ou foco num link que abre o hub, ou capítulo 5.
  const prever = () => { if (naAbertura() && !reduz.matches) carregar(); };
  aoPrever = prever;
  if (previsto) prever();
  links().forEach(a => {
    a.addEventListener('click', abrir);
    a.addEventListener('pointerenter', prever);
    a.addEventListener('focus', prever);
  });
  // Voltar do navegador com a página guardada em memória: ela reaparece no fim do mergulho; volta ao início.
  addEventListener('pageshow', e => { if (e.persisted) repor(); });
}
