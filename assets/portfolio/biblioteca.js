// AI Library Hub (seção do segundo projeto): as miniaturas do catálogo chegam espalhadas e se juntam na tela conforme a
// rolagem; quando a seção sai, se desmontam de novo. Mesmo GSAP e ScrollTrigger da leitura (já na página), nada novo.
// Princípios, os do leitura.js: o HTML nasce montado e visível, e é este script que espalha para animar; sem script, sem
// GSAP ou com movimento reduzido a tela fica montada e parada. Só transform e opacity, e só enquanto a rolagem passa por
// ali (scrub): parada a página, nada roda.
// A entrada anima cada miniatura (img) e a saída anima a vaga dela (li): elementos diferentes, as duas rolagens nunca
// disputam a mesma propriedade, em qualquer ordem de salto (link, lateral, voltar da demonstração).
// refreshPriority -1: estas medidas são refeitas depois das seções presas de cima (abertura e "Todos os sistemas"), que
// mudam a altura da página; este módulo pode rodar antes de o abertura.js prender o palco.
const secao = document.getElementById('ailibraryhub');
const { gsap, ScrollTrigger } = window;

if (secao && gsap && ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  const sorte = n => { const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453; return s - Math.floor(s); };   // 0 a 1, fixo por número: a mesma desordem em toda visita
  const um = (s, c = secao) => c.querySelector(s);
  const todos = (s, c = secao) => [...c.querySelectorAll(s)];
  const limpa = alvos => gsap.set(alvos, { clearProps: 'transform,opacity' });

  gsap.matchMedia().add({
    move: '(prefers-reduced-motion: no-preference)',
    larga: '(min-width: 1180px)',
    celular: '(max-width: 719px)',
  }, ({ conditions: { move, larga, celular } }) => {
    if (!move) return;   // movimento reduzido: nada escondido, nada segue a rolagem

    // ---------- Texto: entra uma vez, como nas faixas ----------
    const cab = um('.bib-cab'), corpo = um('.bib-corpo');
    const doCab = [um('.bib-rotulo'), um('.bib-titulo .mascara > span'), um('.serifa', cab)];
    gsap.timeline({ onComplete: () => limpa(doCab), scrollTrigger: { trigger: cab, start: 'top 82%', refreshPriority: -1 } })
      .from(doCab[0], { opacity: 0, x: -20, duration: 0.5, ease: 'power2.out' })
      .from(doCab[1], { yPercent: 115, duration: 1.1, ease: 'expo.out' }, 0.05)
      .from(doCab[2], { y: 26, opacity: 0, duration: 0.8, ease: 'power3.out' }, 0.3);
    const doCorpo = [...corpo.children];
    gsap.from(doCorpo, { y: 28, opacity: 0, duration: 0.7, stagger: 0.08, ease: 'power3.out', onComplete: () => limpa(doCorpo),
      scrollTrigger: { trigger: corpo, start: 'top 86%', refreshPriority: -1 } });

    // ---------- Tela: as miniaturas se juntam e se desmontam ----------
    const moldura = um(celular ? '.bib-celular' : '.bib-navegador');
    const vagas = todos('.bib-grade li', moldura), pecas = vagas.map(v => v.firstElementChild);
    const colunas = celular ? 1 : 6, linhas = Math.ceil(vagas.length / colunas);
    // Tela larga (texto ao lado): as miniaturas vêm da direita, de cima, de baixo e da profundidade, nunca da esquerda,
    // onde está o texto (contando o quanto a perspectiva as abre). Empilhado (tablet e celular, texto em cima e embaixo):
    // vêm dos lados e da profundidade, quase sem subir nem descer, para nada parar por cima do texto se a página parar ali.
    const f = celular ? 0.4 : larga ? 1 : 0.7;   // intensidade
    // Tela larga: a montagem acaba quando o topo da seção chega ao topo da janela (onde o encaixe para) e a desmontagem
    // acontece enquanto a seção sai. Empilhado: conta a própria tela, que pode parar em qualquer ponto da janela.
    const entrada = larga ? { trigger: secao, start: 'top 80%', end: 'top 2%' } : { trigger: moldura, start: 'top 98%', end: 'center 58%' };
    const saida = larga ? { trigger: secao, start: 'bottom 85%', end: 'bottom 15%' } : { trigger: moldura, start: 'center 30%', end: 'bottom 0%' };
    const lado = i => (sorte(i) * 2 - 1);   // -1 a 1

    const junta = gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { ...entrada, scrub: 0.6, refreshPriority: -1 } });
    // a moldura chega inclinada e endireita, como a mini-tela das faixas (mais suave)
    junta.fromTo(moldura, { rotationY: -16 * f, rotationX: 9 * f, y: 40 * f }, { rotationY: 0, rotationX: 0, y: 0, duration: 1.4, ease: 'power2.out' }, 0);
    pecas.forEach((p, i) => {
      const dx = i % colunas - (colunas - 1) / 2, dy = Math.floor(i / colunas) - (linhas - 1) / 2;
      const espalha = larga
        ? { x: 110 + dx * 20 + sorte(i) * 240, y: dy * 80 + lado(i + 31) * 130, z: sorte(i + 57) * 720 - 420 }
        : { x: lado(i) * 280 * f, y: (dy * 20 + lado(i + 31) * 25) * f, z: (sorte(i + 57) * 700 - 400) * f };
      junta.fromTo(p, {
        ...espalha, rotationX: lado(i + 83) * 40, rotationY: lado(i + 101) * 45, rotationZ: lado(i + 127) * 25, opacity: 0,
        transformPerspective: 900,   // perspectiva própria: a miniatura gira sem atravessar o plano da vaga
      }, { x: 0, y: 0, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0, opacity: 1, transformPerspective: 900, duration: 1 }, 0.1 + sorte(i + 149) * 0.9);
    });

    const desmonta = gsap.timeline({ defaults: { ease: 'power2.in' }, scrollTrigger: { ...saida, scrub: 0.6, refreshPriority: -1 } });
    vagas.forEach((v, i) => {
      const dx = i % colunas - (colunas - 1) / 2;
      const sai = larga
        ? { x: 120 + dx * 20 + sorte(i + 173) * 200, y: -(100 + sorte(i + 197) * 240), z: sorte(i + 211) * 200 }
        : { x: lado(i + 173) * 240 * f, y: -(60 + sorte(i + 197) * 120) * f, z: sorte(i + 211) * 240 * f };
      desmonta.fromTo(v, { x: 0, y: 0, z: 0, rotationX: 0, rotationY: 0, rotationZ: 0, opacity: 1 }, {
        ...sai, rotationX: lado(i + 229) * 35, rotationY: lado(i + 241) * 35, rotationZ: lado(i + 263) * 20, opacity: 0,
        duration: 1, immediateRender: false,
      }, sorte(i + 277) * 0.8);
    });
  });
}
