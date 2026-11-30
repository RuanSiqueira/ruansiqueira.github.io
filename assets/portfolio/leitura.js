// Efeitos de rolagem da parte de leitura (GSAP 3 + ScrollTrigger). Veio do estudo efeitos/leitura.
// Princípios:
// - o HTML já nasce visível; é este script que esconde para animar. Sem script ou sem GSAP, nada some;
// - a rolagem é a do navegador (nenhuma biblioteca de rolagem suave);
// - com "movimento reduzido" nada é escondido e nada acompanha a rolagem;
// - contador e barra de progresso são os da página inteira (marcador.js), não daqui.
// O abertura.js chama iniciarLeitura() DEPOIS de prender o palco da abertura, para as medidas contarem com ele.
import { CORTES, LARG_TELA } from './pecas.js';

const TEX = new URL('./tex/', import.meta.url).href;   // as imagens ficam ao lado deste arquivo

// Mini-telas no idioma atual (suf = '' ou '_en'): a imagem inteira e o recorte de cada camada.
// A imagem só é baixada quando a mini-tela está chegando perto da janela. WebP (mais leve), com PNG de reserva.
const perto = 'IntersectionObserver' in window ? new IntersectionObserver(entradas => entradas.forEach(e => {
  if (e.isIntersecting) { perto.unobserve(e.target); mostrarTela(e.target); }
}), { rootMargin: '120% 0px' }) : null;
function mostrarTela(tela) {
  const img = tela.querySelector('img'), base = tela.dataset.base;
  tela.dataset.vista = '1';
  const usar = src => {
    img.src = src;
    tela.style.setProperty('--imagem', `url("${src}")`);   // os recortes (.fatia) usam esta variável como fundo
  };
  img.onerror = () => { img.onerror = null; usar(base + '.png'); };
  usar(base + '.webp');
}
export function texturasDaLeitura(suf) {
  document.querySelectorAll('.leitura .tela[data-tela]').forEach(tela => {
    const base = `${TEX}tela_${tela.dataset.tela}${suf}`;
    if (tela.dataset.base === base) return;
    tela.dataset.base = base;
    if (tela.dataset.vista || !perto) mostrarTela(tela); else perto.observe(tela);
  });
}

export function iniciarLeitura() {
  const leitura = document.querySelector('.leitura');
  if (!leitura || !window.gsap || !window.ScrollTrigger) return; // sem GSAP: a leitura fica parada e legível
  gsap.registerPlugin(ScrollTrigger);

  const raiz = document.documentElement;
  const um = (s, c) => (c || leitura).querySelector(s);
  const todosDe = (s, c) => Array.from((c || leitura).querySelectorAll(s));

  // Cores de fundo das seções claras, lidas ANTES de a classe .anima deixá-las transparentes
  const claras = todosDe('.chamada,.faixa,.todos');
  const cores = claras.map(s => getComputedStyle(s).backgroundColor);
  const quem = um('.quem'), rodape = um('footer'), todos = um('.todos');

  // Rodapé: separa o nome em letras uma vez só (o leitor de tela continua lendo o nome inteiro)
  const nome = um('#t-fim');
  nome.setAttribute('aria-label', nome.textContent.trim());
  todosDe('.pal', nome).forEach(p => {
    p.innerHTML = Array.from(p.textContent).map(c => '<span class="l" aria-hidden="true">' + c + '</span>').join('');
  });
  const letras = todosDe('.l', nome);

  let animando = false, ultimoY = -1, ultimoH = -1, alturaJanela = window.innerHeight;
  // Deslocamento em pixel inteiro da tela. Camada que anda de lado com valor quebrado é redesenhada inteira a cada quadro
  // (o navegador alinha o texto dela ao pixel); com valor inteiro ela só é movida. Medido em 27/11: o trilho de
  // "Todos os sistemas" e as letras gigantes eram redesenhados a cada quadro enquanto andavam.
  const px = gsap.utils.unitize(v => { const d = window.devicePixelRatio || 1; return Math.round(v * d) / d; });
  // O que sobe por máscara anda em porcentagem da própria altura (valor quebrado): will-change só enquanto sobe, para ser
  // movido sem ser redesenhado a cada quadro; no fim ele volta a ser desenhado nítido no lugar.
  // Terminada uma entrada, o estilo em linha que ela deixou (transform e opacity neutros) sai: com ele, cada bloco de texto
  // virava uma camada de composição à parte, por sobreposição, e continuava assim pelo resto da página. Em "Quem sou" e no
  // rodapé o estilo fica (limpar = false): ali o texto passaria a ser desenhado com outra suavização de borda (conferido em
  // foto, 27/11), e a aparência em repouso não muda.
  const limpa = alvos => gsap.set(alvos, { clearProps: 'all' });
  const soDurante = (alvos, limpar = true) => { const liga = v => () => alvos.forEach(a => { a.style.willChange = v; }); return { onStart: liga('transform'), onComplete: limpar ? () => limpa(alvos) : liga(''), onReverseComplete: liga('') }; };

  // Fundo contínuo: a cor vai da seção anterior para a próxima enquanto a divisa sobe de 80% a 20% da tela. A de baixo é
  // a da raiz; a que entra vem num véu fixo atrás do conteúdo, que só muda de opacidade. Posições guardadas: nenhuma
  // leitura de layout nem repintura por quadro.
  const veu = document.createElement('div');
  veu.className = 'veu'; veu.setAttribute('aria-hidden', 'true');
  document.body.prepend(veu);
  const iTodos = claras.indexOf(todos);
  let inicios = [], corAtual = '', veuCor = '', veuOp = '', fundoTodos = '';
  function medirInicios() {
    const y = window.scrollY;
    inicios = claras.map(s => { const c = s.parentElement.classList.contains('pin-spacer') ? s.parentElement : s; return c.getBoundingClientRect().top + y; });
  }
  ScrollTrigger.addEventListener('refresh', () => { medirInicios(); quadro(true); });
  function quadro(forcar) {
    const y = window.scrollY, vh = alturaJanela;
    if (!animando || (!forcar && y === ultimoY && vh === ultimoH)) return;
    ultimoY = y; ultimoH = vh;
    if (!inicios.length) medirInicios();
    let base = 0, entra = -1, t = 0;
    for (let k = 1; k < claras.length; k++) {
      const tk = (vh * 0.8 - (inicios[k] - y)) / (vh * 0.6);
      if (tk <= 0) break;
      if (tk >= 1) { base = k; continue; }
      entra = k; t = tk; break;
    }
    if (cores[base] !== corAtual) document.documentElement.style.backgroundColor = corAtual = cores[base];
    const mistura = entra >= 0 && cores[entra] !== cores[base];
    const cor = mistura ? cores[entra] : '', op = mistura ? t.toFixed(3) : '';
    if (cor !== veuCor) { veu.style.display = cor ? 'block' : ''; veu.style.backgroundColor = veuCor = cor; }
    if (op !== veuOp) veu.style.opacity = veuOp = op;
    // a faixa da margem de "Todos os sistemas" tem a cor do fundo dali
    const f = mistura && (entra === iTodos || base === iTodos) ? gsap.utils.interpolate(cores[base], cores[entra], t) : corAtual;
    if (f !== fundoTodos) todos?.style.setProperty('--fundo', fundoTodos = f);
  }
  addEventListener('scroll', () => quadro(false), { passive: true });
  addEventListener('resize', () => { alturaJanela = window.innerHeight; quadro(true); }, { passive: true });

  // Mini-tela em camadas: corta a imagem real do sistema nas peças da interface (os mesmos cortes do notebook).
  // Cada peça é um recorte da mesma imagem, posicionado no lugar; a imagem inteira fica por baixo, invisível.
  function fatiar(tela) {
    const n = tela.dataset.tela, img = um('img', tela), e = img.offsetWidth / LARG_TELA; // escala do recorte
    tela.classList.add('fatiada');
    // Simplificado em 27/11: as peças vão em 4 camadas de profundidade (de trás para a frente, na ordem dos cortes) e
    // anima-se a camada, não cada peça. Eram até 14 peças animadas uma a uma a cada quadro da rolagem, cada qual uma
    // camada de composição; montada, a mini-tela é a mesma.
    const cortes = CORTES[n];
    const camadas = [0, 1, 2, 3].map(() => { const c = document.createElement('i'); c.className = 'camada'; c.setAttribute('aria-hidden', 'true'); tela.append(c); return c; });
    cortes.forEach(([x, y, w, h], i) => {
      const f = document.createElement('i');
      f.className = 'fatia';
      f.style.cssText = `left:${x * e}px;top:${y * e}px;width:${w * e + .5}px;height:${h * e + .5}px;` +
        `background-position:${-x * e}px ${-y * e}px`;   // a imagem vem da variável --imagem da mini-tela
      camadas[Math.min(3, Math.floor(i / cortes.length * 4))].append(f);
    });
    return camadas.filter(c => c.childElementCount || (c.remove(), false));
  }

  const mm = gsap.matchMedia();
  mm.add({
    larga: '(min-width: 1180px)',
    alta: '(min-height: 620px)',
    move: '(prefers-reduced-motion: no-preference)',
    ponteiro: '(hover: hover) and (pointer: fine)'
  }, ctx => {
    const { larga, alta, move, ponteiro } = ctx.conditions;

    // Movimento reduzido: nada é escondido, nada acompanha a rolagem
    if (!move) {
      animando = false;
      raiz.classList.remove('anima', 'trilho-preso');
      raiz.style.backgroundColor = corAtual = veuCor = veuOp = fundoTodos = '';
      veu.style.display = veu.style.opacity = veu.style.backgroundColor = '';
      todos?.style.removeProperty('--fundo');
      return;
    }
    animando = true;
    raiz.classList.add('anima');
    const preso = larga && alta;
    raiz.classList.toggle('trilho-preso', preso);

    // ---------- Chamada: título por máscara quando a seção entra ----------
    const chamada = um('.chamada');
    const linhas = todosDe('.mascara>span', chamada);
    gsap.from(linhas, { yPercent: 115, duration: 1.1, stagger: 0.12, ease: 'expo.out', ...soDurante(linhas), scrollTrigger: { trigger: chamada, start: 'top 70%' } });
    const caixaSerifa = todosDe('.caixa,.serifa', chamada);
    gsap.from(caixaSerifa, { y: 24, opacity: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out', modifiers: { y: px }, onComplete: () => limpa(caixaSerifa), scrollTrigger: { trigger: chamada, start: 'top 60%' } });

    // ---------- Faixas dos 5 principais ----------
    const movimentos = [];   // de cada faixa: põe ou tira a classe .mexe conforme o ponto da linha do tempo
    todosDe('.faixa').forEach(faixa => {
      const lado = faixa.classList.contains('inv') ? -1 : 1;   // 1 = vitrine à direita
      const vitrine = um('.vitrine', faixa), num = um('.num', faixa), disco = um('.disco', faixa), tela = um('.tela', faixa);
      const texto = um(':scope > div:not(.vitrine)', faixa);
      const fatias = fatiar(tela), inteira = um('img', tela);
      // Faixa inteira fora da tela (com uma janela de folga): a vitrine sai da pintura e as camadas dela (número, disco,
      // mini-tela e as camadas da mini-tela) saem da composição; eram umas dez por faixa, refeitas a cada quadro em qualquer
      // ponto da página. A imagem da mini-tela continua visível para o leitor de tela (o texto alternativo); fora da tela
      // ela está transparente (a linha do tempo da faixa está no começo ou no fim).
      const mostrar = s => { vitrine.style.visibility = s.isActive ? '' : 'hidden'; inteira.style.visibility = s.isActive ? '' : 'visible'; };
      ScrollTrigger.create({ trigger: faixa, start: () => 'top bottom+=' + window.innerHeight, end: () => 'bottom top-=' + window.innerHeight, onToggle: mostrar, onRefresh: mostrar });

      // texto: o título abre por máscara e as linhas sobem uma depois da outra (toca uma vez, não segue a rolagem)
      const doTexto = [um('.cab', texto), um('h3', texto), ...todosDe(':scope > .serifa, .sabe div, .acoes', texto)];
      const tlTexto = gsap.timeline({ onComplete: () => limpa(doTexto), scrollTrigger: { trigger: texto, start: 'top 80%' } });
      tlTexto.from(um('.cab', texto), { opacity: 0, x: -20, duration: 0.5, ease: 'power2.out', modifiers: { x: px } })
        .fromTo(um('h3', texto), { clipPath: 'inset(0% 0% 100% 0%)', yPercent: 30 }, { clipPath: 'inset(-25% 0% -25% 0%)', yPercent: 0, duration: 0.9, ease: 'expo.out' }, 0.05)
        .from(todosDe(':scope > .serifa, .sabe div, .acoes', texto), { y: 30, opacity: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out', modifiers: { y: px } }, 0.25);

      // linha do tempo ligada à rolagem. Na tela larga cobre a faixa inteira (a vitrine fica presa no meio pelo CSS);
      // no celular cobre só a passagem da vitrine e os números são menores (versão simplificada).
      const f = larga ? 1 : 0.45;   // intensidade
      // Enquanto a vitrine entra e sai (fora da parada no meio), número, disco, mini-tela e camadas ganham will-change:
      // o navegador só move e gira o que já desenhou, em vez de redesenhar a cada quadro (escala e deslocamento quebrado).
      // Na parada o will-change sai e tudo é desenhado de novo na medida certa: em repouso, nítido como sempre.
      let emMovimento = () => {};
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: larga
          ? { trigger: faixa, start: 'top 85%', end: 'bottom 15%', scrub: 0.5, onToggle: () => emMovimento() }
          : { trigger: vitrine, start: 'top 95%', end: 'bottom 5%', scrub: 0.4, onToggle: () => emMovimento() }
      });
      // tempos (de 0 a 10): entrada até 4, parada no meio, saída a partir de 6.3
      // número gigante entra deslizando de fora e depois sobe devagar (paralaxe)
      tl.fromTo(num, { xPercent: 70 * lado, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 3.6, ease: 'power3.out' }, 0)
        .to(num, { yPercent: -14 * f, xPercent: -6 * lado, duration: 6.4 }, 3.6);
      // disco cresce e muda de posição: nasce pequeno embaixo, do lado do texto, e termina grande em cima
      tl.fromTo(disco, { scale: 0.28, x: -330 * lado * f, y: 300 * f }, { scale: 1, x: 0, y: 0, duration: 4, ease: 'power2.out' }, 0)
        .to(disco, { scale: 1.3, x: 70 * lado * f, y: -150 * f, duration: 6 }, 4);
      // mini-tela chega inclinada em perspectiva e endireita ao centralizar; na saída inclina para o outro lado
      tl.fromTo(tela, { rotationY: -44 * lado * f, rotationX: 18, z: -280 * f, y: 110 * f },
        { rotationY: 0, rotationX: 0, z: 0, y: 0, duration: 4, ease: 'power2.out' }, 0)
        .to(tela, { rotationY: 38 * lado * f, rotationX: -15, z: -160 * f, duration: 3.7, ease: 'power2.in' }, 6.3);
      // a imagem inteira só aparece enquanto a tela está montada e parada: assim não sobra fresta entre as peças
      tl.fromTo(inteira, { opacity: 0 }, { opacity: 1, duration: .5 }, 3.9).to(inteira, { opacity: 0, duration: .3 }, 6.2);
      // montagem em camadas: cada peça vem de uma profundidade (as de baixo, de mais perto) e se junta;
      // na saída elas se separam de novo
      emMovimento = () => vitrine.classList.toggle('mexe', tl.scrollTrigger.isActive && (tl.time() < 3.95 || tl.time() > 6.25));
      tl.call(emMovimento, null, 3.95).call(emMovimento, null, 6.25);
      movimentos.push(() => emMovimento());
      fatias.forEach((el, i) => {
        const c = fatias.length > 1 ? i / (fatias.length - 1) * 3 : 0;   // camada, de 0 (fundo) a 3 (frente)
        tl.fromTo(el, { z: (170 + c * 150) * f, x: 46 * lado * (c + 1) * f, y: (i % 2 ? 50 : -36) * f, opacity: 0 },
          { z: 0, x: 0, y: 0, opacity: 1, duration: 2.1, ease: 'power3.out' }, 0.7 + c * 0.36);
        tl.to(el, { z: (90 + c * 125) * f, x: -22 * lado * c * f, duration: 3.2, ease: 'power2.in' }, 6.5);
      });
    });
    // Parada a rolagem, nenhuma vitrine fica "em movimento": sem will-change, número, disco e mini-tela são redesenhados na
    // medida certa (nítidos) onde quer que a linha do tempo tenha parado. No celular a página costuma parar com a mini-tela
    // ainda saindo, e ela ficava desenhada na medida de quando começou a se mexer (um pouco borrada). Volta a rolar: cada
    // faixa decide de novo.
    const pararMexe = () => todosDe('.vitrine.mexe').forEach(v => v.classList.remove('mexe'));
    const voltarMexe = () => movimentos.forEach(f => f());
    ScrollTrigger.addEventListener('scrollEnd', pararMexe);
    ScrollTrigger.addEventListener('scrollStart', voltarMexe);

    // ---------- Todos os sistemas ----------
    const trilho = um('.trilho'), gigante = um('.gigante');
    const grupos = todosDe('.grupo', trilho);
    const linhasTodos = todosDe('.abre .mascara>span', trilho);
    gsap.from(linhasTodos, { yPercent: 115, duration: 1, stagger: 0.12, ease: 'expo.out', ...soDurante(linhasTodos), scrollTrigger: { trigger: todos, start: 'top 60%' } });
    if (preso) {
      const sobra = () => Math.max(0, trilho.offsetWidth - window.innerWidth);   // quanto o trilho passa da tela
      // letras gigantes: atravessam a seção inteira mais rápido que as colunas (da entrada até a saída da seção)
      gsap.fromTo(gigante, { x: () => window.innerWidth * 0.45 }, {
        x: () => -(gigante.offsetWidth - window.innerWidth * 0.6), ease: 'none', modifiers: { x: px },
        scrollTrigger: { trigger: todos, start: 'top bottom', end: () => '+=' + (sobra() + window.innerHeight * 2), scrub: 0.3, invalidateOnRefresh: true }
      });
      // a seção fica presa e a rolagem vertical empurra o trilho para o lado, na mesma medida (só transform).
      // A margem esquerda é do navegador lateral: cada coluna esmaece ao chegar nela e some antes de entrar,
      // em vez de passar por baixo das camadas e sair cortada pela borda da janela.
      // Simplificado em 27/11: a posição de cada coluna era lida do layout (getBoundingClientRect) a cada quadro. Agora
      // ela é medida uma vez (e a cada refresh) e somada ao deslocamento do trilho; a opacidade só é escrita quando muda,
      // e a coluna que está esmaecendo ganha camada própria (will-change) só enquanto esmaece: esmaecer não redesenha nada.
      const colunas = [um('.abre', trilho), ...grupos], esquerdas = [], vistas = [];
      const medirColunas = () => colunas.forEach((c, i) => { esquerdas[i] = c.offsetLeft; vistas[i] = -1; });
      const sumirNaMargem = () => {
        const x = gsap.getProperty(trilho, 'x');
        colunas.forEach((c, i) => {
          const o = Math.round(Math.min(1, Math.max(0, (esquerdas[i] + x - 72) / 48)) * 1000) / 1000;
          if (o === vistas[i]) return;
          vistas[i] = o;
          c.style.opacity = o < 1 ? o : '';
          c.style.visibility = o <= 0 ? 'hidden' : '';
          c.style.willChange = o > 0 && o < 1 ? 'opacity' : '';
        });
      };
      const anda = gsap.to(trilho, {
        x: () => -sobra(), ease: 'none', modifiers: { x: px }, onUpdate: sumirNaMargem,
        scrollTrigger: { trigger: todos, start: 'top top', end: () => '+=' + sobra(), pin: true, scrub: 0.2, invalidateOnRefresh: true, anticipatePin: 1,
          onRefresh: () => { medirColunas(); sumirNaMargem(); } }
      });
      medirColunas(); sumirNaMargem();
      // os nomes de cada coluna sobem quando a coluna aparece (as que já nascem na tela seguem a entrada da seção)
      grupos.forEach(g => {
        const jaNaTela = g.offsetLeft < window.innerWidth * 0.85;
        const nomes = todosDe('h3, li', g);
        gsap.from(nomes, {
          y: 44, opacity: 0, duration: 0.7, stagger: 0.06, ease: 'power3.out', modifiers: { y: px }, onComplete: () => limpa(nomes),
          scrollTrigger: jaNaTela
            ? { trigger: todos, start: 'top 45%' }
            : { trigger: g, containerAnimation: anda, start: 'left 90%', toggleActions: 'play none none reverse' }
        });
      });
    } else {
      // celular e telas baixas: colunas empilhadas; só as letras gigantes andam de lado e os nomes sobem ao entrar
      gsap.fromTo(gigante, { x: () => window.innerWidth * 0.5 }, {
        x: () => -(gigante.offsetWidth - window.innerWidth * 0.5), ease: 'none', modifiers: { x: px },
        scrollTrigger: { trigger: todos, start: 'top bottom', end: 'bottom top', scrub: 0.5, invalidateOnRefresh: true }
      });
      grupos.forEach(g => { const nomes = todosDe('li', g); gsap.from(nomes, { y: 26, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out', modifiers: { y: px }, onComplete: () => limpa(nomes), scrollTrigger: { trigger: g, start: 'top 85%' } }); });
    }

    // as letras gigantes (enfeite) saem da pintura com a seção inteira longe da tela (uma janela de folga)
    const verGigante = s => { gigante.style.visibility = s.isActive ? '' : 'hidden'; };
    const caixaTodos = todos.parentElement.classList.contains('pin-spacer') ? todos.parentElement : todos;   // presa, vale a caixa do espaço reservado
    ScrollTrigger.create({ trigger: caixaTodos, start: () => 'top bottom+=' + window.innerHeight, end: () => 'bottom top-=' + window.innerHeight, onToggle: verGigante, onRefresh: verGigante });

    // ---------- Quem sou ----------
    // A seção começa com um trecho de cor em transição (CSS); o texto só entra quando o fundo já escureceu.
    const cima = um('.cima', quem);
    gsap.timeline({ scrollTrigger: { trigger: cima, start: 'top 78%', toggleActions: 'play none none reverse' } })
      .from(um('.caixa', cima), { opacity: 0, duration: 0.5 })
      .from(todosDe('.mascara>span', quem), { yPercent: 115, duration: 1.1, stagger: 0.16, ease: 'expo.out', ...soDurante(todosDe('.mascara>span', quem), false) }, 0)   // título, linha a linha
      .from(todosDe('.texto p', quem), { y: 30, opacity: 0, duration: 0.8, stagger: 0.14, ease: 'power3.out', modifiers: { y: px } }, 0.3);
    // a linha da trajetória se desenha com a rolagem e cada passo acende quando ela chega nele
    const passos = todosDe('.passos li', quem);
    const acende = p => passos.forEach((li, i) => li.classList.toggle('aceso', p >= (i + 0.1) / passos.length));
    gsap.fromTo(um('.fio', quem), larga ? { scaleX: 0 } : { scaleY: 0 }, {
      scaleX: 1, scaleY: 1, ease: 'none',
      scrollTrigger: {
        trigger: um('.trajeto', quem), start: 'top 82%', end: larga ? 'top 40%' : 'bottom 62%', scrub: 0.4,
        onUpdate: s => acende(s.progress), onRefresh: s => acende(s.progress)
      }
    });

    // ---------- Rodapé ----------
    gsap.timeline({ scrollTrigger: { trigger: rodape, start: 'top 72%', toggleActions: 'play none none reverse' } })
      .from(letras, { yPercent: 118, duration: 1.1, stagger: 0.05, ease: 'expo.out', ...soDurante(letras, false) })   // cada letra sobe de baixo, com atraso
      .from(todosDe('.fim > *', rodape), { y: 24, opacity: 0, duration: 0.7, stagger: 0.1, ease: 'power3.out', modifiers: { y: px } }, 0.5);

    // reação ao ponteiro: as letras perto do cursor levantam e esticam um pouco
    let mexe, solta, entra;
    if (larga && ponteiro) {
      const sobeY = letras.map(l => gsap.quickTo(l, 'y', { duration: 0.5, ease: 'power3.out' }));
      const estica = letras.map(l => gsap.quickTo(l, 'scaleY', { duration: 0.5, ease: 'power3.out' }));
      // uma conta por quadro no máximo, e só com o ponteiro mexendo de lado (a rolagem com o ponteiro parado em cima
      // do nome disparava isto a cada evento); corpo da letra e centros medidos uma vez por entrada do ponteiro
      let corpo = 0, centros = [], xPonteiro = -1, xFeito = -1, pedido = 0;
      const medirLetras = () => { corpo = parseFloat(getComputedStyle(nome).fontSize); centros = letras.map(l => { const r = l.getBoundingClientRect(); return r.left + r.width / 2; }); };
      rodape.addEventListener('pointerenter', entra = medirLetras, { passive: true });
      mexe = e => {
        xPonteiro = e.clientX;
        if (pedido || Math.abs(xPonteiro - xFeito) < 2) return;
        pedido = requestAnimationFrame(() => {
          pedido = 0; xFeito = xPonteiro;
          if (!centros.length) medirLetras();
          letras.forEach((l, i) => {
            const d = (xPonteiro - centros[i]) / (corpo * 0.75);
            const perto = Math.exp(-d * d);   // 1 em cima da letra, cai a zero dos lados
            sobeY[i](-corpo * 0.055 * perto);
            estica[i](1 + 0.11 * perto);
          });
        });
      };
      solta = () => letras.forEach((l, i) => { sobeY[i](0); estica[i](1); });
      rodape.addEventListener('pointermove', mexe, { passive: true });
      rodape.addEventListener('pointerleave', solta, { passive: true });
    }

    quadro(true);
    return () => {   // ao trocar de tamanho de tela ou de preferência, o GSAP desfaz as animações; aqui sai o resto
      if (mexe) { rodape.removeEventListener('pointermove', mexe); rodape.removeEventListener('pointerleave', solta); rodape.removeEventListener('pointerenter', entra); }
      passos.forEach(li => li.classList.remove('aceso'));
      todosDe('.camada').forEach(c => c.remove());
      todosDe('.tela').forEach(t => t.classList.remove('fatiada'));
      ScrollTrigger.removeEventListener('scrollEnd', pararMexe);
      ScrollTrigger.removeEventListener('scrollStart', voltarMexe);
      todosDe('.vitrine').forEach(v => { v.classList.remove('mexe'); v.style.visibility = ''; });
      todosDe('.tela img').forEach(i => { i.style.visibility = ''; });
      todosDe('.mascara>span, .l').forEach(el => { el.style.willChange = ''; });
      todosDe('.abre, .grupo').forEach(c => { c.style.opacity = c.style.visibility = c.style.willChange = ''; });
      gigante.style.visibility = '';
    };
  });

  // Tudo que muda a altura da página pede nova medição
  todosDe('details').forEach(d => d.addEventListener('toggle', () => ScrollTrigger.refresh()));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => { ScrollTrigger.refresh(); quadro(true); });
}
