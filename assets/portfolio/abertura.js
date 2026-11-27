// Abertura do portfólio: notebook 3D, a palavra "HUB" em letras 3D de cenário e o logotipo em plaqueta 3D,
// guiados pela rolagem. O HTML já traz os cinco capítulos em português; este arquivo só anima.
// O inglês de toda a página mora no dicionário do idiomas.js.
// Sem build. Dependências em tempo de execução: three.js 0.185.0 e GSAP 3.15.1, locais em assets/vendor.
// Era o abertura.js do protótipo aprovado. O contrato com o index.html está no LEIAME.md desta pasta.
// Ordem do arquivo: 1) dados dos capítulos  2) HTML e idioma  3) cena 3D  4) logotipo 3D  5) modos.
// Arquivos vizinhos: pecas.js (cortes das telas), marcador.js (contador e barra da página), leitura.js (parte de
// leitura), mergulho.js ("Abrir o hub": leva à demonstração) e objetos.js (os cinco objetos 3D dos sistemas).
import { CORTES, LARG_TELA, ALT_TELA } from './pecas.js';
import { idioma, t } from './idiomas.js';
import { marcador } from './marcador.js';
import { iniciarLeitura, texturasDaLeitura } from './leitura.js';
import { iniciarMergulho, preverDemo } from './mergulho.js';

// As imagens ficam ao lado deste arquivo: o endereço não depende de onde a página está.
const TEX = new URL('./tex/', import.meta.url).href;
const AQUI = new URL('./', import.meta.url).href;

// ───────────────────────── 1. DADOS DOS CAPÍTULOS ─────────────────────────
// Para ajustar um capítulo, mexa só aqui. O texto em português mora no index.html e o inglês no idiomas.js.
//
// Cada capítulo tem uma ou mais PARADAS da rolagem (campo "cena"). Cada parada diz:
//   em   = ponto da rolagem presa, de 0 a 1, onde a página encaixa
//   tela = número da textura mostrada no notebook (tex/tela_N.png e tex/tela_N_en.png)
//   desk / cel = pose da cena em tela larga e no celular
//
// Notebook, nb(x, y, rx, ry, s, aberto):
//   x      = fração da meia largura visível (-1 borda esquerda, 0 centro, 1 borda direita)
//   y      = unidades de cena; a tela inteira tem 5,36 de altura (y de -2,68 a 2,68)
//   rx, ry = radianos; s = escala; aberto = ângulo da tampa em graus (0 fechada)
//
// Palavra de cenário, hub(dx, dy, s, z, esp, rz): fica presa ao notebook e acompanha o movimento dele.
//   dx, dy = onde fica a borda direita do H, na linha de base, a partir do centro do notebook
//            (unidades de cena, medidas como se a letra estivesse no plano do notebook)
//   s      = altura aparente das letras; esp = espaço entre letras (fração da altura); rz = inclinação
//   z      = profundidade de cada letra [H, U, B] em relação ao notebook: negativa = atrás.
//            O tamanho é compensado, então as três letras parecem iguais mesmo em profundidades diferentes.
const VOLTA = Math.PI * 2;
const ATRAS = [-2.6, -2.6, -2.6];
const H_NA_FRENTE = [-1.0, -2.6, -2.6]; // o H passa na frente da borda da tampa; U e B ficam atrás
const nb = (x, y, rx, ry, s, aberto, z = 0, rz = 0) => ({ x, y, z, rx, ry, rz, s, aberto });
const hub = (dx, dy, s, z = ATRAS, esp = .36, rz = 0) => ({ dx, dy, s, esp, rz, z });

const CAPITULOS = [
  { // 01: notebook à direita, virado para o texto; HUB enorme atrás, B sangrando pela direita
    letras: '#E6E0CC',
    cena: [{
      em: 0, tela: 1,
      desk: { nb: nb(.44, -1.2, .38, -.28, 1, 108), hub: hub(-1.19, 1.18, 2.05, H_NA_FRENTE) },
      cel: { nb: nb(.08, .25, .38, -.28, .5, 108), hub: hub(-.52, .64, 1.15, ATRAS, .1) },   // no celular o H na frente da tampa parecia falha de desenho
    }],
  },
  { // 02: uma volta inteira e desliza para a esquerda; HUB legível à direita da tampa
    letras: '#E6E0CC',
    cena: [{
      em: .25, tela: 2,
      desk: { nb: nb(-.42, -1.0, .32, .34 + VOLTA, 1.05, 104), hub: hub(2.04, .98, 2.05, ATRAS, .12) },
      cel: { nb: nb(-.05, .25, .32, .3 + VOLTA, .5, 104), hub: hub(-.26, .97, .95, ATRAS, .1) },
    }],
  },
  { // 03 (escuro): notebook de frente, maior, visto de cima; HUB menor, no alto à esquerda, acima do título
    letras: '#6D7A58',
    cena: [{
      em: .5, tela: 3,
      desk: { nb: nb(.36, -1.3, .55, VOLTA, 1.25, 108), hub: hub(-4.41, 1.51, 1.7, ATRAS, .1) },
      cel: { nb: nb(0, .1, .6, VOLTA, .55, 108), hub: hub(-.33, 1.14, .9, ATRAS, .1) },
    }],
  },
  { // 04: notebook menor à esquerda, visto mais de lado; a tela troca três vezes; HUB inclinado, saindo de trás da tampa
    letras: '#E6E0CC',
    sistemas: ['RH · Gestão de Pessoas', 'BI de Vendas', 'AUTO CRM'],   // nome mostrado ao lado do notebook em cada troca de tela
    cena: [.55, .43, .31].map((ry, i) => ({
      em: .625 + i * .125, tela: 4 + i,
      desk: { nb: nb(-.42, -.8, .18, ry + VOLTA, .95, 100), hub: hub(1.62, .86, 2.0, ATRAS, .12, -.06) },
      cel: { nb: nb(-.04, .25, .2, ry - .05 + VOLTA, .5, 100), hub: hub(-.26, .97, .95, ATRAS, .1, .05) },
    })),
  },
  { // 05 (interativo): outra volta; notebook à direita, quase de frente; HUB compacto logo acima da tampa
    letras: '#E6E0CC',
    cena: [{
      em: 1, tela: 2,
      desk: { nb: nb(.42, -1.25, .3, -.2 + 2 * VOLTA, 1.1, 108), hub: hub(-.54, 2.01, 1.3, ATRAS, .15) },
      cel: { nb: nb(.02, .62, .3, -.2 + 2 * VOLTA, .42, 108), hub: hub(-.31, .72, .8, ATRAS, .1) },
    }],
  },
];
const N = CAPITULOS.length;
// Paradas em sequência, cada uma sabendo de que capítulo é e qual a sua ordem dentro dele.
const PARADAS = CAPITULOS.flatMap((c, cap) => c.cena.map((p, passo) => ({ ...p, cap, passo })));
const ALTURAS_DE_ROLAGEM = 5;  // quanto se rola, em alturas de tela, para atravessar o palco preso

// ───────────────────────── utilidades ─────────────────────────
const rad = g => g * Math.PI / 180;
const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const suave = f => (f < .5 ? 2 * f * f : 1 - 2 * (1 - f) * (1 - f)); // acelera e freia
// Mistura duas poses (objetos ou listas de números, com o mesmo formato) na fração f.
const mistura = (a, b, f) => (typeof a === 'number'
  ? a + (b - a) * f
  : Object.fromEntries(Object.keys(a).map(k => [k, mistura(a[k], b[k], f)])));

// ───────────────────────── 2. HTML E IDIOMA ─────────────────────────
const html = document.documentElement;
const palco = document.getElementById('palco');
const cartao = document.querySelector('.logotipo');
// Peças de cada capítulo já escritas no HTML.
const caps = [...document.querySelectorAll('.cap')].map(s => {
  const q = sel => s.querySelector(sel);
  return { secao: s, fundo: q('.fundo'), bloco: q('.bloco'), img: q('.estatica'), titulo: q('.titulo') };
});
const indicador = { caixa: document.querySelector('.indicador'), nome: document.querySelector('.sistema'), pontos: [...document.querySelectorAll('.pontos i')] };
const pilulas = [...document.querySelectorAll('.pilula')];
const controles = document.querySelector('.controles');
const botaoGiro = document.querySelector('.giro');

// Idioma: a troca de textos é do idiomas.js; aqui fica só o sufixo dos arquivos de textura (tela_N_en.png).
const sufixo = () => idioma.sufixo;
idioma.aoTraduzirFichas = () => window.ScrollTrigger?.refresh();   // os textos das fichas chegam depois e mudam de tamanho
idioma.aplicar();        // aplica o idioma inicial (da URL ou o que ficou salvo) antes de montar a cena
marcador.atualizar();

// Título longo demais para o espaço (acontece no inglês): diminui a letra até caber numa linha.
function ajustarTitulos() {
  const margem = document.querySelector('.topo').offsetLeft;
  caps.forEach(c => {
    const t = c.titulo;
    t.style.fontSize = '';
    const cabe = html.classList.contains('tem-3d') ? palco.clientWidth - t.getBoundingClientRect().left - margem : c.bloco.clientWidth;
    if (t.scrollWidth > cabe) t.style.fontSize = parseFloat(getComputedStyle(t).fontSize) * cabe / t.scrollWidth + 'px';
  });
}

// ───────────────────────── 3. CENA 3D ─────────────────────────
// Medidas do notebook em unidades de cena.
const L = 3.2, D = 2.15, ESP_BASE = .085, A = 2.1, ESP_TAMPA = .05, RAIO = .14;
const DIST = 10, CAMPO = 30;                                // câmera
const MEIA_ALTURA = Math.tan(rad(CAMPO / 2)) * DIST;        // 2,68
const PROF_LETRA = .22;                                     // extrusão das letras de cenário (fração da altura)

async function montarCena(canvas) {
  const [THREE, { FontLoader }, { TextGeometry }, { RoomEnvironment }, { default: dadosFonte }] = await Promise.all([
    import('three'),
    import('three/addons/loaders/FontLoader.js'),
    import('three/addons/geometries/TextGeometry.js'),
    import('three/addons/environments/RoomEnvironment.js'),
    import('./nome_fonte.js'),
  ]);

  const render = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true }); // fundo transparente: o degradê é CSS
  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(CAMPO, 1, .3, 60);   // plano próximo curto: no mergulho a câmera chega bem perto da tela
  camera.position.z = DIST;
  // Tudo o que é da abertura (notebook e letras) fica neste grupo: quando o palco solta e sobe com a rolagem,
  // o grupo sobe junto (o canvas é fixo na janela) e some quando o palco sai da tela.
  const abertura = new THREE.Group();
  cena.add(abertura);

  // Luz: uma ambiente e uma direcional para tudo. Na face de frente das letras elas somam pi
  // (2,0 + 1,4 x 0,81), então a cor sai exata (por exemplo #E6E0CC) e as laterais ficam mais escuras.
  // O ambiente de estúdio gerado em código entra só nos materiais do notebook (reflexo suave no grafite);
  // se fosse da cena inteira, clarearia as letras até o branco.
  const pmrem = new THREE.PMREMGenerator(render);
  const estudio = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  pmrem.dispose();
  cena.add(new THREE.AmbientLight(0xffffff, 2.0));
  const sol = new THREE.DirectionalLight(0xffffff, 1.4);
  sol.position.set(-3, 5, 8);
  cena.add(sol);
  // Sombra real só para os objetos 3D dos sistemas (os únicos que projetam e recebem); notebook e letras não entram.
  render.shadowMap.enabled = true;
  render.shadowMap.type = THREE.PCFShadowMap;
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -6.5, right: 6.5, top: 5, bottom: -5, near: 1, far: 30 });
  sol.shadow.camera.updateProjectionMatrix();
  sol.shadow.bias = -.0005;
  sol.shadow.normalBias = .012;
  sol.shadow.radius = 3;

  // Retângulo de cantos arredondados (contorno) e placa com espessura e quina suavizada.
  const contorno = (l, a, r) => {
    const w = l / 2, h = a / 2, f = new THREE.Shape();
    f.moveTo(-w + r, -h); f.lineTo(w - r, -h); f.quadraticCurveTo(w, -h, w, -h + r);
    f.lineTo(w, h - r); f.quadraticCurveTo(w, h, w - r, h);
    f.lineTo(-w + r, h); f.quadraticCurveTo(-w, h, -w, h - r);
    f.lineTo(-w, -h + r); f.quadraticCurveTo(-w, -h, -w + r, -h);
    return f;
  };
  const placa = (l, a, esp, r) => { // face da frente em z = 0, espessura para trás
    const q = .012;
    const g = new THREE.ExtrudeGeometry(contorno(l - 2 * q, a - 2 * q, r - q),
      { depth: esp - 2 * q, bevelEnabled: true, bevelThickness: q, bevelSize: q, bevelSegments: 3, curveSegments: 10 });
    return g.translate(0, 0, q - esp);
  };

  // Texto extrudado: origem na linha de base, à esquerda; "altura" é a altura da maiúscula.
  const fonte = new FontLoader().parse(dadosFonte);
  const UM = dadosFonte.resolution / dadosFonte.alturaMaiuscula;                     // tamanho que dá maiúscula = 1
  const avanco = t => [...t].reduce((s, ch) => s + dadosFonte.glyphs[ch].ha, 0) / dadosFonte.alturaMaiuscula;
  const texto3d = (t, altura, prof) => new TextGeometry(t, { font: fonte, size: UM * altura, depth: prof, curveSegments: 8 });

  const brilho = { envMap: estudio, envMapIntensity: .55 };
  const grafite = new THREE.MeshStandardMaterial({ color: 0x3a3d42, metalness: .6, roughness: .48, ...brilho });
  const preto = new THREE.MeshStandardMaterial({ color: 0x08090a, metalness: .2, roughness: .35, ...brilho });

  // ── Notebook: "notebook" recebe a pose; a origem fica no centro da base, para o giro parecer natural.
  const notebook = new THREE.Group();
  abertura.add(notebook);

  const base = new THREE.Mesh(placa(L, D, ESP_BASE, RAIO).rotateX(-Math.PI / 2), grafite); // tampo em y = 0
  notebook.add(base);

  // Teclado e trackpad: desenhados num canvas, aplicados sobre o tampo (0 KB de imagem).
  const tampo = new THREE.Mesh(new THREE.PlaneGeometry(L, D).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ map: texturaTeclado(THREE), transparent: true, depthWrite: false, metalness: .3, roughness: .6, ...brilho }));
  tampo.position.y = .002;
  notebook.add(tampo);

  // Sombra de contato: mancha suave presa embaixo da base.
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(L * 2, D * 2).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: texturaSombra(THREE), transparent: true, depthWrite: false, opacity: .62 }));
  sombra.position.set(.06, -ESP_BASE - .03, .1);
  notebook.add(sombra);

  // Dobradiça de verdade: o grupo "tampa" gira no eixo x, na borda de trás da base.
  const tampa = new THREE.Group();
  tampa.position.set(0, .014, -D / 2 + .03);
  notebook.add(tampa);
  const eixo = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, L * .72, 16).rotateZ(Math.PI / 2), preto);
  eixo.position.copy(tampa.position);
  notebook.add(eixo);

  tampa.add(new THREE.Mesh(placa(L, A, ESP_TAMPA, RAIO).translate(0, A / 2, 0), grafite));
  const moldura = new THREE.Mesh(new THREE.ShapeGeometry(contorno(L - .04, A - .04, RAIO - .02), 10), preto);
  moldura.position.set(0, A / 2, .0015);
  tampa.add(moldura);

  // Costas da tampa: monograma RS discreto, em grafite polido (aparece quando o notebook gira).
  const selo = new THREE.Mesh(texto3d('RS', .46, .008).center().rotateY(Math.PI),
    new THREE.MeshStandardMaterial({ color: 0x23262a, metalness: .85, roughness: .25, envMap: estudio, envMapIntensity: .9 }));
  selo.position.set(0, A / 2, -ESP_TAMPA - .003);
  tampa.add(selo);

  // Tela: textura trocada pela rolagem, sem luz nem mapa de tons (cores exatas da interface).
  const LT = L - .16, AT = LT / 1.6;
  const matTela = new THREE.MeshBasicMaterial({ color: 0x101214, toneMapped: false });
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(LT, AT), matTela);
  tela.position.set(0, A - .08 - AT / 2, .003);
  tampa.add(tela);

  // Texturas das telas, por nome de arquivo (tela_N ou tela_N_en). Cada uma é baixada só quando vai ser usada
  // (a atual e a seguinte) e uma vez só. Tenta WebP, que pesa menos; se o arquivo não existir, a mesma imagem em PNG.
  const carregador = new THREE.TextureLoader();
  const texturas = {}, pedidos = {};
  let aoChegarTela = null;   // avisa quem desenha que uma textura pedida chegou
  function pedirTela(n, suf) {
    const nome = `tela_${n}${suf}`;
    return (pedidos[nome] ??= carregador.loadAsync(`${TEX}${nome}.webp`).catch(() => carregador.loadAsync(`${TEX}${nome}.png`)).then(t => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = render.capabilities.getMaxAnisotropy();
      texturas[nome] = t;
      aoChegarTela?.();
    }));
  }
  const carregarTelas = (suf, lista) => Promise.all(lista.map(n => pedirTela(n, suf)));

  // ── Peças da tela: nas trocas dentro do capítulo 4 e nas pílulas do capítulo 5, a tela atual se desmonta nas peças
  // da própria interface (cortes do pecas.js), que se soltam do visor para a frente e somem; só então as peças da
  // próxima tela chegam de costas (verso creme), viram e pousam. As que saem e as que chegam nunca se sobrepõem.
  // Veio do estudo efeitos/desmontar (variante B). Cada tela tem o seu jogo de peças, criado no primeiro uso.
  // Atrás das peças o visor não fica preto: mostra, bem escurecida, a tela que está saindo e depois a que vai chegar.
  const matFundoTela = new THREE.MeshBasicMaterial({ color: 0x0b0c0e, toneMapped: false });
  const fundoTela = new THREE.Mesh(new THREE.PlaneGeometry(LT, AT), matFundoTela);
  fundoTela.position.copy(tela.position).z = .0022;
  tampa.add(fundoTela);
  const PX = LT / LARG_TELA, SANGRIA = .3;             // unidades de cena por pixel da textura; sobra para não abrir fresta
  const jogos = {};
  function jogoDe(n) {
    if (jogos[n]) return jogos[n];
    // Sorteio com semente fixa por tela: a dispersão é sempre a mesma, em qualquer máquina e a cada visita.
    let semente = 20261126 + n * 7919;
    const sorte = () => { semente = semente + 0x6D2B79F5 | 0; let x = Math.imul(semente ^ semente >>> 15, 1 | semente); x ^= x + Math.imul(x ^ x >>> 7, 61 | x); return ((x ^ x >>> 14) >>> 0) / 4294967296; };
    const entre = (a, b) => a + (b - a) * sorte();
    const g = new THREE.Group();
    g.position.copy(tela.position).z = .0045;
    tampa.add(g);
    const lista = CORTES[n].map(([x, y, w, h], i, todos) => {
      const geo = new THREE.PlaneGeometry((w + 2 * SANGRIA) * PX, (h + 2 * SANGRIA) * PX);
      const u0 = (x - SANGRIA) / LARG_TELA, u1 = (x + w + SANGRIA) / LARG_TELA, v1 = 1 - (y - SANGRIA) / ALT_TELA, v0 = 1 - (y + h + SANGRIA) / ALT_TELA;
      geo.setAttribute('uv', new THREE.Float32BufferAttribute([u0, v1, u1, v1, u0, v0, u1, v0], 2));
      const frente = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false }));
      const verso = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0xe6e0cc, transparent: true, toneMapped: false }));
      verso.rotation.y = Math.PI;
      const peca = new THREE.Group();
      peca.add(frente, verso);
      g.add(peca);
      const px = (x + w / 2 - LARG_TELA / 2) * PX, py = (ALT_TELA / 2 - y - h / 2) * PX;
      return {
        peca, frente, verso, x: px, y: py,
        atraso: limita((i + sorte() * .8) / todos.length),                    // de cima para baixo, com um pouco de desordem
        dx: px / (LT / 2) * 1.05 + entre(-.35, .35), dy: py / (AT / 2) * .7 + entre(-.28, .28), dz: entre(.7, 1.9),
        rx: entre(-.9, .9), ry: entre(-1.1, 1.1), rz: entre(-.35, .35), lado: sorte() < .5 ? -1 : 1,
      };
    });
    return (jogos[n] = { g, lista });
  }
  const degrau = (a, b, v) => { v = limita((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const pousa = b => 1 + 2.5 * (b - 1) ** 3 + 1.5 * (b - 1) ** 2;                // chega passando um pouco do ponto
  function telaLisa() {
    for (const n in jogos) jogos[n].g.visible = false;
    tela.visible = true;
  }

  // ── Objetos 3D dos cinco sistemas (objetos.js): criados sob demanda, usados na passagem para a leitura.
  let objetos = null;

  // ── Palavra de cenário "HUB": uma malha por letra, altura da maiúscula = 1 antes da escala.
  const matLetras = new THREE.MeshLambertMaterial({ color: 0xe6e0cc });
  const letras = [...'HUB'].map(ch => {
    const g = texto3d(ch, 1, PROF_LETRA);
    g.computeBoundingBox();
    const m = new THREE.Mesh(g, matLetras);
    abertura.add(m);
    return { m, avanco: avanco(ch), direita: g.boundingBox.max.x };
  });
  const cores = CAPITULOS.map(c => new THREE.Color(c.letras));
  let meiaLargura = MEIA_ALTURA, alturaQuadro = 1;

  return {
    canvas, carregarTelas, pedirTela,
    set aoChegarTela(f) { aoChegarTela = f; },
    // Reaproveitadas pelo logotipo 3D (placa, texto) e pelo mergulho (câmera, tela, notebook).
    ferramentas: { THREE, placa, texto3d, avanco, camera, tela, matTela, notebook, desenhar: () => render.render(cena, camera) },
    get porPx() { return 2 * MEIA_ALTURA / alturaQuadro; },   // unidades de cena por pixel da janela, no plano z = 0
    get meiaLargura() { return meiaLargura; },
    // Ajusta o quadro. Sem argumentos, usa o tamanho do canvas na página.
    tamanho(w = canvas.clientWidth, h = canvas.clientHeight, densidade = Math.min(devicePixelRatio, 2)) {
      render.setPixelRatio(densidade);
      render.setSize(w, h, false);
      alturaQuadro = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      meiaLargura = MEIA_ALTURA * camera.aspect;
    },
    // Aplica uma pose. "entrada" vai de 0 a 1 na abertura da página: a tampa abre e as letras assentam.
    pose(p, entrada = 1) {
      const n = p.nb;
      notebook.position.set(n.x * meiaLargura, n.y, n.z);
      notebook.rotation.set(n.rx, n.ry, n.rz);
      notebook.scale.setScalar(n.s);
      tampa.rotation.x = Math.PI / 2 - rad(n.aberto) * entrada;
      // Letras: posição "aparente" no plano do notebook, levada à profundidade de cada uma com o tamanho compensado.
      const h = p.hub, cos = Math.cos(h.rz), sen = Math.sin(h.rz);
      let x = -letras[0].direita;
      letras.forEach((l, i) => {
        const k1 = limita(entrada * 1.4 - i * .2);
        const z = n.z + h.z[i] * n.s;
        const k = (DIST - z - PROF_LETRA * h.s) / DIST;
        const ax = n.x * meiaLargura + h.dx + x * h.s * cos;
        const ay = n.y + h.dy + x * h.s * sen - (1 - k1) * 1.4;   // na abertura as letras sobem de trás do notebook (de cima, cobririam a navegação)
        l.m.position.set(ax * k, ay * k, z);
        l.m.rotation.z = h.rz + (1 - k1) * .07;
        l.m.scale.setScalar(h.s * k);
        x += l.avanco + h.esp;
      });
    },
    // Mostra a tela número n (no idioma do sufixo) com um brilho de 0 a 1; se a textura ainda não chegou, mantém a atual.
    tela(n, suf, brilhoTela = 1) {
      telaLisa();
      pedirTela(n, suf);
      const t = texturas[`tela_${n}${suf}`];
      if (t && matTela.map !== t) { matTela.map = t; matTela.needsUpdate = true; }
      if (matTela.map) matTela.color.setScalar(brilhoTela);
    },
    // Troca por peças, da tela "de" para a tela "para", no ponto t (0 a 1). Fora desse intervalo vale a tela lisa.
    pecas(de, para, suf, t) {
      if (t <= 0 || t >= 1 || de === para) { this.tela(t >= 1 ? para : de, suf); return; }
      pedirTela(de, suf); pedirTela(para, suf);
      // enquanto uma das duas texturas não chegou, vale a troca simples
      if (!texturas[`tela_${de}${suf}`] || !texturas[`tela_${para}${suf}`]) { this.tela(t >= .5 ? para : de, suf); return; }
      tela.visible = false;
      for (const n in jogos) jogos[n].g.visible = false;
      const sombra = texturas[`tela_${t < .5 ? de : para}${suf}`];
      if (sombra && matFundoTela.map !== sombra) { matFundoTela.map = sombra; matFundoTela.needsUpdate = true; }
      matFundoTela.color.setScalar(sombra ? .2 : .04);
      [[de, true], [para, false]].forEach(([n, saindo]) => {
        const jogo = jogoDe(n), mapa = texturas[`tela_${n}${suf}`];
        jogo.g.visible = true;
        jogo.lista.forEach(q => {
          let e, op, rx = q.rx, ry = q.ry;
          if (saindo) {             // primeira metade: solta, voa para a frente e some já longe do visor
            const a = limita((t - q.atraso * .1) / .4);
            e = a * a; op = 1 - degrau(.55, 1, a);
          } else {                  // segunda metade: chega de costas, vira e pousa
            const b = limita((t - .5 - q.atraso * .1) / .4);
            e = 1 - pousa(b); op = degrau(0, .2, b);
            rx = -q.rx * .6; ry = q.lado * Math.PI;
          }
          q.peca.visible = op > .002;
          q.peca.position.set(q.x + q.dx * e * (saindo ? 1 : -.7), q.y + q.dy * e, Math.max(0, q.dz * e));
          q.peca.rotation.set(rx * e, ry * e, q.rz * e);
          if (q.frente.material.map !== mapa) { q.frente.material.map = mapa; q.frente.material.needsUpdate = true; }
          q.frente.material.opacity = q.verso.material.opacity = op;
          q.frente.material.color.setScalar(1 - .3 * Math.min(1, Math.abs(e)));   // peça solta fica um pouco mais escura
        });
      });
    },
    corLetras(i, j, f) { matLetras.color.lerpColors(cores[i], cores[j], f); },
    // Abertura (notebook e letras): visível ou não, e quanto subiu com a rolagem depois que o palco soltou.
    abertura(visivel, sobe = 0) { abertura.visible = visivel; abertura.position.y = sobe; },
    // Cria os cinco objetos dos sistemas e devolve o que o chamador precisa saber de cada um.
    async criarObjetos() {
      const { criarObjetos } = await import('./objetos.js');
      objetos = criarObjetos(THREE);
      objetos.forEach(o => { o.grupo.visible = false; cena.add(o.grupo); });
      return objetos.map(o => ({ heroi: o.heroi, base: o.base }));
    },
    // Põe o objeto i na pose q = { x, y, z, s, rx, ry, rz } (unidades de cena); sem pose, esconde.
    objeto(i, q) {
      const g = objetos?.[i]?.grupo;
      if (!g) return;
      g.visible = !!q;
      if (!q) return;
      g.position.set(q.x, q.y, q.z);
      g.rotation.set(q.rx, q.ry, q.rz);
      g.scale.setScalar(q.s);
    },
    desenhar() { render.render(cena, camera); },
  };
}

// Teclado e trackpad sugeridos, em canvas transparente (o grafite da base aparece em volta).
function texturaTeclado(THREE) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 688;
  const g = c.getContext('2d');
  const caixa = (x, y, w, h, r, cor) => { g.fillStyle = cor; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  caixa(70, 78, 884, 318, 10, '#0d0e10');                       // poço do teclado
  const col = 14, lin = 5, folga = 8, tw = (884 - 20 - (col - 1) * folga) / col, th = (318 - 20 - (lin - 1) * folga) / lin;
  for (let l = 0; l < lin; l++) for (let k = 0; k < col; k++) {
    const barra = l === lin - 1 && k >= 4 && k <= 8;            // barra de espaço ocupa 5 colunas
    if (barra && k > 4) continue;
    const x = 80 + k * (tw + folga), y = 88 + l * (th + folga), w = barra ? tw * 5 + folga * 4 : tw;
    caixa(x, y, w, th, 6, '#1e2023');
    caixa(x + 3, y + 1, w - 6, 2, 1, 'rgba(255,255,255,.10)'); // brilho na borda de cima da tecla
  }
  caixa(352, 438, 320, 206, 14, 'rgba(255,255,255,.055)');      // trackpad
  g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 2; g.beginPath(); g.roundRect(352, 438, 320, 206, 14); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Mancha escura de borda difusa (a sombra de um retângulo desenhado fora do canvas).
function texturaSombra(THREE) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.shadowColor = 'rgba(14,16,12,1)'; g.shadowBlur = 34; g.shadowOffsetX = 1000;
  g.fillRect(-1000 + 68, 68, 120, 120);
  return new THREE.CanvasTexture(c);
}

// ───────────────────────── 4. LOGOTIPO 3D ─────────────────────────
// Plaqueta clara com "RS" e "RUAN SIQUEIRA" em relevo, num canvas pequeno próprio, em cima do cartão HTML.
// Tem renderizador próprio para poder desenhar com 3 a 4 vezes mais pixels que a tela (o navegador reduz
// e o texto fica nítido no tamanho do cartão) e para o ponteiro inclinar a plaqueta sem redesenhar a cena grande.
// Unidade = altura do cartão. Mesma receita de luz (soma pi de frente), com sombra real das letras.
async function montarLogo({ THREE, placa, texto3d, avanco }, cartao) {
  const FOLGA = 30; // px em volta da plaqueta, para o giro e a sombra caberem
  await document.fonts.load('600 96px "Mona Sans"').catch(() => {}); // usada na linha miúda

  const canvas = document.createElement('canvas');
  canvas.className = 'logo3d';
  canvas.setAttribute('aria-hidden', 'true');
  cartao.append(canvas);
  const render = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  render.shadowMap.enabled = true;
  render.shadowMap.type = THREE.PCFShadowMap;
  const cena = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(20, 1, .1, 60);
  cena.add(new THREE.AmbientLight(0xffffff, 2.0));
  const luz = new THREE.DirectionalLight(0xffffff, 1.64);
  luz.position.set(-4, 6, 7);
  luz.castShadow = true;
  luz.shadow.mapSize.set(2048, 2048);
  Object.assign(luz.shadow.camera, { left: -2.2, right: 2.2, top: 1.2, bottom: -1.2, near: 1, far: 20 });
  luz.shadow.camera.updateProjectionMatrix();
  luz.shadow.bias = -.0004;
  luz.shadow.normalBias = .01;
  luz.shadow.radius = 2.5;
  cena.add(luz);

  const ALT_RS = .5, ALT_NOME = .3, RELEVO = .08, RELEVO_NOME = .045, ESP_NOME = .02, MARGEM = .22, VAO = .2;
  const NOME = 'RUAN SIQUEIRA';
  const largRS = avanco('RS') * ALT_RS, largNome = avanco(NOME) * ALT_NOME + ESP_NOME * (NOME.length - 1);
  const LARG = MARGEM + largRS + VAO + largNome + MARGEM + .02;
  const matPlaca = new THREE.MeshLambertMaterial({ color: 0xe6e0cc });
  const matTinta = new THREE.MeshLambertMaterial({ color: 0x1d231c });
  const plaqueta = new THREE.Group();          // gira e inclina
  cena.add(plaqueta);
  const corpo = new THREE.Mesh(placa(LARG, 1, .12, .06), matPlaca);
  corpo.receiveShadow = true;
  corpo.castShadow = true;   // sem isso, no giro, a sombra das letras atravessaria a plaqueta e cairia nas costas
  plaqueta.add(corpo);
  const emRelevo = (g, x, y) => { const m = new THREE.Mesh(g, matTinta); m.position.set(x, y, 0); m.castShadow = true; plaqueta.add(m); };
  const xRS = -LARG / 2 + MARGEM, xNome = xRS + largRS + VAO;
  emRelevo(texto3d('RS', ALT_RS, RELEVO), xRS, -.17);
  emRelevo(new THREE.BoxGeometry(largRS - .03, .065, RELEVO).translate((largRS - .03) / 2 + .015, 0, RELEVO / 2), xRS, -.275); // traço sob o RS
  // Nome letra a letra, com um respiro entre elas: junto demais, empasta no tamanho do cartão.
  let xLetra = xNome;
  for (const ch of NOME) {
    if (ch !== ' ') emRelevo(texto3d(ch, ALT_NOME, RELEVO_NOME), xLetra, -.01);
    xLetra += avanco(ch) * ALT_NOME + ESP_NOME;
  }
  // Linha miúda: textura de alta resolução (texto fino demais para virar malha), refeita quando o idioma muda.
  const matMiuda = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false });
  const linhaMiuda = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), matMiuda);
  linhaMiuda.position.set(xNome + largNome / 2, -.2, .004);
  plaqueta.add(linhaMiuda);
  plaqueta.children.forEach(o => { o.position.z += .06; });   // centro da espessura na origem, para o giro
  // Sombra da plaqueta na página: fica parada enquanto a plaqueta inclina.
  const sombra = new THREE.Mesh(new THREE.PlaneGeometry(LARG * 1.9, 1.9),
    new THREE.MeshBasicMaterial({ map: texturaSombra(THREE), transparent: true, depthWrite: false, opacity: .3 }));
  sombra.position.set(.03, -.1, -.3);
  cena.add(sombra);

  return {
    // Escreve a linha miúda, na tinta, ocupando a largura do nome.
    linha(texto) {
      const c = document.createElement('canvas'), g = c.getContext('2d');
      const estilo = () => { g.font = '600 96px "Mona Sans", ui-sans-serif, system-ui, sans-serif'; g.letterSpacing = '13px'; g.textBaseline = 'middle'; g.fillStyle = '#1D231C'; };
      estilo();
      c.width = Math.ceil(g.measureText(texto).width); c.height = 120;
      estilo(); // mudar o tamanho do canvas apaga o estilo
      g.fillText(texto, 0, 64);
      matMiuda.map?.dispose();
      matMiuda.map = new THREE.CanvasTexture(c);
      matMiuda.map.colorSpace = THREE.SRGBColorSpace;
      matMiuda.map.anisotropy = render.capabilities.getMaxAnisotropy();
      matMiuda.needsUpdate = true;
      // Largura do nome; se o texto for curto (inglês), mantém a mesma altura de letra e alinha à esquerda.
      const alt = .145, larg = Math.min(largNome, alt * c.width / c.height);
      linhaMiuda.scale.set(larg, larg * c.height / c.width, 1);
      linhaMiuda.position.x = xNome + larg / 2;
    },
    // Canvas na mesma posição e altura do cartão HTML, com folga em volta. 1 unidade = altura do cartão.
    tamanho() {
      const h = cartao.clientHeight, lw = Math.round(LARG * h) + 2 * FOLGA, lh = h + 2 * FOLGA;
      Object.assign(canvas.style, { left: -FOLGA + 'px', top: -FOLGA + 'px', width: lw + 'px', height: lh + 'px' });
      render.setPixelRatio(Math.min(4, Math.max(3, devicePixelRatio * 2)));
      render.setSize(lw, lh, false);
      camera.aspect = lw / lh;
      camera.position.z = (lh / h / 2) / Math.tan(rad(camera.fov / 2));
      camera.updateProjectionMatrix();
    },
    // Inclinação (rx, ry) e giro, em radianos; já desenha.
    desenhar(rx, ry, giro) {
      plaqueta.rotation.set(rx, ry + giro, 0);
      render.render(cena, camera);
    },
  };
}

// ───────────────────────── 5. MODOS ─────────────────────────
const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Só para teste: "?sem3d" força o caminho sem WebGL; "?semencaixe" desliga o encaixe por capítulo.
// Com movimento reduzido a página é a estática (imagens das telas) e o three.js nem é baixado.
const temGL = !movimentoReduzido && !/[?&]sem3d/.test(location.search) && !!document.createElement('canvas').getContext('webgl2');
// Só para gerar a capa: "?capa" congela a cena no primeiro quadro (sem a animação de entrada) e não mostra a capa.
const soCapa = /[?&]capa(&|$)/.test(location.search);
const comEncaixe = !/[?&]semencaixe/.test(location.search);

const livre = { ry: 0, rx: 0, v: 0, auto: false, tela: 2, arrasto: null }; // capítulo 5: giro do visitante e tela escolhida

// Enquanto o three.js é baixado e a cena é montada, a janela mostra a capa: uma foto do primeiro quadro da cena,
// atrás do canvas, com o texto do primeiro capítulo já no lugar (classe .espera-3d, no abertura.css).
let capa = null;
if (temGL && !soCapa && scrollY < 4) {
  capa = document.createElement('picture');
  capa.className = 'capa';
  capa.setAttribute('aria-hidden', 'true');
  capa.innerHTML = `<source media="(max-width:719px)" srcset="${AQUI}capa-390.webp"><img src="${AQUI}capa-1440.webp" alt="" width="1440" height="900">`;
  document.getElementById('cena').before(capa);
  html.classList.add('espera-3d');
}
function tirarCapa() {
  html.classList.remove('espera-3d');
  if (!capa) return;
  const c = capa; capa = null;
  c.classList.add('saindo');                 // esmaece em .3 s por cima da cena já desenhada
  setTimeout(() => c.remove(), 400);
}

let cena = null;
if (temGL) {
  try { cena = await montarCena(document.getElementById('cena')); await cena.pedirTela(CAPITULOS[0].cena[0].tela, sufixo()); }
  catch (erro) { cena = null; console.warn('Cena 3D indisponível, seguindo no modo estático.', erro); }
}

// Página estática (sem WebGL ou com movimento reduzido): os capítulos continuam empilhados, como no HTML puro,
// e a imagem de cada um é a tela do sistema.
const telaDoCapitulo = i => (i === N - 1 ? livre.tela : CAPITULOS[i].cena[0].tela);
function atualizarEstatico() {
  caps.forEach((c, i) => {   // a própria tela do sistema, em WebP com PNG de reserva
    const base = `${TEX}tela_${telaDoCapitulo(i)}${sufixo()}`;
    c.img.onerror = () => { c.img.onerror = null; c.img.src = base + '.png'; };
    c.img.src = base + '.webp';
  });
}

let redesenhar = atualizarEstatico;   // o que refazer quando idioma ou sistema escolhido mudam
if (!cena) atualizarEstatico();       // as imagens das seções não têm endereço no HTML: quem escolhe é este script
let vivo = null;                      // a cena viva, quando existe: { redesenhar, naAbertura, pausar, retomar }
const troca = { de: 2, para: 2, t: 1 };   // capítulo 5: troca de tela por peças em andamento (t < 1)
if (cena) {
  try { vivo = await rolagemGuiada(cena); redesenhar = vivo.redesenhar; }
  finally { tirarCapa(); }
} else tirarCapa();

ajustarTitulos();
addEventListener('resize', ajustarTitulos);

// Seletor PT | EN: troca textos e texturas sem recarregar.
document.querySelectorAll('[data-lingua]').forEach(a => a.addEventListener('click', async e => {
  e.preventDefault();
  if (!idioma.definir(a.dataset.lingua)) return;   // troca os textos da página inteira e guarda a escolha
  ajustarTitulos();
  texturasDaLeitura(sufixo());
  redesenhar(true);   // as texturas do idioma são pedidas na hora em que cada tela aparece
  marcador.atualizar();
  window.ScrollTrigger?.refresh();                 // os textos mudam de tamanho: as medidas da rolagem são refeitas
}));

// Pílulas do capítulo 5: escolhem o sistema mostrado na tela.
// Na cena viva a tela se desmonta em peças e a nova se junta, em versão curta (0,6 s).
pilulas.forEach(b => b.addEventListener('click', () => {
  const antes = livre.tela;
  livre.tela = +b.dataset.tela;
  pilulas.forEach(o => o.setAttribute('aria-pressed', String(o === b)));
  if (vivo && antes !== livre.tela) {
    window.gsap.killTweensOf(troca);
    Object.assign(troca, { de: antes, para: livre.tela, t: 0 });
    window.gsap.to(troca, { t: 1, duration: .6, ease: 'none', onUpdate: () => redesenhar() });
  } else redesenhar();
}));

// Passar o ponteiro (ou o foco) numa pílula já pede a textura dela, para a troca não esperar o download.
pilulas.forEach(b => ['pointerenter', 'focus'].forEach(ev => b.addEventListener(ev, () => cena?.pedirTela(+b.dataset.tela, sufixo()))));

// Parte de leitura (depois de prender o palco, para as medidas contarem com ele) e "Abrir o hub".
texturasDaLeitura(sufixo());   // antes de fatiar as mini-telas: os recortes já nascem com a imagem certa
iniciarLeitura();
iniciarMergulho(vivo ? cena : null, vivo ?? { naAbertura: () => false, pausar() {}, retomar() {} });
window.ScrollTrigger?.refresh();
marcador.atualizar();

// ── Endereço com #id (um caso, uma seção recolhida ou algo dentro delas): abre o que estiver fechado e rola até lá.
// O salto do navegador não serve aqui: ele acontece antes de o palco e o trilho ficarem presos (na carga) e antes de
// o <details> aberto entrar na conta das medidas. Por isso: abre, refaz as medidas da rolagem e só então pula.
// Vale na carga, em "hashchange" (voltar e avançar, endereço digitado) e nos links da página ("Ler o caso").
// As seções do navegador lateral (data-nome) e o que fica dentro da abertura continuam com o marcador.js.
const alvoDe = hash => { try { return document.getElementById(decodeURIComponent(hash.slice(1))); } catch { return null; } };
const daqui = alvo => !!alvo && alvo.id !== 'conteudo' && !alvo.closest('#palco');
function irAoEndereco() {
  const alvo = alvoDe(location.hash);
  if (!daqui(alvo)) return;
  for (let d = alvo.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
  window.ScrollTrigger?.refresh();
  marcador.aoNavegar?.();                      // o encaixe da abertura não puxa a página de volta
  alvo.scrollIntoView({ behavior: 'instant', block: 'start' });
  if (alvo.tagName === 'DETAILS') alvo.querySelector('summary')?.focus({ preventScroll: true });
  marcador.atualizar();
}
addEventListener('hashchange', irAoEndereco);
document.addEventListener('click', e => {
  if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest?.('a[href^="#"]');
  if (!a || a.dataset.acao || a.dataset.lingua) return;
  const alvo = alvoDe(a.getAttribute('href'));
  if (!daqui(alvo) || alvo.dataset.nome) return;   // seção do navegador lateral: o marcador.js leva
  e.preventDefault();
  if (location.hash !== a.getAttribute('href')) history.pushState(null, '', a.getAttribute('href'));
  irAoEndereco();
});
// Na carga: agora, e de novo quando fontes e imagens terminam de chegar (a altura muda), se a pessoa ainda não mexeu.
if (location.hash) {
  let mexeu = false;
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(ev => addEventListener(ev, () => { mexeu = true; }, { once: true, passive: true }));
  const denovo = () => { if (!mexeu) irAoEndereco(); };
  irAoEndereco();
  document.fonts?.ready.then(denovo);
  if (document.readyState !== 'complete') addEventListener('load', denovo);
}

async function rolagemGuiada(cena) {
  const logo = await montarLogo(cena.ferramentas, cartao);
  html.classList.add('tem-3d'); // prende o palco e sobrepõe os capítulos; o cartão HTML fica só para leitor de tela
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true }); // a barra de endereço do celular não refaz o layout

  const estado = { p: 0, entrada: 0 };            // p = progresso da rolagem presa, de 0 a 1
  const inclina = { rx: -.04, ry: .07, giro: 0 }; // plaqueta: inclinação de repouso e giro
  let mostrado = -1, sistemaMostrado = -1, noCinco = false;
  let pausado = false;         // durante o mergulho no hub, a rolagem não redesenha a cena
  let rolou = false;           // antes da primeira rolagem só se baixa o que o capítulo 1 mostra
  let navegando = false, fimDaNavegacao = 0;   // rolagem pedida por clique em andamento: o encaixe espera
  marcador.aoNavegar = () => { navegando = true; clearTimeout(fimDaNavegacao); fimDaNavegacao = setTimeout(() => { navegando = false; }, 1800); };
  let gatilho = null;          // o ScrollTrigger que prende o palco
  let nbNaTela = { x: 0, y: 0 }; // onde o notebook está (unidades de cena): os objetos nascem dali

  // Texto acima da cena: o canvas é fixo na janela e fica por cima do palco. Para o notebook e as letras nunca
  // passarem na frente de um título, a navegação, os blocos de texto e o indicador saem do palco e vão para uma
  // camada própria, fixa, por cima do canvas. (Na página estática eles continuam dentro das seções.)
  const sobre = document.createElement('div');
  sobre.className = 'sobre-cena';
  palco.after(sobre);
  sobre.append(document.querySelector('.topo'));
  caps.forEach((c, i) => {
    c.bloco.classList.toggle('dir', c.secao.classList.contains('dir'));
    c.bloco.classList.toggle('primeiro', i === 0);
    c.bloco.classList.toggle('ultimo', i === N - 1);
    sobre.append(c.bloco);
  });
  sobre.append(indicador.caixa);

  const desenharLogo = () => logo.desenhar(inclina.rx, inclina.ry, inclina.giro);
  // Giro curto da plaqueta: uma volta, sempre a partir de uma volta inteira (não salta se for chamado no meio).
  const girarLogo = () => gsap.to(inclina, { giro: (Math.round(inclina.giro / VOLTA) + 1) * VOLTA, duration: 1.1, ease: 'power2.inOut', overwrite: 'auto', onUpdate: desenharLogo });

  function aplicar() {
    if (pausado) return;
    const modo = innerWidth < 720 ? 'cel' : 'desk';
    // Trecho da rolagem: entre a parada k e a seguinte, na fração f.
    let k = PARADAS.findIndex((s, i) => i === PARADAS.length - 1 || estado.p < PARADAS[i + 1].em);
    k = Math.min(k, PARADAS.length - 2);
    const a = PARADAS[k], b = PARADAS[k + 1];
    const linear = limita((estado.p - a.em) / (b.em - a.em)), f = suave(linear);
    const perto = linear < .5 ? a : b;               // parada mais próxima: decide tela, indicador e rodapé
    const tc = a.cap + (b.cap - a.cap) * linear;     // capítulo corrente, com fração durante a troca de capítulo

    // Cena: pose misturada entre as duas paradas.
    const p = mistura(a[modo], b[modo], f);
    const giro = Math.min(1, Math.abs(b[modo].nb.ry - a[modo].nb.ry) / 3);
    p.nb.aberto -= Math.sin(Math.PI * f) * 26 * giro;   // numa volta inteira, a tampa fecha um pouco no meio
    // Capítulo 5: o giro do visitante entra por cima da pose, e some ao sair do capítulo.
    const peso5 = limita((tc - (N - 1.5)) * 2);
    p.nb.ry += livre.ry * peso5;
    p.nb.rx += livre.rx * peso5;
    cena.pose(p, estado.entrada);
    nbNaTela = { x: p.nb.x * cena.meiaLargura, y: p.nb.y };
    // texturas sob demanda: a desta parada, a da próxima e a da seguinte
    if (!rolou && (estado.p > .001 || scrollY > 2)) { rolou = true; pedirObjetos(); }
    if (rolou) {
      cena.pedirTela(b.tela, sufixo());
      if (PARADAS[k + 2]) cena.pedirTela(PARADAS[k + 2].tela, sufixo());
    }
    if (perto.cap === N - 1 && troca.t < 1) {
      cena.pecas(troca.de, troca.para, sufixo(), troca.t);                     // capítulo 5: pílula clicada, versão curta
    } else if (a.cap === b.cap) {
      cena.pecas(a.tela, b.tela, sufixo(), limita((linear - .1) / .8));        // capítulo 4: a tela se desmonta e a próxima se junta
    } else {
      // Entre capítulos a troca acontece de costas ou com a tela escurecendo no meio, para não ser um corte seco.
      cena.tela(perto.cap === N - 1 ? livre.tela : perto.tela, sufixo(), 1 - .85 * Math.sin(Math.PI * linear) ** 2);
    }
    cena.corLetras(a.cap, b.cap, f);
    cena.desenhar();

    // Camada HTML: o fundo do capítulo seguinte entra por cima; o texto some rápido e o próximo entra no fim.
    caps.forEach((c, j) => {
      const d = tc - j, visivel = limita(1 - Math.abs(d) / .3);
      c.fundo.style.opacity = suave(limita(d + 1));
      c.bloco.style.opacity = visivel;
      c.bloco.style.transform = `translateY(${(-d * 60).toFixed(1)}px)`;
      c.bloco.classList.toggle('ativo', visivel > .6);
      if (j === 3) indicador.caixa.style.opacity = visivel;
    });

    // Capítulo 4: três pontos e o nome do sistema que está na tela.
    const sistema = perto.cap === 3 ? perto.passo : (tc < 3 ? 0 : 2);
    if (sistema !== sistemaMostrado) {
      sistemaMostrado = sistema;
      indicador.pontos.forEach((ponto, j) => ponto.classList.toggle('ativo', j === sistema));
      indicador.nome.textContent = t(CAPITULOS[3].sistemas[sistema]);
    }

    const atual = perto.cap;
    if (atual !== mostrado) {
      mostrado = atual;
      const escuro = caps[atual].secao.classList.contains('escuro');
      palco.classList.toggle('escuro', escuro);
      sobre.classList.toggle('escuro', escuro);
    }
    marcador.posicao = tc;                              // as camadas laterais folheiam junto com a troca de capítulo
    marcador.atualizar();

    // Capítulo 5: os controles só recebem foco e clique quando ele está na tela (e o palco ainda não soltou).
    noCinco = tc > N - 1.1 && (!gatilho || scrollY <= gatilho.end + 10);
    controles.inert = !noCinco;
    palco.classList.toggle('livre', noCinco);
    if (noCinco) preverDemo();   // a demonstração fica a um clique: o navegador já pode ir buscando
    if (noCinco && livre.auto) acordar();
  }

  // ── Capítulo 5: arrastar gira o notebook (com inércia), setas do teclado e giro automático.
  // Um laço de quadros só existe enquanto há inércia ou giro automático; fora isso, nada é redesenhado.
  let rodando = false, antes = 0;
  function quadro(agora) {
    const dt = Math.min(.05, (agora - antes) / 1000); antes = agora;
    if (!livre.arrasto) {
      if (livre.auto) livre.ry += dt * .6;
      else { livre.ry += livre.v * dt * 60; livre.v *= .94; }
    }
    aplicar();
    rodando = noCinco && !pausado && (livre.auto || Math.abs(livre.v) > .0005);
    if (rodando) requestAnimationFrame(quadro);
  }
  function acordar() { if (!rodando) { rodando = true; antes = performance.now(); requestAnimationFrame(quadro); } }

  // (os ouvintes ficam na janela: o texto do capítulo está numa camada por cima do palco)
  addEventListener('pointerdown', e => {
    if (!noCinco || pausado || e.target.closest('a,button,.camadas')) return;
    livre.arrasto = { x: e.clientX, y: e.clientY, toque: e.pointerType === 'touch' };
    livre.v = 0;
    palco.classList.add('arrastando');
  });
  addEventListener('pointermove', e => {
    const g = livre.arrasto;
    if (!g) return;
    const dx = e.clientX - g.x, dy = e.clientY - g.y;
    g.x = e.clientX; g.y = e.clientY;
    livre.ry += dx * .008;
    livre.v = dx * .008;                                             // velocidade do último movimento vira inércia
    if (!g.toque) livre.rx = limita(livre.rx + dy * .004, -.22, .4); // no toque, o gesto vertical é a rolagem da página
    aplicar();
  });
  const soltar = () => { if (livre.arrasto) { livre.arrasto = null; palco.classList.remove('arrastando'); acordar(); } };
  addEventListener('pointerup', soltar);
  addEventListener('pointercancel', soltar);
  addEventListener('keydown', e => {
    if (!noCinco || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    livre.v = 0;
    gsap.to(livre, { ry: livre.ry + (e.key === 'ArrowLeft' ? -.4 : .4), duration: .45, ease: 'power2.out', overwrite: 'auto', onUpdate: aplicar });
  });
  botaoGiro.addEventListener('click', () => {
    livre.auto = !livre.auto;
    botaoGiro.setAttribute('aria-pressed', String(livre.auto));
    acordar();
  });

  cena.aoChegarTela = () => aplicar();   // textura pedida chegou: redesenha
  cena.tamanho();
  logo.tamanho();
  logo.linha(cartao.querySelector('small').textContent);
  aplicar();
  desenharLogo();
  addEventListener('resize', () => { cena.tamanho(); logo.tamanho(); aplicar(); aposOPalco(true); desenharLogo(); });
  marcador.aoMudar = girarLogo;   // troca de capítulo ou de seção: a plaqueta dá uma volta

  // Abertura: a tampa abre, as letras assentam e a plaqueta dá uma volta.
  if (!soCapa) {
    gsap.to(estado, { entrada: 1, duration: 1.8, ease: 'power3.out', delay: .15, onUpdate: aplicar });
    gsap.delayedCall(.3, girarLogo);
  }

  // A plaqueta inclina de leve na direção do ponteiro do mouse.
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const c = cartao.getBoundingClientRect();
    gsap.to(inclina, {
      ry: .07 + limita((e.clientX - c.left - c.width / 2) / 700, -1, 1) * .2,
      rx: -.04 + limita((e.clientY - c.top - c.height / 2) / 500, -1, 1) * .12,
      duration: .6, ease: 'power2.out', overwrite: 'auto', onUpdate: desenharLogo,
    });
  });

  // Rolagem: o palco fica preso e a rolagem percorre as paradas. Ao soltar, encaixa suave na parada mais próxima.
  // Depois da última, o palco solta e a página segue normalmente.
  gatilho = gsap.to(estado, {
    p: 1, ease: 'none', onUpdate: aplicar,
    scrollTrigger: {
      trigger: palco, start: 'top top', end: () => '+=' + innerHeight * ALTURAS_DE_ROLAGEM, pin: true, scrub: .6, invalidateOnRefresh: true,
      // Encaixe na parada mais próxima. Enquanto uma rolagem pedida por clique está em andamento (camada lateral,
      // menu, "Ver todos os sistemas") o encaixe não age: antes ele às vezes puxava a página de volta.
      snap: comEncaixe ? { snapTo: v => (navegando ? v : PARADAS.reduce((perto, s) => (Math.abs(s.em - v) < Math.abs(perto - v) ? s.em : perto), 0)),
        inertia: false, duration: { min: .3, max: .8 }, delay: .15, ease: 'power2.inOut' } : false,
      onLeave: aplicar, onEnterBack: aplicar,   // ao soltar o palco, o capítulo 5 deixa de ser interativo (e o giro automático para)
      onRefresh: st => { marcador.fimDoPalco = st.end; },   // o contador sabe onde a abertura acaba
    },
  }).scrollTrigger;
  marcador.fimDoPalco = gatilho.end;
  // Clique numa camada da abertura: vai à posição de rolagem em que o capítulo fica parado.
  // O salto é imediato: quem faz a passagem suave é a própria cena, que segue a rolagem com atraso. Com rolagem
  // suave aqui, o encaixe da abertura às vezes pegava a página no meio do caminho e a puxava de volta.
  marcador.irPara = i => scrollTo({ top: gatilho.start + CAPITULOS[i].cena[0].em * (gatilho.end - gatilho.start), behavior: 'instant' });

  // ── Depois do palco: a abertura sobe com a rolagem e os cinco objetos dos sistemas fazem a passagem para a leitura.
  // Tela larga: os objetos nascem do notebook e se espalham enquanto o palco sai; cada um pousa ao lado do número
  // gigante da sua faixa. Celular (versão simplificada): não há o espalhar, só o objeto ao lado do número.
  // Tudo é função da rolagem: sem laço de animação, e nada é desenhado quando não há nada da cena na tela.
  const ancoras = [...document.querySelectorAll('.leitura .faixa .objeto')];
  const primeiraFaixa = document.querySelector('.leitura .faixa');
  //                   x      y     z    s    ry    rz   (x = fração da meia largura; o resto em unidades de cena)
  const ESPALHADOS = [[.12, 1.35, -1.0, .62, .35, -.08],   // NF Autônoma
                      [.50, -1.80, 0, .56, .50, .06],      // GRIA
                      [.86, 1.25, -1.5, .66, -.40, .10],   // RH
                      [.14, -1.55, .5, .58, -.50, 0],      // BI de Vendas
                      [.84, -1.45, -.5, .60, .30, .12]];   // AUTO CRM
  let infoObjetos = null, ultimoY = -1, haviaCena = true;
  function aposOPalco(forcar) {
    if (pausado || !gatilho) return;
    const y = scrollY;
    if (!forcar && y === ultimoY) return;
    ultimoY = y;
    const vh = innerHeight, passou = y - gatilho.end, porPx = cena.porPx;
    // a camada de texto da abertura sobe junto com o palco e some quando ele sai da tela
    sobre.style.transform = passou > 0 ? `translateY(${-passou}px)` : '';
    sobre.style.visibility = passou >= vh ? 'hidden' : '';
    if (passou <= 0) {                                   // de volta ao palco preso: tudo como antes
      if (!haviaCena || forcar) { cena.abertura(true, 0); ancoras.forEach((_, i) => cena.objeto(i, null)); cena.desenhar(); }
      haviaCena = true;
      return;
    }
    let ha = passou < vh;                                // a abertura ainda aparece enquanto o palco sai
    cena.abertura(ha, passou * porPx);
    if (infoObjetos) {
      const larga = innerWidth >= 720;
      const surge = larga ? suave(limita(passou / (vh * .5))) : 0;
      const some = suave(limita((vh * .6 - primeiraFaixa.getBoundingClientRect().top) / (vh * .4)));
      const espalha = surge * (1 - some);
      ancoras.forEach((el, i) => {
        const r = el.getBoundingClientRect();
        const naTela = r.bottom > -120 && r.top < vh + 120;
        const pousa = naTela ? suave(limita((vh * .92 - r.top) / (vh * .4))) : 0;   // 0 = espalhado, 1 = ao lado do número
        const peso = Math.max(espalha * (1 - pousa), pousa);
        if (peso < .01) { cena.objeto(i, null); return; }
        ha = true;
        const [ex, ey, ez, es, ery, erz] = ESPALHADOS[i];
        // espalhado: sai de onde o notebook está (que sobe com o palco) e vai para o seu lugar, girando meia volta
        const solto = {
          x: nbNaTela.x + (ex * cena.meiaLargura - nbNaTela.x) * surge, y: nbNaTela.y + passou * porPx + (ey - nbNaTela.y - passou * porPx) * surge,
          z: ez * surge, s: es, rx: .12, ry: ery - (1 - surge) * Math.PI, rz: erz,
        };
        // pousado: no centro da caixa de encaixe, de frente, virando um pouco conforme a faixa passa
        const meio = r.top + r.height / 2;
        const noLugar = {
          x: (r.left + r.width / 2 - innerWidth / 2) * porPx, y: (vh / 2 - meio) * porPx, z: 0, s: r.width * porPx / 1.75,
          rx: infoObjetos[i].heroi[0], ry: infoObjetos[i].heroi[1] + (meio / vh - .45) * -1.1, rz: 0,
        };
        const q = mistura(solto, noLugar, pousa);
        q.s *= Math.min(1, peso);
        cena.objeto(i, q);
      });
    }
    if (ha || haviaCena) cena.desenhar();
    haviaCena = ha;
  }
  gsap.ticker.add(() => aposOPalco(false));
  // os cinco objetos (objetos.js) só são baixados e montados na primeira rolagem: quem chama é o aplicar()
  function pedirObjetos() {
    cena.criarObjetos().then(info => { infoObjetos = info; aposOPalco(true); }).catch(erro => console.warn('Objetos 3D indisponíveis.', erro));
  }

  return {
    // Idioma ou sistema mudou: refaz indicador, linha miúda da plaqueta e a cena.
    redesenhar(mudouIdioma) {
      if (mudouIdioma) {
        sistemaMostrado = -1;
        logo.linha(cartao.querySelector('small').textContent);
        desenharLogo();
      }
      aplicar();
    },
    // Para o mergulho no hub: o notebook está na tela? E a pausa da cena enquanto a câmera é dele.
    naAbertura: () => scrollY <= gatilho.end + 2,
    pausar() { aplicar(); pausado = true; },
    retomar() { pausado = false; aplicar(); aposOPalco(true); },
  };
}
