// Os cinco objetos 3D, um por sistema principal: nota (NF Autônoma), livro (GRIA), crachá (RH),
// gráfico de barras (BI de Vendas) e funil (AUTO CRM). Geometria feita em código, materiais foscos na paleta.
// Veio do estudo efeitos/objetos (a plataforma do hub e as letras de lá não vieram: a página já tem as suas).
// criarObjetos devolve, na ordem dos sistemas, { grupo, base, heroi, anima }:
//   grupo = o objeto, com cerca de 1,5 unidade de altura, centrado na origem
//   base  = distância do centro até o pé; heroi = ângulos [rx, ry] em que ele fica bem de frente
//   anima(t) = mexe detalhes internos (opcional)
const VOLTA = Math.PI * 2;
const rad = g => g * Math.PI / 180;
const limita = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export function criarObjetos(THREE) {
  const V2 = THREE.Vector2;

  // Materiais foscos, um por cor da paleta.
  const fosco = cor => new THREE.MeshStandardMaterial({ color: cor, roughness: .9, metalness: 0 });
  const M = {
    creme: fosco(0xe6e0cc), papel: fosco(0xf0ebdc), grafite: fosco(0x3a3d40), verde: fosco(0x242e25),
    rosado: fosco(0xe0ccbc), salvia: fosco(0x7f8c68), tinta: fosco(0x1d231c), linha: fosco(0xb3ae98),
    capa: fosco(0x5f7354),   // capa do livro: verde médio (o verde-escuro virava um bloco quase preto)
  };

  // ── Ferramentas de geometria
  const malha = (pai, geo, material, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    pai.add(m);
    return m;
  };
  // Retângulo de cantos arredondados (contorno).
  const contorno = (l, a, r) => {
    const w = l / 2, h = a / 2, f = new THREE.Shape();
    f.moveTo(-w + r, -h); f.lineTo(w - r, -h); f.quadraticCurveTo(w, -h, w, -h + r);
    f.lineTo(w, h - r); f.quadraticCurveTo(w, h, w - r, h);
    f.lineTo(-w + r, h); f.quadraticCurveTo(-w, h, -w, h - r);
    f.lineTo(-w, -h + r); f.quadraticCurveTo(-w, -h, -w + r, -h);
    return f;
  };
  // Quantos segmentos cada curva precisa: o objeto aparece com até uns 190 px por unidade (tela de 1080 px de altura),
  // e a curva não pode mostrar quina nesse tamanho. Cantos de 1 a 2 px levam 2 segmentos; os maiores (lombada do livro,
  // base do gráfico, uns 16 a 19 px) levam 5 a 6. Eram 10 em todos: dois terços dos triângulos da passagem.
  const segs = r => Math.min(6, Math.max(2, Math.round(2 + r * 35)));
  // Extrusão com quina suavizada, centrada na espessura. A quina tem no máximo 2 px na tela: um degrau só basta.
  const extrusao = (forma, esp, q, curvas = 4) => new THREE.ExtrudeGeometry(forma,
    { depth: esp - 2 * q, bevelEnabled: true, bevelThickness: q, bevelSize: q, bevelSegments: 1, curveSegments: curvas })
    .translate(0, 0, q - esp / 2);
  // Placa: retângulo arredondado no plano XY, espessura em Z, centrada. A quina se ajusta a peças finas.
  const placa = (l, a, esp, r, q = .012) => {
    q = Math.min(q, esp * .3, r * .6);
    return extrusao(contorno(l - 2 * q, a - 2 * q, r - q), esp, q, segs(r));
  };
  // Bloco: a mesma placa deitada (base arredondada no chão, altura em Y).
  const bloco = (l, alt, prof, r, q) => placa(l, prof, alt, r, q).rotateX(-Math.PI / 2);
  // Anel de funil: parede fina e inclinada (raio de cima e de baixo), bordas arredondadas, centrado na altura.
  const anelFunil = (rCima, rBaixo, h, esp = .06) => {
    const pts = contorno(esp, h, esp * .45).getPoints(2).map(p => new V2(p.x + (rCima + rBaixo) / 2 + (rCima - rBaixo) * p.y / h, p.y));
    pts.push(pts[0].clone());
    return new THREE.LatheGeometry(pts, 48);   // 48 em volta: o contorno do anel maior (uns 150 px de raio) não mostra quina
  };

  // 1. NF Autônoma: folha de nota levemente curvada, linhas em relevo e selo de conferido; uma segunda via atrás.
  function nota() {
    const g = new THREE.Group();
    const W = 1.1, H = 1.56, T = .03, REL = .014;
    // A folha encurva só na altura (papel não estica): o pé vem para a frente, o topo cai um pouco para trás.
    const curva = y => { const u = limita(.5 - y / H); return .17 * u ** 2.4 - .09 * (1 - u) ** 3; };
    const queda = y => (curva(y + .001) - curva(y - .001)) / .002;
    // Dobra uma geometria feita no plano para acompanhar a curva da folha.
    const curvar = geo => {
      const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i), z = p.getZ(i), d = queda(y), n = Math.hypot(1, d);
        p.setXYZ(i, p.getX(i), y - z * d / n, curva(y) + z / n);
      }
      geo.computeVertexNormals();
      return geo;
    };
    const folha = () => curvar(new THREE.BoxGeometry(W, H, T, 1, 40, 1));
    const via = malha(g, folha(), M.rosado, .07, .05, -.07);
    via.rotation.z = -.06;
    malha(g, folha(), M.papel);
    // Peça em relevo sobre a folha: (x, y) é o centro.
    const relevo = (l, a, x, y, material, r = Math.min(l, a) / 2 - .001, alt = REL) =>
      malha(g, curvar(placa(l, a, alt, r).translate(x, y, T / 2 + alt / 2 - .002)), material);
    // Linha de texto alinhada à esquerda em x0 (ou à direita, com comprimento negativo).
    const linha = (x0, y, comp, material = M.linha, a = .028) => relevo(Math.abs(comp), a, x0 + comp / 2, y, material);

    relevo(.2, .2, -.35, .58, M.verde, .045, .02);            // marca do emitente
    linha(-.19, .63, .40, M.grafite, .045);                   // razão social
    linha(-.19, .55, .30);
    relevo(.2, .09, .35, .62, M.rosado, .03);                 // número da nota
    relevo(.9, .012, 0, .44, M.grafite, .005, .01);           // fio
    linha(-.45, .36, .36); linha(.45, .36, -.28);
    linha(-.45, .29, .28); linha(.45, .29, -.34);
    relevo(.9, .075, 0, .16, M.grafite, .02, .016);           // cabeçalho dos itens
    [.42, .50, .36, .46, .30].forEach((comp, i) => {          // itens: descrição e valor
      linha(-.45, .06 - i * .09, comp);
      linha(.45, .06 - i * .09, -.14, M.grafite);
    });
    relevo(.42, .012, .24, -.40, M.grafite, .005, .01);       // fio do total
    relevo(.36, .1, .27, -.5, M.verde, .03, .018);            // total

    // Selo de conferido: disco de borda ondulada, aro e marca de conferência em relevo, assentado na curva.
    const selo = new THREE.Group();
    const ys = -.52;
    selo.position.set(-.26, ys, curva(ys) + T / 2 + .012);
    selo.rotation.set(Math.atan(queda(ys)), 0, .2);
    g.add(selo);
    const R = .175, ondas = 16, borda = new THREE.Shape();
    for (let i = 0; i <= ondas * 8; i++) {
      const a = i / (ondas * 8) * VOLTA, r = R + .011 * Math.cos(ondas * a);
      borda[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    malha(selo, extrusao(borda, .03, .007), M.salvia);
    malha(selo, new THREE.TorusGeometry(R * .74, .007, 4, 40), M.creme, 0, 0, .016);
    const traco = (comp, graus, x, y) => {   // traço de ponta redonda saindo de (x, y)
      const m = malha(selo, placa(comp, .034, .016, .0165).translate(comp / 2 - .017, 0, 0), M.creme, x, y, .02);
      m.rotation.z = rad(graus);
    };
    traco(.095, 135, -.025, -.05);
    traco(.2, 50, -.025, -.05);
    return { grupo: g, base: H / 2, heroi: [.08, -.42] };
  }

  // 2. GRIA: livro-razão de capa dura, lombada com nervuras, cadernos de páginas, divisórias, elástico e marcador.
  function livro() {
    const g = new THREE.Group();
    const W = 1.12, H = 1.5, D = .3, C = .045, q = .012;
    // Perfil da capa visto de cima: capa da frente, lombada e capa de trás numa peça só.
    const perfil = (xDir, folga, esp) => {
      const d = D / 2 + folga, xe = -W / 2 - folga, r = .085 + folga;
      const di = d - esp, xi = xe + esp, ri = Math.max(r - esp, .02), f = new THREE.Shape();
      f.moveTo(xDir, d); f.lineTo(xe + r, d); f.quadraticCurveTo(xe, d, xe, d - r);
      f.lineTo(xe, -d + r); f.quadraticCurveTo(xe, -d, xe + r, -d); f.lineTo(xDir, -d);
      f.lineTo(xDir, -di); f.lineTo(xi + ri, -di); f.quadraticCurveTo(xi, -di, xi, -di + ri);
      f.lineTo(xi, di - ri); f.quadraticCurveTo(xi, di, xi + ri, di); f.lineTo(xDir, di);
      return f;
    };
    const emPe = (forma, alt) => extrusao(forma, alt, q).rotateX(-Math.PI / 2);   // perfil extrudado na altura
    malha(g, emPe(perfil(W / 2, 0, C), H), M.capa);
    [.47, -.47].forEach(y => malha(g, emPe(perfil(-W / 2 + .09, .008, .02), .055), M.salvia, 0, y, 0)); // nervuras
    // Páginas em cinco cadernos com um vão entre eles, recuadas em relação à capa: o corte das folhas aparece.
    const LP = W - C - .06, AP = H - .09, EP = (D - 2 * C) / 5;
    [-2, -1, 0, 1, 2].forEach(i => malha(g, placa(LP + (i % 2 ? -.012 : 0), AP, EP - .014, .012, .006), i % 2 ? M.creme : M.papel, C / 2 - .03, 0, i * EP));
    // Divisórias saindo pela frente das páginas.
    [[.40, .07, M.rosado], [.14, 0, M.salvia], [-.12, -.07, M.creme]].forEach(([y, z, cor]) =>
      malha(g, placa(.2, .2, .02, .045), cor, W / 2 + .01, y, z));
    // Etiqueta na capa.
    const zc = D / 2;
    malha(g, placa(.54, .32, .016, .04), M.creme, -.1, .3, zc + .006);
    malha(g, placa(.34, .045, .012, .02), M.tinta, -.16, .35, zc + .018);
    malha(g, placa(.24, .024, .012, .011), M.linha, -.21, .26, zc + .018);
    // Moldura fina em relevo na capa.
    [[.92, .012, -.02, .66], [.92, .012, -.02, -.66], [.012, 1.32, -.474, 0], [.012, 1.32, .434, 0]].forEach(([l, a, x, y]) =>
      malha(g, placa(l, a, .008, .005), M.salvia, x, y, zc + .002));
    // Elástico que fecha o livro: uma cinta saliente dando a volta.
    const xe = W / 2 - .2;
    [zc + .007, -zc - .007].forEach(z => malha(g, placa(.06, H + .03, .016, .006), M.rosado, xe, 0, z));
    [H / 2 + .007, -H / 2 - .007].forEach(y => malha(g, new THREE.BoxGeometry(.06, .016, D + .03), M.rosado, xe, y, 0));
    // Marcador de fita saindo por cima, com o corte em V.
    const fita = new THREE.Shape();
    [[-.045, 0], [.045, 0], [.045, .34], [0, .29], [-.045, .34]].forEach(([x, y], i) => fita[i ? 'lineTo' : 'moveTo'](x, y));
    const marcador = malha(g, new THREE.ExtrudeGeometry(fita, { depth: .008, bevelEnabled: false }), M.rosado, -.2, H / 2 - .13, .03);
    marcador.rotation.set(.1, 0, .07);
    return { grupo: g, base: H / 2 + .015, heroi: [.2, -.62] };
  }

  // 3. RH: crachá com foto, linhas do nome, código de barras, presilha e cordão.
  function cracha() {
    const g = new THREE.Group(), c = new THREE.Group();
    c.scale.setScalar(.82);
    c.position.y = -.5 * .82;
    g.add(c);
    const W = .92, H = 1.24, T = .045, q = .012, yFuro = H / 2 - .11;
    const forma = contorno(W - 2 * q, H - 2 * q, .09 - q);
    forma.holes.push(new THREE.Path(contorno(.2, .05, .024).getPoints(4).map(p => new V2(p.x, p.y + yFuro)))); // rasgo da presilha
    malha(c, extrusao(forma, T, q), M.creme);
    const z = T / 2, rel = (geo, cor, x, y, alt = .014) => malha(c, geo, cor, x, y, z + alt / 2 - .002);
    rel(placa(.76, .12, .014, .04), M.verde, 0, .33);                       // faixa da empresa
    rel(placa(.2, .026, .01, .012), M.creme, -.22, .33, .03);
    rel(placa(.36, .44, .014, .05), M.rosado, -.2, -.02);                   // foto
    const cabeca = malha(c, new THREE.SphereGeometry(.078, 20, 12), M.verde, -.2, .06, z + .012);
    cabeca.scale.z = .45;
    const ombros = new THREE.Shape();
    ombros.moveTo(-.13, 0); ombros.lineTo(.13, 0); ombros.lineTo(.13, .03);
    ombros.quadraticCurveTo(.13, .14, 0, .14); ombros.quadraticCurveTo(-.13, .14, -.13, .03);
    rel(extrusao(ombros, .02, .006, 6), M.verde, -.2, -.215, .03);
    rel(placa(.3, .05, .014, .02), M.tinta, .2, .12);                       // nome
    rel(placa(.26, .026, .012, .012), M.linha, .18, .03);
    rel(placa(.2, .026, .012, .012), M.linha, .15, -.04);
    rel(placa(.15, .07, .014, .03), M.salvia, .125, -.17);                  // setor
    let x = -.34;                                                           // código de barras
    [.014, .026, .012, .034, .012, .02, .03, .012, .024, .012, .034, .016, .012, .028, .014, .022, .012, .03].forEach(l => {
      rel(new THREE.BoxGeometry(l, .11, .01), M.grafite, x + l / 2, -.44, .012);
      x += l + .016;
    });
    // Presilha, argola, conta e cordão (um laço que sobe e volta, caindo um pouco para trás).
    malha(c, placa(.15, .24, .075, .04), M.grafite, 0, yFuro + .08, 0);
    malha(c, new THREE.TorusGeometry(.055, .014, 6, 24), M.grafite, 0, H / 2 + .13, 0);
    const y0 = H / 2 + .22;
    malha(c, new THREE.CylinderGeometry(.04, .04, .09, 16), M.rosado, 0, y0, 0);
    const laco = new THREE.CatmullRomCurve3([[0, 0, 0], [-.07, .1, -.01], [-.22, .32, -.06], [-.3, .56, -.13], [-.17, .76, -.2], [0, .82, -.22],
      [.17, .76, -.2], [.3, .56, -.13], [.22, .32, -.06], [.07, .1, -.01], [0, 0, 0]].map(p => new THREE.Vector3(p[0], p[1] + y0, p[2])));
    malha(c, new THREE.TubeGeometry(laco, 64, .022, 6), M.verde);
    return { grupo: g, base: (H / 2 + .5) * .82, heroi: [.06, -.32] };
  }

  // 4. BI de Vendas: gráfico de barras em blocos empilhados, sobre uma base, na frente de um painel com linhas de grade.
  function grafico() {
    const g = new THREE.Group();
    const topo = -.67;                                                       // tampo da base
    malha(g, bloco(1.56, .1, .74, .1), M.grafite, 0, topo - .05, 0);
    malha(g, placa(1.56, 1.46, .06, .06), M.creme, 0, topo - .04 + .73, -.31);
    [-.34, -.07, .2, .47].forEach(y => malha(g, placa(1.36, .012, .01, .004), M.linha, 0, y, -.275));
    const ALT = .2, VAO = .018;
    [2, 3, 2, 4, 5].forEach((blocos, i) => {
      const x = -.54 + i * .27;
      for (let j = 0; j < blocos; j++)
        malha(g, bloco(.2, ALT, .2, .035), i === 4 ? (j === blocos - 1 ? M.rosado : M.salvia) : M.verde, x, topo + ALT / 2 + j * (ALT + VAO), .03);
      malha(g, bloco(.13, .012, .04, .018, .004), M.linha, x, topo + .005, .25); // etiqueta do eixo
    });
    return { grupo: g, base: -topo + .1, heroi: [.2, -.5] };
  }

  // 5. AUTO CRM: funil em quatro anéis que afunilam, com os contatos (esferas) chegando por cima.
  function funil() {
    const g = new THREE.Group();
    [[.78, .62, .26, .43, M.creme], [.56, .43, .24, .12, M.rosado], [.38, .27, .22, -.17, M.salvia], [.2, .165, .3, -.49, M.verde]]
      .forEach(([rc, rb, h, y, cor]) => malha(g, anelFunil(rc, rb, h), cor, 0, y, 0));
    const contatos = [[-.3, .80, .08, M.grafite], [.06, .98, -.1, M.rosado], [.31, .76, .16, M.verde]]
      .map(([x, y, z, cor]) => malha(g, new THREE.SphereGeometry(.068, 20, 12), cor, x, y, z));
    const y0 = contatos.map(m => m.position.y);
    return {
      grupo: g, base: .64, heroi: [.34, -.3],
      anima: t => contatos.forEach((m, i) => { m.position.y = y0[i] + Math.sin(t * 1.1 + i * 2.1) * .03; }),
    };
  }

  return [nota(), livro(), cracha(), grafico(), funil()];
}
