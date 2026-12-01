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
import { iniciarPlaqueta } from './plaqueta.js';
import { iniciarEncaixe } from './encaixe.js';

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
// "AI LIBRARY" (só no estado biblioteca do capítulo 01), ai(dx, dy, s, z, esp): como o HUB, presa ao notebook, mas
//   dx, dy = borda esquerda do A, na linha de base; z = profundidade das nove letras (uma só).
const VOLTA = Math.PI * 2;
const ATRAS = [-2.6, -2.6, -2.6];
const H_NA_FRENTE = [-1.0, -2.6, -2.6]; // o H passa na frente da borda da tampa; U e B ficam atrás
const nb = (x, y, rx, ry, s, aberto, z = 0, rz = 0) => ({ x, y, z, rx, ry, rz, s, aberto });
const hub = (dx, dy, s, z = ATRAS, esp = .36, rz = 0) => ({ dx, dy, s, esp, rz, z });
const ai = (dx, dy, s, z = -1, esp = .06) => ({ dx, dy, s, z, esp });
const BIB = 'AI LIBRARY';

const CAPITULOS = [
  { // 01: notebook à direita, virado para o texto; HUB enorme atrás, B sangrando pela direita
    letras: '#E6E0CC',
    cena: [{
      em: 0, tela: 1,
      desk: { nb: nb(.44, -1.2, .38, -.28, 1, 108), hub: hub(-1.19, 1.18, 2.05, H_NA_FRENTE) },
      cel: { nb: nb(.08, .25, .38, -.28, .5, 108), hub: hub(-.52, .64, 1.15, ATRAS, .1) },   // no celular o H na frente da tampa parecia falha de desenho
    }],
    // Estado biblioteca (a página alterna com o hub; ver o LEIAME): a tela vira a 7 e "AI LIBRARY" entra antes do HUB,
    // formando "AI LIBRARY HUB". Tela larga: mesma linha de base; o HUB diminui (topo e H no lugar) só o que falta para a
    // linha ficar acima do texto do capítulo, e "AI LIBRARY" ocupa o vão até a margem (conta em poseBiblioteca: aqui, o
    // HUB e o "AI LIBRARY" maiores). Celular: "AI LIBRARY" numa linha acima do HUB, da largura dele; o notebook diminui um
    // pouco com a base no lugar, para o HUB continuar aparecendo acima da tampa como no estado hub.
    biblioteca: {
      tela: 7,
      desk: { nb: nb(.44, -1.2, .38, -.28, 1, 108), hub: hub(-1.19, 1.18, 2.05, H_NA_FRENTE), ai: ai(0, 0, .6, -1.0) },
      cel: { nb: nb(.08, .206, .38, -.28, .45, 108), hub: hub(-.52, .689, .845, ATRAS, .1), ai: ai(-.943, 1.6, .32, -2.6) },
    },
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
const ALTURAS_DE_ROLAGEM = 4;  // quanto se rola, em alturas de tela, para atravessar o palco preso (eram 5: rolagem demais por capítulo)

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

async function montarCena(canvas, gl) {
  const [THREE, { FontLoader }, { TextGeometry }, { RoomEnvironment }, { default: dadosFonte }] = await Promise.all([
    import('three'),
    import('three/addons/loaders/FontLoader.js'),
    import('three/addons/geometries/TextGeometry.js'),
    import('three/addons/environments/RoomEnvironment.js'),
    import('./nome_fonte.js'),
  ]);

  // O contexto é o mesmo que testou se há WebGL (ver CONTEXTO, nos modos): um contexto só na página inteira.
  const render = new THREE.WebGLRenderer({ canvas, context: gl }); // fundo transparente: o degradê é CSS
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
  render.shadowMap.autoUpdate = false;   // quem pede é o desenhar(), só com objeto à vista
  let sombraFeita = false;
  render.shadowMap.type = THREE.PCFShadowMap;
  sol.castShadow = true;
  Object.assign(sol.shadow.camera, { left: -6.5, right: 6.5, top: 5, bottom: -5, near: 1, far: 30 });
  sol.shadow.camera.updateProjectionMatrix();
  sol.shadow.bias = -.0005;
  sol.shadow.normalBias = .012;
  // Tamanho do mapa de sombra. O de 2048 px custava de 4 a 5 ms de GPU a cada quadro da passagem, mesmo vazio (Intel
  // UHD); o de 1024 com o raio pela metade (a mesma suavidade em unidades de cena) custa de 0,3 a 1,8 ms. Os objetos em
  // voo usam o de 1024; as fotos dos objetos pousados continuam tiradas com o de 2048 (ver fotografar).
  let emFoto = false;
  const sombraEm = (tam, raio) => {
    if (sol.shadow.mapSize.x === tam) return;
    sol.shadow.mapSize.set(tam, tam);
    sol.shadow.radius = raio;
    sol.shadow.map?.dispose();
    sol.shadow.map = null;
    sombraFeita = false;   // mapa novo: o próximo desenho o refaz
  };
  sombraEm(1024, 1.5);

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
  const costas = new THREE.Vector3(), normalCostas = new THREE.Vector3();   // ver desenhar(): o selo só vai à tela de costas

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
      render.initTexture(t);   // já sobe para a placa de vídeo: senão isso acontecia no quadro em que a tela aparece pela primeira vez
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
  // Cada objeto dos sistemas é feito de dezenas de pecinhas (desenhadas uma a uma, eram cerca de 250 chamadas de desenho
  // por quadro, contando a passada da sombra). Todas usam o mesmo material fosco, só muda a cor: aqui cada objeto vira
  // UMA malha, com a cor de cada pecinha gravada nos vértices, e os cinco usam um material só. São 5 chamadas, mais 5 na
  // passada da sombra (eram 32 + 32). A cor do vértice está no mesmo espaço linear da cor do material: o desenho é igual.
  const matObjetos = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, metalness: 0 });
  function juntarMalhas(grupo) {
    grupo.updateMatrixWorld(true);
    const volta = new THREE.Matrix4().copy(grupo.matrixWorld).invert(), partes = [];
    grupo.traverse(m => { if (m.isMesh) partes.push([(m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(new THREE.Matrix4().multiplyMatrices(volta, m.matrixWorld)), m.material.color]); });
    const total = partes.reduce((s, [g]) => s + g.attributes.position.count, 0);
    const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), cor = new Float32Array(total * 3);
    let o = 0;
    partes.forEach(([g, c]) => {
      pos.set(g.attributes.position.array, o); nor.set(g.attributes.normal.array, o);
      for (const fim = o + g.attributes.position.count * 3; o < fim; o += 3) { cor[o] = c.r; cor[o + 1] = c.g; cor[o + 2] = c.b; }
    });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
    const malha = new THREE.Mesh(geo, matObjetos);
    malha.castShadow = malha.receiveShadow = true;
    grupo.clear();
    grupo.add(malha);
  }
  const degrau = (a, b, v) => { v = limita((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const pousa = b => 1 + 2.5 * (b - 1) ** 3 + 1.5 * (b - 1) ** 2;                // chega passando um pouco do ponto
  function telaLisa() {
    for (const n in jogos) jogos[n].g.visible = false;
    tela.visible = true;
    fundoTela.visible = false;   // fica inteiro atrás da tela: só aparece na troca por peças
  }

  // ── Objetos 3D dos cinco sistemas (objetos.js): criados sob demanda, usados na passagem para a leitura.
  let objetos = null;

  // ── Palavra de cenário "HUB": uma malha só para as três letras (uma chamada de desenho; eram três), altura da
  // maiúscula = 1 antes da escala. Cada letra continua com posição, giro e tamanho próprios (cada uma numa
  // profundidade): a matriz de cada letra vai para o shader e cada vértice sabe de que letra é.
  // As nove letras de "AI LIBRARY" (estado biblioteca da primeira tela) entram na mesma malha, depois das do HUB (letras
  // 3 a 11): continua uma chamada de desenho. Fora desse estado ficam com escala zero e não chegam a gerar pixel.
  // A origem de cada uma é o meio da letra (ela gira em torno dele ao entrar); a do HUB continua a borda esquerda.
  const letras = [...'HUB', ...BIB.replace(' ', '')].map((ch, i) => {
    const g = texto3d(ch, 1, PROF_LETRA);
    g.computeBoundingBox();
    const meio = i < 3 ? 0 : (g.boundingBox.min.x + g.boundingBox.max.x) / 2;
    return { g: g.translate(-meio, 0, 0), m: new THREE.Object3D(), avanco: avanco(ch), direita: g.boundingBox.max.x + meio, meio };   // m: só guarda a pose da letra
  });
  const matLetras = new THREE.MeshLambertMaterial({ color: 0xe6e0cc });
  const matrizesLetras = { value: letras.map(() => new THREE.Matrix4()) };
  matLetras.onBeforeCompile = s => {
    s.uniforms.matLetra = matrizesLetras;
    s.vertexShader = `uniform mat4 matLetra[${letras.length}];\nattribute float letra;\n` + s.vertexShader
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n\tobjectNormal = mat3(matLetra[int(letra)]) * objectNormal;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n\ttransformed = (matLetra[int(letra)] * vec4(transformed, 1.0)).xyz;');
  };
  matLetras.customProgramCacheKey = () => 'hub';
  {
    const partes = letras.map(l => (l.g.index ? l.g.toNonIndexed() : l.g));
    const total = partes.reduce((s, g) => s + g.attributes.position.count, 0);
    const pos = new Float32Array(total * 3), nor = new Float32Array(total * 3), qual = new Float32Array(total);
    let o = 0;
    partes.forEach((g, i) => { const n = g.attributes.position.count; pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); qual.fill(i, o, o + n); o += n; });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('letra', new THREE.BufferAttribute(qual, 1));
    const palavra = new THREE.Mesh(geo, matLetras);
    palavra.frustumCulled = false;   // a caixa da malha é a das letras sem a pose: o teste de enquadramento erraria
    abertura.add(palavra);
  }
  const cores = CAPITULOS.map(c => new THREE.Color(c.letras));
  let meiaLargura = MEIA_ALTURA, alturaQuadro = 1;

  return {
    canvas, render, carregarTelas, pedirTela,
    set aoChegarTela(f) { aoChegarTela = f; },
    // Reaproveitadas pelo mergulho (câmera, tela, notebook).
    ferramentas: { THREE, camera, tela, matTela, notebook, desenhar: () => render.render(cena, camera) },
    get porPx() { return 2 * MEIA_ALTURA / alturaQuadro; },   // unidades de cena por pixel da janela, no plano z = 0
    get meiaLargura() { return meiaLargura; },
    // Ajusta o quadro. Sem argumentos, usa o tamanho do canvas na página.
    // Densidade: até 2 pixels por ponto; "teto" vira 1 no modo leve (ver o laço de medida na rolagem).
    teto: 2,
    tamanho(w = canvas.clientWidth, h = canvas.clientHeight, densidade = Math.min(devicePixelRatio, this.teto)) {
      render.setPixelRatio(densidade);
      render.setSize(w, h, false);
      alturaQuadro = h;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      meiaLargura = MEIA_ALTURA * camera.aspect;
    },
    // Aplica uma pose. "entrada" vai de 0 a 1 na abertura da página: a tampa abre e as letras assentam.
    // "bib" = pose de "AI LIBRARY" com bib.k de 0 (fora) a 1 (no lugar); sem ela as nove letras ficam com escala zero.
    pose(p, entrada = 1, bib = null) {
      const n = p.nb;
      notebook.position.set(n.x * meiaLargura, n.y, n.z);
      notebook.rotation.set(n.rx, n.ry, n.rz);
      notebook.scale.setScalar(n.s);
      tampa.rotation.x = Math.PI / 2 - rad(n.aberto) * entrada;
      // Letras: posição "aparente" no plano do notebook, levada à profundidade de cada uma com o tamanho compensado.
      const h = p.hub, cos = Math.cos(h.rz), sen = Math.sin(h.rz);
      let x = -letras[0].direita;
      letras.slice(0, 3).forEach((l, i) => {
        const k1 = limita(entrada * 1.4 - i * .2);
        const z = n.z + h.z[i] * n.s;
        const k = (DIST - z - PROF_LETRA * h.s) / DIST;
        const ax = n.x * meiaLargura + h.dx + x * h.s * cos;
        const ay = n.y + h.dy + x * h.s * sen - (1 - k1) * 1.4;   // na abertura as letras sobem de trás do notebook (de cima, cobririam a navegação)
        l.m.position.set(ax * k, ay * k, z);
        l.m.rotation.z = h.rz + (1 - k1) * .07;
        l.m.scale.setScalar(h.s * k);
        l.m.updateMatrix();
        matrizesLetras.value[i].copy(l.m.matrix);
        x += l.avanco + h.esp;
      });
      // "AI LIBRARY": da esquerda para a direita, cada letra vira de lado para a frente em torno do próprio meio e
      // assenta passando um pouco do ponto, como as peças da tela; na saída, o caminho inverso (a última sai primeiro).
      x = 0;
      let j = 3;
      for (const ch of BIB) {
        if (ch === ' ') { x += avanco(' '); continue; }
        const l = letras[j], m = matrizesLetras.value[j], c = bib ? limita((bib.k - (j - 3) * .05) / .6) : 0;
        if (c > 0) {
          const z = n.z + bib.z * n.s, k = (DIST - z - PROF_LETRA * bib.s) / DIST, e = pousa(c);
          l.m.position.set((n.x * meiaLargura + bib.dx + (x + l.meio) * bib.s) * k, (n.y + bib.dy) * k, z);
          l.m.rotation.set(0, (1 - e) * 1.4, 0);
          l.m.scale.setScalar(bib.s * k * degrau(0, .3, c));
          l.m.updateMatrix();
          m.copy(l.m.matrix);
        } else m.makeScale(0, 0, 0);
        x += l.avanco + (bib?.esp ?? 0);
        j++;
      }
    },
    // Medidas das letras com altura de maiúscula 1, para compor "AI LIBRARY HUB" (poseBiblioteca, na rolagem guiada):
    // a tinta do H, o espaço entre palavras e o avanço de "AI LIBRARY" sem o espaço entre letras.
    medidas: { tintaH: letras[0].direita - letras[0].g.boundingBox.min.x, espaco: avanco(' '), bib: avanco(BIB) },
    // Estado biblioteca (fundo quase preto): de 0 a 1, o grafite do notebook pega mais reflexo do estúdio e o contorno
    // dele aparece no escuro. As letras não mudam (não usam o ambiente).
    luz(f) { grafite.envMapIntensity = preto.envMapIntensity = tampo.material.envMapIntensity = brilho.envMapIntensity + f * .7; },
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
      fundoTela.visible = true;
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
      objetos.forEach(o => { juntarMalhas(o.grupo); o.grupo.visible = false; cena.add(o.grupo); });
      return objetos.map(o => ({ heroi: o.heroi, base: o.base }));
    },
    // Foto de um objeto pousado: desenha o quadro só com o objeto i na pose q e recorta o retângulo (x, y, w, h, em
    // pixels da janela). Sai idêntico ao que o canvas mostraria ali, porque é o próprio canvas. Devolve um <canvas> 2D.
    // Quem chama redesenha o quadro de verdade em seguida, na mesma tarefa: nada disto chega a aparecer.
    fotografar(i, q, x, y, w, h) {
      const antes = objetos.map(o => o.grupo.visible), aberta = abertura.visible, k = canvas.width / (canvas.clientWidth || 1);
      objetos.forEach((o, j) => { o.grupo.visible = j === i; });
      abertura.visible = false;
      this.objeto(i, q);
      emFoto = true;
      sombraEm(2048, 3);   // a foto fica com a sombra de sempre; o desenho seguinte, fora da foto, volta ao de 1024
      this.desenhar();
      emFoto = false;
      const foto = document.createElement('canvas');
      foto.width = Math.round(w * k); foto.height = Math.round(h * k);
      foto.getContext('2d').drawImage(canvas, Math.round(x * k), Math.round(y * k), foto.width, foto.height, 0, 0, foto.width, foto.height);
      objetos.forEach((o, j) => { o.grupo.visible = antes[j]; });
      abertura.visible = aberta;
      return foto;
    },
    // Deixa prontos, numa hora parada, os jogos de peças das telas (as do capítulo 4, ou as da troca hub e biblioteca) e
    // os programas de desenho deles: sem isto a primeira troca de tela montava as peças e compilava o programa no meio da
    // animação. Quem chama redesenha depois.
    aquecer(telas = [4, 5, 6]) {
      telas.forEach(jogoDe);
      for (const n in jogos) {
        jogos[n].g.visible = true;
        jogos[n].lista.forEach(q => { q.peca.visible = true; if (!q.frente.material.map && matTela.map) { q.frente.material.map = matTela.map; q.frente.material.needsUpdate = true; } });
      }
      render.compile(cena, camera);
      telaLisa();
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
    // Só para os testes (o medidor expõe a cena em window.__fps): retângulos na janela, em pixels, da tela do notebook e
    // de cada letra à vista, na pose do último desenho. [esquerda, topo, direita, base]
    caixas() {
      const v = new THREE.Vector3(), w = canvas.clientWidth, h = canvas.clientHeight;
      const caixa = (pontos, matriz) => {
        const r = [1e9, 1e9, -1e9, -1e9];
        pontos.forEach(p => {
          v.copy(p).applyMatrix4(matriz).project(camera);
          const x = (v.x + 1) / 2 * w, y = (1 - v.y) / 2 * h;
          r[0] = Math.min(r[0], x); r[1] = Math.min(r[1], y); r[2] = Math.max(r[2], x); r[3] = Math.max(r[3], y);
        });
        return r.map(Math.round);
      };
      const cantos = b => [0, 1, 2, 3, 4, 5, 6, 7].map(i => new THREE.Vector3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z));
      abertura.updateMatrixWorld(true);
      if (!tela.geometry.boundingBox) tela.geometry.computeBoundingBox();
      const m = new THREE.Matrix4();
      return {
        tela: caixa(cantos(tela.geometry.boundingBox), tela.matrixWorld),
        letras: letras.map((l, i) => {
          m.multiplyMatrices(abertura.matrixWorld, matrizesLetras.value[i]);
          return m.elements[0] || m.elements[5] ? { letra: i < 3 ? 'HUB'[i] : BIB.replace(' ', '')[i - 3], caixa: caixa(cantos(l.g.boundingBox), m) } : null;
        }).filter(Boolean),
      };
    },
    // Celular baixo: topo do HUB e base do notebook na pose p, em fração da altura do quadro (o campo vertical da câmera
    // é fixo: a fração não muda com a janela). Deixa a pose p aplicada; quem chama aplica a de verdade em seguida.
    faixa(p) {
      this.pose(p);
      abertura.updateMatrixWorld(true);
      camera.updateMatrixWorld();   // antes do primeiro desenho a câmera ainda está na origem
      const v = new THREE.Vector3(), m = new THREE.Matrix4();
      if (!base.geometry.boundingBox) base.geometry.computeBoundingBox();
      const ys = (b, mat) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).applyMatrix4(mat).project(camera).y);
      const alto = Math.max(...[0, 1, 2].flatMap(i => ys(letras[i].g.boundingBox, m.multiplyMatrices(abertura.matrixWorld, matrizesLetras.value[i]))));
      return { topo: (1 - alto) / 2, base: (1 - Math.min(...ys(base.geometry.boundingBox, base.matrixWorld))) / 2 };
    },
    desenhar() {
      if (!emFoto) sombraEm(1024, 1.5);
      // O monograma das costas da tampa só é desenhado quando a câmera vê as costas (nas voltas do notebook); de frente,
      // a própria tampa o esconde inteiro.
      tampa.updateWorldMatrix(true, false);
      costas.set(0, A / 2, -ESP_TAMPA).applyMatrix4(tampa.matrixWorld);
      selo.visible = normalCostas.set(0, 0, -1).transformDirection(tampa.matrixWorld).dot(costas.subVectors(camera.position, costas)) > 0;
      // o mapa de sombra só serve aos objetos dos sistemas: sem nenhum à vista (a abertura inteira), não é refeito
      // (o primeiro desenho sempre faz o mapa: sem nenhum mapa feito, os materiais iluminados não aparecem)
      if (!sombraFeita || objetos?.some(o => o.grupo.visible)) { render.shadowMap.needsUpdate = true; sombraFeita = true; }
      render.render(cena, camera);
    },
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

// ───────────────────────── 4. LOGOTIPO ─────────────────────────
// A plaqueta do logotipo mora no plaqueta.js: imagens prontas da plaqueta 3D num cartão de CSS 3D, sem WebGL.

// ───────────────────────── 5. MODOS ─────────────────────────
const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Só para teste: "?sem3d" força o caminho sem WebGL; "?semencaixe" desliga o encaixe (o da abertura, por capítulo, e o da leitura).
// Com movimento reduzido a página é a estática (imagens das telas) e o three.js nem é baixado.
// Modo leve (ver rolagemGuiada): começa ligado só com "?leve" (teste); "?leve=0" nunca liga. Pela contagem de núcleos
// ou de memória, não: celular bom informa 4 e a cena nascia borrada.
const PEDIDO_LEVE = new URLSearchParams(location.search).get('leve');
const LEVE_DE_SAIDA = PEDIDO_LEVE !== null && PEDIDO_LEVE !== '0';
// O contexto WebGL nasce aqui, já no canvas da cena e com os atributos dela: o teste "tem WebGL?" não cria um segundo
// contexto (eram dois: um de teste, jogado fora, e o da cena). Alta performance: em notebook com duas placas, a dedicada.
// Antisserrilhado: o atributo é do contexto e não muda depois; no modo leve desde o começo, a cena nasce sem ele.
const CONTEXTO = { alpha: true, antialias: !LEVE_DE_SAIDA, powerPreference: 'high-performance', stencil: false };
const gl = !movimentoReduzido && !/[?&]sem3d/.test(location.search) ? document.getElementById('cena')?.getContext('webgl2', CONTEXTO) : null;
const temGL = !!gl;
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
  try { cena = await montarCena(document.getElementById('cena'), gl); await cena.pedirTela(CAPITULOS[0].cena[0].tela, sufixo()); }
  catch (erro) { cena = null; console.warn('Cena 3D indisponível, seguindo no modo estático.', erro); }
}

// Só para medir: "?fps" mostra o tempo por quadro e o tempo de assentamento (medidor.js, baixado só nesse caso).
if (cena && /[?&]fps(&|=|$)/.test(location.search)) (await import('./medidor.js')).ligar(cena);

// Página estática (sem WebGL ou com movimento reduzido): os capítulos continuam empilhados, como no HTML puro,
// e a imagem de cada um é a tela do sistema.
// (no capítulo 01, a do projeto que a página mostra: a troca de idioma não volta a imagem para o hub)
const telaDoCapitulo = i => (i === N - 1 ? livre.tela : i === 0 && html.dataset.projeto === 'biblioteca' ? CAPITULOS[0].biblioteca.tela : CAPITULOS[i].cena[0].tela);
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
if (comEncaixe) iniciarEncaixe();   // depois do palco preso e da leitura: a página não descansa com a divisa de duas seções no meio da tela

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
  const plaqueta = await iniciarPlaqueta(cartao);   // a plaqueta do logotipo (plaqueta.js)
  html.classList.add('tem-3d'); // prende o palco e sobrepõe os capítulos; o cartão HTML fica só para leitor de tela
  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true }); // a barra de endereço do celular não refaz o layout

  const estado = { p: 0, entrada: 0 };            // p = progresso da rolagem presa, de 0 a 1
  let mostrado = -1, sistemaMostrado = -1, noCinco = false;
  let pausado = false;         // durante o mergulho no hub, a rolagem não redesenha a cena
  let rolou = false;           // antes da primeira rolagem só se baixa o que o capítulo 1 mostra
  let preparado = false, relogioPreparo = 0;   // preparo numa hora parada (jogos de peças, objetos dos sistemas): ver preparar()
  let fotosProntas = false, relogioFotos = 0, larguraDasFotos = 0, alturaDasFotos = 0;  // fotos dos objetos pousados: ver fotografarObjetos()
  // Modo leve: densidade 1 e nada 3D na leitura (os objetos dos sistemas aparecem só como foto, sem o voo a partir do
  // notebook; sem objeto 3D à vista, o mapa de sombra não é refeito). Começa ligado só com "?leve" (LEVE_DE_SAIDA, e aí
  // também sem antisserrilhado) e liga sem recarregar se a abertura não acompanhar a rolagem (laço de medida).
  let leve = LEVE_DE_SAIDA;
  if (leve) cena.teto = 1;
  cena.modoLeve = () => leve;   // o medidor (?fps) mostra
  let navegando = false, fimDaNavegacao = 0;   // rolagem pedida por clique em andamento: o encaixe espera
  marcador.aoNavegar = () => { navegando = true; clearTimeout(fimDaNavegacao); fimDaNavegacao = setTimeout(() => { navegando = false; }, 1800); };
  let gatilho = null;          // o ScrollTrigger que prende o palco
  let nbNaTela = { x: 0, y: 0 }; // onde o notebook está (unidades de cena): os objetos nascem dali
  let tcAtual = 0;             // capítulo corrente do último aplicar(), com fração na passagem (0 = parado no 01)
  const projeto = { t: html.dataset.projeto === 'biblioteca' ? 1 : 0 };   // primeira tela: 0 hub, 1 biblioteca (ver trocarProjeto)
  // Rolagem guardada no próprio evento de rolagem: ler scrollY depois de escrever estilo obrigava o navegador a
  // refazer o estilo ali mesmo, no meio do quadro.
  let yRolagem = scrollY;
  addEventListener('scroll', () => { yRolagem = scrollY; }, { passive: true });
  // Estilo só é escrito quando o valor muda (o último valor escrito em cada elemento fica guardado aqui).
  const escritos = new WeakMap();
  const escreve = (el, prop, v) => { const e = escritos.get(el) ?? escritos.set(el, {}).get(el); if (e[prop] !== v) el.style[prop] = e[prop] = v; };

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
    sobre.append(c.bloco);   // o fundo de cada capítulo é camada própria só na abertura (abertura.css, .fundo)
  });
  sobre.append(indicador.caixa);

  // Estado biblioteca na tela larga: "AI LIBRARY HUB" numa linha de base só. O HUB diminui com o topo e a borda direita
  // do H no lugar até a linha de base ficar 28 px acima do bloco de texto do capítulo (a página mede o bloco, que muda
  // com a janela, as fontes e o idioma); "AI LIBRARY" ocupa, na mesma linha de base, o vão entre a margem do texto e o H,
  // sem passar do tamanho da pose. No celular vale a pose da tabela (AI LIBRARY acima do HUB). Nos dois, "AI LIBRARY"
  // diminui se o topo dela fosse chegar a 16 px da plaqueta (janela baixa).
  let bloco01 = { topo: innerHeight, margem: 72, logo: 104 };
  const medirBloco = () => { bloco01 = { topo: caps[0].bloco.offsetTop, margem: caps[0].bloco.offsetLeft, logo: cartao.offsetTop + cartao.offsetHeight }; };
  function poseBiblioteca(modo, aj) {
    const pb = CAPITULOS[0].biblioteca[modo], { nb: n, hub: h, ai: q } = pb, u = cena.porPx;
    const y = px => (MEIA_ALTURA - px * u) - n.y;                       // altura no quadro -> unidades, a partir do notebook
    let teto = y(bloco01.logo + 16);
    if (aj) teto = (teto + n.y - aj.para) / aj.c + aj.de - n.y;          // a pose ainda vai diminuir (ajusteCel)
    if (modo === 'cel') return { ...pb, ai: { ...q, s: Math.max(0, Math.min(q.s, teto - q.dy)) } };
    const m = cena.medidas, mw = cena.meiaLargura;
    const topo = h.dy + h.s, s = Math.max(.5, Math.min(h.s, topo - y(bloco01.topo - 28))), dy = topo - s;
    const largura = m.bib + 8 * q.esp + m.espaco;                         // "AI LIBRARY" e o espaço até o H
    const hEsq = h.dx - m.tintaH * s, vao = hEsq - (-mw + bloco01.margem * u - n.x * mw);
    const sa = Math.max(.2, Math.min(q.s, vao / largura, teto - dy));
    return { nb: n, hub: { ...h, s, dy }, ai: { ...q, s: sa, dx: hEsq - largura * sa, dy } };
  }

  // Celular baixo (Safari do iPhone com as barras, Android com a barra do Chrome): o bloco do 01 se apoia embaixo e, com
  // a pílula, chegava no notebook. A composição do 01 diminui até a base do notebook ficar 6 px acima do bloco, com o topo
  // das letras (HUB; no estado biblioteca, "AI LIBRARY" no tamanho da pose, que antes encolhia sozinha até sumir) a 16 px
  // da plaqueta ou abaixo. Onde já cabe (celular alto, tela larga), o estado hub não muda. Medidas no quadro (100svh), não
  // na janela: a barra do Safari some na rolagem e a janela cresce, o quadro não.
  let faixa01 = null;
  function ajusteCel() {
    const pbib = CAPITULOS[0].biblioteca.cel;
    faixa01 ??= { hub: cena.faixa(PARADAS[0].cel), bib: cena.faixa(pbib) };
    const u = cena.porPx, H = 2 * MEIA_ALTURA / u, livre = bloco01.topo - 6, mundo = px => MEIA_ALTURA - px * u;
    const ajuste = (topo, base, novoTopo, min) => ({ c: Math.min(1, Math.max(min, (livre - novoTopo) / (base - topo))), de: mundo(topo), para: mundo(novoTopo) });
    const topoHub = faixa01.hub.topo * H, topoBib = (MEIA_ALTURA - pbib.nb.y - pbib.ai.dy - pbib.ai.s) / u;   // maiúscula = 1
    return { hub: ajuste(topoHub, faixa01.hub.base * H, Math.max(topoHub, bloco01.logo + 16), .4),
      bib: ajuste(topoBib, faixa01.bib.base * H, Math.max(topoBib, bloco01.logo + 16), .4) };
  }
  const encolhe = (p, { c, de, para }) => ({ ...p,
    nb: { ...p.nb, x: p.nb.x * c, y: para + (p.nb.y - de) * c, s: p.nb.s * c },
    hub: { ...p.hub, dx: p.hub.dx * c, dy: p.hub.dy * c, s: p.hub.s * c },
    ...(p.ai && { ai: { ...p.ai, dx: p.ai.dx * c, dy: p.ai.dy * c, s: p.ai.s * c } }) });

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
    tcAtual = tc;

    // Primeira tela no estado biblioteca (projeto.t de 0 a 1, ver trocarProjeto): a pose do capítulo 01 vai para a da
    // biblioteca e "AI LIBRARY" entra. Saindo do capítulo, tudo isso some até 35% da passagem: o 02 entra como sempre.
    const bib = CAPITULOS[0].biblioteca, fica = a.cap === 0 ? 1 - suave(limita(linear / .35)) : 0;
    const aj = modo === 'cel' && a.cap === 0 ? ajusteCel() : null;   // celular baixo: o 01 cabe acima do bloco
    const pb0 = fica && projeto.t > 0 ? poseBiblioteca(modo, aj?.bib) : null, pb = pb0 && aj?.bib ? encolhe(pb0, aj.bib) : pb0;
    const ph = aj?.hub ? encolhe(a[modo], aj.hub) : a[modo];
    const pa = pb ? mistura(ph, pb, suave(limita((projeto.t - .1) / .5)) * fica) : ph;
    // Cena: pose misturada entre as duas paradas.
    const p = mistura(pa, b[modo], f);
    const giro = Math.min(1, Math.abs(b[modo].nb.ry - pa.nb.ry) / 3);
    p.nb.aberto -= Math.sin(Math.PI * f) * 26 * giro;   // numa volta inteira, a tampa fecha um pouco no meio
    // Capítulo 5: o giro do visitante entra por cima da pose, e some ao sair do capítulo.
    const peso5 = limita((tc - (N - 1.5)) * 2);
    p.nb.ry += livre.ry * peso5;
    p.nb.rx += livre.rx * peso5;
    cena.pose(p, estado.entrada, pb && projeto.t > .35 ? { ...pb.ai, k: limita((projeto.t - .35) / .65) * fica } : null);
    cena.luz(suave(projeto.t) * fica);
    nbNaTela = { x: p.nb.x * cena.meiaLargura, y: p.nb.y };
    // texturas sob demanda: a desta parada, a da próxima e a da seguinte
    if (!rolou && (estado.p > .001 || yRolagem > 2)) rolou = true;
    if (rolou && !preparado) agendarPreparo();
    if (rolou) {
      cena.pedirTela(b.tela, sufixo());
      if (PARADAS[k + 2]) cena.pedirTela(PARADAS[k + 2].tela, sufixo());
    }
    const tela01 = projeto.t >= .5 ? bib.tela : PARADAS[0].tela;   // a tela do capítulo 01 no estado atual
    if (perto.cap === N - 1 && troca.t < 1) {
      cena.pecas(troca.de, troca.para, sufixo(), troca.t);                     // capítulo 5: pílula clicada, versão curta
    } else if (a.cap === b.cap) {
      cena.pecas(a.tela, b.tela, sufixo(), limita((linear - .1) / .8));        // capítulo 4: a tela se desmonta e a próxima se junta
    } else if (a.cap === 0 && linear < .002 && projeto.t > 0 && projeto.t < 1) {
      // capítulo 01 parado, trocando de projeto: a tela do hub se desmonta e a da biblioteca se junta (a volta é o
      // caminho inverso); no modo leve, só a tela escurecendo no meio
      if (leve) cena.tela(tela01, sufixo(), 1 - .85 * Math.sin(Math.PI * projeto.t) ** 2);
      else cena.pecas(PARADAS[0].tela, bib.tela, sufixo(), projeto.t);
    } else {
      // Entre capítulos a troca acontece de costas ou com a tela escurecendo no meio, para não ser um corte seco.
      cena.tela(perto.cap === N - 1 ? livre.tela : perto.cap === 0 ? tela01 : perto.tela, sufixo(), 1 - .85 * Math.sin(Math.PI * linear) ** 2);
    }
    cena.corLetras(a.cap, b.cap, f);
    cena.desenhar();
    // As camadas laterais folheiam junto com a troca de capítulo. Vem antes das escritas abaixo: o marcador lê a
    // rolagem, e ler depois delas obrigava o navegador a refazer o estilo no meio do quadro.
    marcador.posicao = tc;
    marcador.atualizar();

    // Camada HTML: o fundo do capítulo seguinte entra por cima; o texto some rápido e o próximo entra no fim.
    // Fundo ainda transparente, ou já coberto pelo seguinte inteiro, sai da pintura (visibility): no máximo dois
    // fundos de tela cheia na composição (eram até cinco, empilhados). Bloco invisível não muda de posição.
    caps.forEach((c, j) => {
      // o texto sai nos primeiros 30% da passagem e entra nos últimos 30%
      const d = tc - j, visivel = limita(1 - Math.abs(d) / .3), fundo = suave(limita(d + 1));
      escreve(c.fundo, 'opacity', fundo.toFixed(4));
      escreve(c.fundo, 'visibility', fundo <= 0 || (j < N - 1 && d >= 1) ? 'hidden' : '');
      escreve(c.bloco, 'opacity', visivel.toFixed(4));
      if (visivel > 0 || !escritos.get(c.bloco).transform) escreve(c.bloco, 'transform', `translateY(${(-d * 60).toFixed(1)}px)`);
      c.bloco.classList.toggle('ativo', visivel > .6);
      if (j === 3) escreve(indicador.caixa, 'opacity', visivel.toFixed(4));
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

    // Capítulo 5: os controles só recebem foco e clique quando ele está na tela (e o palco ainda não soltou).
    noCinco = tc > N - 1.1 && (!gatilho || yRolagem <= gatilho.end + 10);
    if (controles.inert === noCinco) controles.inert = !noCinco;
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

  // ── Primeira tela: o hub ou a biblioteca. A página é dona do tempo e da escolha e avisa por evento (contrato no
  // LEIAME); aqui só a cena. Parado no capítulo 01, a troca anda 1,5 s: a tela do hub se desmonta nas peças e a da
  // biblioteca se junta, o HUB abre espaço e "AI LIBRARY" vira para a frente letra a letra; a volta é o caminho inverso.
  // "imediato" = sem animação. Na passagem para o 02, antes da metade, a troca é curta e sem peças; mais longe (ou no
  // mergulho) só guarda o estado: nada do 01 está à vista. No fim avisa "portfolio:projeto-pronto" com o mesmo detail.
  const bibTela = CAPITULOS[0].biblioteca.tela;
  let pedidoProjeto = 0;
  async function trocarProjeto(detail = {}) {
    const alvo = detail.projeto === 'biblioteca' ? 1 : 0, meu = ++pedidoProjeto;
    const pronto = () => { if (meu === pedidoProjeto) document.dispatchEvent(new CustomEvent('portfolio:projeto-pronto', { detail })); };
    gsap.killTweensOf(projeto);
    if (pausado || tcAtual >= .5 || (detail.imediato && tcAtual < .002)) {
      projeto.t = alvo;
      if (!pausado && tcAtual < 1) aplicar();
      pronto();
      return;
    }
    // nunca tela preta: a troca espera a textura da biblioteca (se ela não vier, fica a do hub e o resto anda)
    if (alvo) await cena.pedirTela(bibTela, sufixo()).catch(() => {});
    if (meu !== pedidoProjeto) return;   // outro pedido chegou enquanto a textura vinha
    const parado = tcAtual < .002 && !pausado;
    gsap.to(projeto, { t: alvo, duration: (parado ? 1.5 : .3) * Math.abs(alvo - projeto.t), ease: 'none', onUpdate: aplicar, onComplete: pronto });
  }
  document.addEventListener('portfolio:projeto', e => trocarProjeto(e.detail));
  // A textura da biblioteca não disputa a primeira pintura: é pedida 2 s depois, numa hora ociosa. Chegando, os jogos de
  // peças da troca (telas 1 e 7) ficam prontos: sem isso a primeira troca montava e compilava no meio da animação.
  const ocioso = f => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 2000 }) : f());
  setTimeout(() => ocioso(() => cena.pedirTela(bibTela, sufixo()).then(() => { cena.aquecer([PARADAS[0].tela, bibTela]); aplicar(); }, () => {})), 2000);

  // Máquina que não acompanha de verdade: rolando a abertura, se a média de 40 quadros passar do dobro do intervalo da
  // tela (uns 33 ms a 60 Hz) em duas medidas seguidas, liga o modo leve sem recarregar: densidade 1 e os objetos da
  // leitura só como foto. Só liga. Não vale no celular nem com "?leve=0". (Com 1,25 vez ligava num notebook comum.)
  let somaQuadros = 0, nQuadros = 0, quadroAntes = 0, menorQuadro = 1e9, medidasRuins = 0;
  gsap.ticker.add(() => {
    const agora = performance.now(), dt = agora - quadroAntes;
    quadroAntes = agora;
    if (leve || PEDIDO_LEVE === '0' || innerWidth < 720 || dt > 200 || !gatilho?.isActive || Math.abs(gatilho.getVelocity()) < 50) { somaQuadros = nQuadros = 0; return; }   // só conta rolando
    menorQuadro = Math.min(menorQuadro, dt);
    somaQuadros += dt;
    if (++nQuadros < 40) return;
    const media = somaQuadros / nQuadros;
    somaQuadros = nQuadros = 0;
    if (media <= 2 * Math.max(14, Math.min(16.7, menorQuadro))) { medidasRuins = 0; return; }
    if (++medidasRuins < 2) return;
    leve = true;
    if (cena.teto > 1) { cena.teto = 1; cena.tamanho(); aplicar(); }
    aposOPalco(true);   // os objetos da leitura passam a ser só foto
  });
  cena.tamanho();
  medirBloco();
  aplicar();
  addEventListener('resize', () => { cena.tamanho(); medirBloco(); aplicar(); aposOPalco(true); });
  // o bloco do capítulo 01 muda de altura com as fontes e o idioma: a composição da biblioteca acompanha
  new ResizeObserver(() => { medirBloco(); if ((projeto.t > 0 || innerWidth < 720) && tcAtual < .35) aplicar(); }).observe(caps[0].bloco);
  marcador.aoMudar = plaqueta.girar;   // troca de capítulo ou de seção: a plaqueta dá uma volta

  // Abertura: a tampa abre, as letras assentam e a plaqueta dá uma volta.
  if (!soCapa) {
    gsap.to(estado, { entrada: 1, duration: 1.8, ease: 'power3.out', delay: .15, onUpdate: aplicar });
    gsap.delayedCall(.3, plaqueta.girar);
  }

  // Rolagem: o palco fica preso e a rolagem percorre as paradas; a cena segue a rolagem com 0,1 s de atraso (o passo da
  // roda chega suave). Depois da última parada, o palco solta e a página segue normalmente. O encaixe vem logo abaixo.
  gatilho = gsap.to(estado, {
    p: 1, ease: 'none', onUpdate: aplicar,
    scrollTrigger: {
      trigger: palco, start: 'top top', end: () => '+=' + innerHeight * ALTURAS_DE_ROLAGEM, pin: true, scrub: .1, invalidateOnRefresh: true,
      onLeave: aplicar, onEnterBack: aplicar,   // ao soltar o palco, o capítulo 5 deixa de ser interativo (e o giro automático para)
      onRefresh: st => { marcador.fimDoPalco = st.end; },   // o contador sabe onde a abertura acaba
    },
  }).scrollTrigger;
  marcador.fimDoPalco = gatilho.end;
  // Clique numa camada da abertura: vai à posição de rolagem em que o capítulo fica parado.
  // O salto é imediato: quem faz a passagem suave é a própria cena, que segue a rolagem com atraso. Com rolagem
  // suave aqui, o encaixe da abertura às vezes pegava a página no meio do caminho e a puxava de volta.
  marcador.irPara = i => scrollTo({ top: gatilho.start + CAPITULOS[i].cena[0].em * (gatilho.end - gatilho.start), behavior: 'instant' });

  // ── Encaixe da abertura (era o snap do ScrollTrigger, que esperava a velocidade zerar: 0,65 a 1,1 s até parar).
  // Depois de um gesto (um passo da roda, uma tecla, o fim de um deslize), a página vai até a próxima parada no sentido
  // do gesto; gesto menor que 36 px (ou que 8% do caminho até a próxima parada) volta à parada de onde saiu. A página
  // nunca descansa no meio de uma troca de capítulo nem com peças soltas no capítulo 4. Espera 80 ms sem roda, tecla
  // nem rolagem (mais, até 250 ms, se os passos do gesto chegam espaçados) e anda de 0,25 a 0,35 s, freando no fim, sem
  // passar do ponto. Rolagem contínua nunca é pega no meio
  // (cada evento adia o encaixe) e, se a pessoa voltar a rolar durante o encaixe, ele cede na hora. Dedo ou botão do
  // mouse apertado: espera soltar. Não age em rolagem pedida por clique (navegando), em Home e End nem no mergulho.
  // Só vale com o palco preso; depois dele quem encaixa é o encaixe.js.
  function encaixarAbertura() {
    const ESPERA = 80;
    let sentido = 1, relogio = 0, apertado = false, anda = null, yVisto = scrollY, ultimoGesto = -1e9, pausaAte = 0, maiorPausa = 0;
    const alvo = y => {
      const ini = gatilho.start, total = gatilho.end - ini, v = (y - ini) / total;
      const k = Math.max(0, PARADAS.findLastIndex(s => s.em <= v + 1e-4)), a = PARADAS[k].em, b = PARADAS[k + 1]?.em;
      if (b === undefined) return gatilho.end;
      const f = (v - a) / (b - a), lim = Math.min(.08, 36 / ((b - a) * total));
      return Math.round(ini + total * (sentido >= 0 ? (f > lim ? b : a) : (f < 1 - lim ? a : b)));
    };
    // PageDown, PageUp, Espaço e deslize do dedo andam uma tela ou mais: o alvo fica na parada vizinha da de onde o gesto
    // saiu (senão uma parada passava sem aparecer). Roda e setas seguem pela posição em que a página parou.
    let origem = null;
    const vizinha = y0 => {
      const ini = gatilho.start, total = gatilho.end - ini, v0 = (y0 - ini) / total;
      const k0 = PARADAS.reduce((m, s, i) => (Math.abs(s.em - v0) < Math.abs(PARADAS[m].em - v0) ? i : m), 0), k = k0 + sentido;
      return k < 0 || k >= PARADAS.length ? null : Math.round(ini + total * PARADAS[k].em);   // null: depois da última, é a leitura
    };
    const cede = () => { if (anda) { cancelAnimationFrame(anda.id); anda = null; } };
    // A espera cresce com a maior pausa entre dois eventos do mesmo gesto (até 250 ms): em máquina lenta os passos da roda
    // chegam espaçados (um a cada quadro, de 50 a 130 ms com a CPU 4x mais lenta), e com os 80 ms fixos o encaixe partia no
    // meio da rolagem e puxava a página para trás (medido em 27/11). Com a roda a 33 ms por passo continua 80 ms.
    const agendar = () => { clearTimeout(relogio); relogio = setTimeout(encaixar, Math.min(250, Math.max(ESPERA, 2 * maiorPausa))); };
    function encaixar() {
      cede();
      const de = scrollY;
      // (o gesto de página que saiu da última parada para fora do palco volta à parada vizinha da de onde saiu)
      const v = origem !== null && origem <= gatilho.end + 2 ? vizinha(origem) : null;
      if (pausado || navegando || apertado || performance.now() < pausaAte || de < gatilho.start || (de > gatilho.end && v === null)) return;
      let para = de > gatilho.end ? v : alvo(de);
      if (v !== null) para = sentido >= 0 ? Math.min(para, v) : Math.max(para, v);
      const dist = para - de;
      if (Math.abs(dist) < 2) { origem = null; return; }
      const dur = Math.min(350, 250 + 120 * Math.abs(dist) / innerHeight), t0 = performance.now();
      const passo = agora => {
        const f = Math.min(1, (agora - t0) / dur);
        yVisto = anda.y = Math.round(de + dist * (1 - (1 - f) ** 2));   // freia no fim (power2.out)
        scrollTo({ top: anda.y, behavior: 'instant' });
        if (f < 1) anda.id = requestAnimationFrame(passo); else { anda = null; origem = null; }
      };
      anda = { y: de, para, id: requestAnimationFrame(passo) };
    }
    const gesto = s => {
      const agora = performance.now(), pausa = agora - ultimoGesto;
      maiorPausa = pausa < 300 ? Math.max(maiorPausa, pausa) : 0;   // gesto novo zera
      ultimoGesto = agora; if (s) sentido = s; cede(); agendar();
    };
    addEventListener('wheel', e => { origem = null; gesto(Math.sign(e.deltaY)); }, { passive: true });
    addEventListener('keydown', e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.target.closest?.('input,textarea,select,[contenteditable]')) return;
      if (e.key === 'Home' || e.key === 'End') { cede(); pausaAte = performance.now() + 1500; return; }
      const s = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, ' ': e.shiftKey ? -1 : 1 }[e.key];
      if (!s) return;
      // (tecla segurada: sem limite; de novo durante o encaixe: parte da parada para onde ele ia)
      if (/^(PageDown|PageUp| )$/.test(e.key)) origem = e.repeat ? null : anda ? anda.para : scrollY; else origem = null;
      gesto(s);
    });
    const aperta = () => { apertado = true; cede(); }, solta = () => { if (apertado) { apertado = false; agendar(); } };
    addEventListener('touchstart', () => { origem = anda ? anda.para : scrollY; aperta(); }, { passive: true });
    addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button === 0) { origem = null; aperta(); } }, { passive: true });
    ['touchend', 'touchcancel', 'pointerup', 'pointercancel'].forEach(ev => addEventListener(ev, solta, { passive: true }));
    // Rolagem que não é do próprio encaixe: cede. A rolagem que o navegador faz logo depois de um passo da roda ou de uma
    // tecla não adia o encaixe (a espera conta do gesto, não do fim da animação do navegador); a que vem sem gesto
    // recente (inércia do dedo, barra de rolagem) adia, e o sentido passa a ser o do movimento.
    addEventListener('scroll', () => {
      const y = scrollY;
      if (Math.abs(y - yVisto) < 1) return;   // folga: em tela de densidade 1,25 ou 1,5 a rolagem cai no pixel da tela, não no pedido
      const interrompeu = !!anda, desde = performance.now() - ultimoGesto;
      cede();
      if (desde > 300) sentido = Math.sign(y - yVisto);
      yVisto = y;
      if (interrompeu || desde > 120) agendar();
    }, { passive: true });
  }
  if (comEncaixe) encaixarAbertura();

  // ── Depois do palco: a abertura sobe com a rolagem e os cinco objetos dos sistemas fazem a passagem para a leitura.
  // Tela larga: os objetos nascem do notebook e se espalham enquanto o palco sai; cada um pousa ao lado do número
  // gigante da sua faixa. Celular (versão simplificada): não há o espalhar nem o voo, só o objeto ao lado do número,
  // e ele é sempre a foto (nada 3D na leitura do celular).
  // Tudo é função da rolagem: sem laço de animação, e nada é desenhado quando não há nada da cena na tela.
  const ancoras = [...document.querySelectorAll('.leitura .faixa .objeto')];
  const primeiraFaixa = document.querySelector('.leitura .faixa');
  //                   x      y     z    s    ry    rz   (x = fração da meia largura; o resto em unidades de cena)
  const ESPALHADOS = [[.12, 1.35, -1.0, .62, .35, -.08],   // NF Autônoma
                      [.50, -1.80, 0, .56, .50, .06],      // GRIA
                      [.86, 1.25, -1.5, .66, -.40, .10],   // RH
                      [.14, -1.55, .5, .58, -.50, 0],      // BI de Vendas
                      [.84, -1.45, -.5, .60, .30, .12]];   // AUTO CRM
  const POUSO = .52;   // o objeto termina de pousar quando o topo da caixa de encaixe chega a esta fração da altura da janela
  const pousados = ancoras.map(() => false);
  // Topo de cada caixa onde ela fica parada (com a faixa no alto da janela; sem vitrine presa, o ponto de pouso): a foto
  // é tirada na pose dali e só aparece quando a caixa chega ali, então a troca do 3D pela foto não se vê.
  const repouso = ancoras.map(() => Infinity), escalas = ancoras.map(() => 1);
  // pose do objeto i no lugar dele: no centro da caixa de encaixe (cx, meio, em pixels da janela), de frente
  const poseNoLugar = (i, cx, meio, largura, vh, porPx) => ({
    x: (cx - innerWidth / 2) * porPx, y: (vh / 2 - meio) * porPx, z: 0, s: largura * porPx / 1.75,
    rx: infoObjetos[i].heroi[0], ry: infoObjetos[i].heroi[1] + (meio / vh - .45) * -1.1, rz: 0,
  });
  let infoObjetos = null, ultimoY = -1, haviaCena = true, depoisDoPalco = false, cenaNaLeitura = false;
  function aposOPalco(forcar) {
    if (pausado || !gatilho) return;
    const y = scrollY;
    if (!forcar && y === ultimoY) return;
    ultimoY = y;
    // muito depois da última faixa não há nada 3D: nem lê posições (a leitura rola sem custo de script)
    if (!forcar && !haviaCena && y > fimDos3D) return;
    const vh = innerHeight, passou = y - gatilho.end, porPx = cena.porPx;
    // a camada de texto da abertura sobe junto com o palco e some quando ele sai da tela
    sobre.style.transform = passou > 0 ? `translateY(${-passou}px)` : '';
    sobre.style.visibility = passou >= vh ? 'hidden' : '';
    if (passou <= 0) {                                   // de volta ao palco preso: tudo como antes
      // (também vindo direto da passagem com objetos no ar, num salto para a abertura: antes eles ficavam desenhados
      // por cima dela, com a abertura ainda deslocada para cima)
      if (!haviaCena || forcar || depoisDoPalco) { cena.canvas.style.visibility = ''; cena.abertura(true, 0); ancoras.forEach((_, i) => cena.objeto(i, null)); cena.desenhar(); }
      if (cenaNaLeitura) html.classList.remove('cena-na-leitura'), cenaNaLeitura = false;
      haviaCena = true; depoisDoPalco = false;
      return;
    }
    depoisDoPalco = true;
    let ha = passou < vh;                                // a abertura ainda aparece enquanto o palco sai
    cena.abertura(ha, passou * porPx);
    if (infoObjetos) {
      const larga = innerWidth >= 720;
      const surge = larga ? suave(limita(passou / (vh * .5))) : 0;
      const some = suave(limita((vh * .6 - (faixas[0].de - y)) / (vh * .4)));
      const espalha = surge * (1 - some);
      ancoras.forEach((el, i) => {
        // faixa ainda longe (e nada espalhado) ou já para trás: decide sem ler posição nenhuma
        const longe = espalha === 0 && y < faixas[i].de - vh * 1.3, passada = y > faixas[i].ate + vh * .3;
        const r = longe || passada ? null : el.getBoundingClientRect();
        // pousado (ou modo leve): vale a foto dentro da caixa, que rola com a página; o objeto 3D sai de cena
        const pousado = fotosProntas && !longe && (leve || !larga || passada || r.top <= repouso[i] + 1);
        if (pousado !== pousados[i]) el.classList.toggle('pousado', pousados[i] = pousado);
        // celular: a foto cresce enquanto a caixa entra
        if (!larga && pousado && r) {
          const k = +suave(limita((vh * .92 - r.top) / (vh * .4))).toFixed(3), foto = el.firstChild;
          if (k !== escalas[i] && foto) { escalas[i] = k; foto.style.transform = k < 1 ? `scale(${k})` : ''; foto.style.willChange = k > 0 && k < 1 ? 'transform' : ''; }
        }
        if (pousado || longe || passada) { cena.objeto(i, null); return; }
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
        const noLugar = poseNoLugar(i, r.left + r.width / 2, r.top + r.height / 2, r.width, vh, porPx);
        const q = mistura(solto, noLugar, pousa);
        q.s *= Math.min(1, peso);
        cena.objeto(i, q);
      });
    }
    if (ha || haviaCena) cena.desenhar();
    // sem nada 3D à vista o canvas sai da composição: uma camada transparente de tela cheia por cima da leitura custava a cada quadro
    if (ha !== haviaCena) cena.canvas.style.visibility = ha ? '' : 'hidden';
    if (ha !== cenaNaLeitura) html.classList.toggle('cena-na-leitura', cenaNaLeitura = ha);   // o texto da leitura sobe acima do canvas (leitura.css)
    haviaCena = ha;
  }
  // onde acaba a região com 3D (fim da última faixa, mais uma janela): medido quando as medidas da rolagem são refeitas
  // e onde começa e acaba a faixa de cada objeto (posição na página)
  let fimDos3D = Infinity, faixas = ancoras.map(() => ({ de: 0, ate: Infinity }));
  const medirFimDos3D = () => {
    faixas = ancoras.map(el => { const b = el.closest('.faixa').getBoundingClientRect(); return { de: b.top + scrollY, ate: b.bottom + scrollY }; });
    fimDos3D = faixas.length ? faixas[faixas.length - 1].ate + innerHeight : Infinity;
  };
  ScrollTrigger.addEventListener('refresh', medirFimDos3D);
  medirFimDos3D();
  gsap.ticker.add(() => aposOPalco(false));
  // Preparo: depois da primeira rolagem, numa hora parada (a cena 700 ms sem ser redesenhada: a pessoa parou num
  // capítulo), ficam prontos os jogos de peças do capítulo 4 e os cinco objetos dos sistemas (objetos.js), já com a
  // foto de cada um pousado. Antes isto era feito no meio do primeiro gesto de rolagem, e a página engasgava ali.
  // Se a pessoa for direto até o fim da abertura sem parar, não espera mais: os objetos entram logo depois do palco.
  function agendarPreparo() {
    clearTimeout(relogioPreparo);
    if (estado.p > .8 || (gatilho && scrollY > gatilho.end)) preparar(); else relogioPreparo = setTimeout(preparar, 700);
  }
  async function preparar() {
    if (preparado || pausado) return;
    preparado = true;
    clearTimeout(relogioPreparo);
    const t0 = performance.now();
    cena.aquecer();
    aplicar();
    const t1 = performance.now();
    // (no celular os objetos também são criados, só para as fotos: sem eles a faixa ficava sem o objeto ao lado do número)
    try { infoObjetos = await cena.criarObjetos(); } catch (erro) { console.warn('Objetos 3D indisponíveis.', erro); return; }
    const t2 = performance.now();
    fotografarObjetos();
    aplicar();
    aposOPalco(true);
    if (window.__fps) window.__fps.preparo = { aquecer: Math.round(t1 - t0), objetos: Math.round(t2 - t1), fotos: Math.round(performance.now() - t2) };
  }
  // Foto de cada objeto pousado, dentro da caixa dele: aparece quando o objeto chega ao repouso e rola com a página sem
  // custo (27/11: parado, ele era redesenhado em 3D a cada quadro).
  function fotografarObjetos() {
    if (!infoObjetos || pausado) return;
    const vh = innerHeight, porPx = cena.porPx;
    ancoras.forEach((el, i) => {
      const r = el.getBoundingClientRect(), lado = Math.round(r.width * 1.4);
      // vitrine presa: a caixa com a faixa no alto da janela (vitrine no lugar dela, ou já presa mais abaixo)
      const v = el.closest('.vitrine'), cs = getComputedStyle(v);
      if (cs.position === 'sticky') {
        const f = v.closest('.faixa'), fs = getComputedStyle(f), cima = parseFloat(fs.paddingTop);
        const folga = f.clientHeight - cima - parseFloat(fs.paddingBottom) - v.offsetHeight;   // quanto a vitrine anda presa
        repouso[i] = Math.min(Math.max(cima, parseFloat(cs.top)), cima + Math.max(0, folga)) + el.offsetTop;
      } else repouso[i] = vh * POUSO;
      const cx = r.left + r.width / 2, meio = repouso[i] + r.height / 2;
      const foto = cena.fotografar(i, poseNoLugar(i, cx, meio, r.width, vh, porPx), cx - lado / 2, meio - lado / 2, lado, lado);
      foto.setAttribute('aria-hidden', 'true');
      foto.style.cssText = `width:${lado}px;height:${lado}px;left:${(r.width - lado) / 2}px;top:${(r.height - lado) / 2}px`;
      el.replaceChildren(foto);
    });
    fotosProntas = true;
    larguraDasFotos = innerWidth; alturaDasFotos = innerHeight;
  }
  // Janela de outra largura (no computador, também de outra altura): fotos novas. No celular a altura muda com a barra
  // de endereço ao rolar e não refaz as fotos (seriam cinco desenhos a cada vez).
  addEventListener('resize', () => {
    clearTimeout(relogioFotos);
    relogioFotos = setTimeout(() => { if (fotosProntas && (innerWidth !== larguraDasFotos || (innerWidth >= 720 && innerHeight !== alturaDasFotos))) { fotografarObjetos(); aplicar(); aposOPalco(true); } }, 300);
  });

  return {
    // Idioma ou sistema mudou: refaz indicador, linha miúda da plaqueta e a cena.
    redesenhar(mudouIdioma) {
      if (mudouIdioma) {
        sistemaMostrado = -1;
        plaqueta.idioma();
      }
      aplicar();
    },
    // Para o mergulho no hub: o notebook está na tela? E a pausa da cena enquanto a câmera é dele.
    naAbertura: () => scrollY <= gatilho.end + 2,
    pausar() { aplicar(); pausado = true; },
    retomar() { pausado = false; aplicar(); aposOPalco(true); },
  };
}
