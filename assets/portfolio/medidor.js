// Medidor da página, desligado por padrão: só é baixado quando o endereço tem "?fps".
// Mostra, num quadro pequeno no canto: o tempo por quadro da página inteira enquanto ela rola (com ou sem 3D na tela);
// o tempo por quadro enquanto a cena 3D é redesenhada (média, p95 e pior dos últimos quadros); o tempo de assentamento (do último movimento da roda do mouse, do dedo ou do teclado até a
// cena parar de ser redesenhada), quantos pixels o canvas desenha e o que o renderizador gastou no último quadro.
// Os mesmos números ficam em window.__fps (resumo(), zerar()), para conferir por script.
export function ligar(cena) {
  const quadros = [], cpu = [], assentamentos = [], chamadas = [], triangulos = [];
  let ultimoDesenho = 0, ultimoGesto = 0, esperando = false, desenhos = 0;
  const desenhar = cena.desenhar.bind(cena);
  cena.desenhar = () => {
    const t0 = performance.now();
    desenhar();
    const t1 = performance.now();
    cpu.push(t1 - t0);
    const info = cena.render?.info.render;   // o que este desenho custou (passada da sombra incluída)
    if (info) { chamadas.push(info.calls); triangulos.push(info.triangles); }
    if (ultimoDesenho && t0 - ultimoDesenho < 250) quadros.push(t0 - ultimoDesenho);   // intervalo entre dois desenhos seguidos
    ultimoDesenho = t0; desenhos++;
    if (quadros.length > 600) quadros.splice(0, 300);
    if (cpu.length > 600) [cpu, chamadas, triangulos].forEach(l => l.splice(0, l.length - 300));
  };
  // quadros da página inteira enquanto ela rola: intervalo entre dois quadros seguidos com rolagem nos últimos 120 ms
  const rolando = [];
  let ultimaRolagem = -1e9, quadroAntes = 0;
  addEventListener('scroll', () => { ultimaRolagem = performance.now(); }, { passive: true });
  requestAnimationFrame(function laco(agora) {
    if (agora - ultimaRolagem < 120 && quadroAntes && agora - quadroAntes < 250) rolando.push(agora - quadroAntes);
    if (rolando.length > 600) rolando.splice(0, 300);
    quadroAntes = agora;
    requestAnimationFrame(laco);
  });
  const gesto = () => { ultimoGesto = performance.now(); esperando = true; };
  ['wheel', 'touchmove', 'touchend', 'keydown'].forEach(ev => addEventListener(ev, gesto, { passive: true }));

  const est = lista => {
    if (!lista.length) return { n: 0, media: 0, p95: 0, pior: 0 };
    const o = [...lista].sort((a, b) => a - b), um = v => +v.toFixed(1);
    return { n: o.length, media: um(o.reduce((s, v) => s + v, 0) / o.length), p95: um(o[Math.min(o.length - 1, Math.floor(o.length * .95))]), pior: um(o[o.length - 1]) };
  };
  const gl = cena.canvas.getContext('webgl2');
  const ext = gl?.getExtension('WEBGL_debug_renderer_info');
  const placa = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'desconhecida';
  const resumo = () => ({
    placa, canvas: `${cena.canvas.width} x ${cena.canvas.height}`, pixels: cena.canvas.width * cena.canvas.height,
    proporcaoDePixels: +(cena.canvas.width / cena.canvas.clientWidth).toFixed(2), devicePixelRatio,
    antisserrilhado: !!gl?.getContextAttributes()?.antialias, modoLeve: cena.modoLeve?.() ?? null,
    rolagem: est(rolando), quadro: est(quadros), cpuDoDesenho: est(cpu), desenhos,
    // chamadas e triângulos: os do último desenho e, por desenho, média e pior desde o último zerar()
    chamadas: cena.render?.info.render.calls ?? null, triangulos: cena.render?.info.render.triangles ?? null,
    chamadasPorDesenho: est(chamadas), triangulosPorDesenho: est(triangulos),
    assentamentos: assentamentos.map(Math.round),
  });
  window.__fps = { cena, resumo, zerar() { quadros.length = cpu.length = chamadas.length = triangulos.length = assentamentos.length = rolando.length = 0; desenhos = 0; esperando = false; } };

  const caixa = document.createElement('pre');
  caixa.setAttribute('aria-hidden', 'true');
  caixa.style.cssText = 'position:fixed;z-index:99;left:8px;bottom:8px;margin:0;padding:8px 10px;border-radius:6px;pointer-events:none;' +
    'background:rgba(20,24,20,.88);color:#E6E0CC;font:11px/1.45 ui-monospace,Consolas,monospace;white-space:pre';
  document.body.append(caixa);
  setInterval(() => {
    const agora = performance.now();
    // a cena parou de ser redesenhada há 300 ms: fecha o tempo de assentamento do último gesto
    if (esperando && agora - Math.max(ultimoDesenho, ultimoGesto) > 300) {
      esperando = false;
      if (ultimoDesenho > ultimoGesto) assentamentos.push(ultimoDesenho - ultimoGesto);
      if (assentamentos.length > 20) assentamentos.shift();
    }
    const r = resumo(), q = est(quadros.slice(-120)), p = est(rolando.slice(-120));
    caixa.textContent = `página rolando  ${p.media} ms por quadro (p95 ${p.p95}, pior ${p.pior})\n` +
      `cena 3D  ${q.media} ms (p95 ${q.p95}, pior ${q.pior})  ~${q.media ? Math.round(1000 / q.media) : 0} qps\n` +
      `assentou em ${r.assentamentos.length ? r.assentamentos[r.assentamentos.length - 1] + ' ms' : '...'}\n` +
      `canvas ${r.canvas} (x${r.proporcaoDePixels}${r.antisserrilhado ? ', antisserrilhado' : ''}${r.modoLeve ? ', modo leve' : ''})  ${r.chamadas ?? '?'} chamadas, ${r.triangulos ?? '?'} triângulos (pior ${r.chamadasPorDesenho.pior}, ${r.triangulosPorDesenho.pior})\n${String(placa).slice(0, 60)}`;
  }, 250);
}
