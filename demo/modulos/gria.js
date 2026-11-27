/* GRIA · versão pública curta do módulo (id gria) para o site.
   Sistema de gestão para escritório contábil, desenvolvido dentro do hub. Quatro telas navegáveis com dados fictícios e
   RESULTADOS PRONTOS: Painel do escritório, Agenda de obrigações, Apuração do mês e Comparativo de regimes. Este arquivo não
   calcula tributo nenhum: todo valor foi escrito à mão, é redondo e ilustrativo, e fica gravado aqui como dado fixo. As outras
   áreas continuam nas abas e mostram o cartão "fora da demonstração". Visual do kit do hub, só tokens --ph-*, nenhuma chamada
   de rede. Projetado e construído por Ruan Siqueira. */
(() => {
  'use strict';
  if (!window.Hub) return;

  const P = (pt, en) => ({ pt, en });
  const S = (tipo, titulo, ms) => ({ tipo, titulo, ms });

  /* um bloco de estilo (#gria-css), todo seletor preso à raiz .gria, só com tokens --ph-* e nenhuma regra por tema */
  const ROT = 'font:700 11px/1.4 var(--ph-font-mono);text-transform:var(--ph-rotulo-case);letter-spacing:max(.06em,var(--ph-rotulo-tracking));font-stretch:var(--ph-rotulo-stretch)';
  const CSS = [
    '.gria{min-width:0;color:var(--ph-text);font-size:13.5px;line-height:1.5}.gria [hidden]{display:none!important}.gria p{margin:0}',
    '.gria .mono{font-family:var(--ph-font-mono);font-variant-numeric:tabular-nums}.gria .muted{color:var(--ph-text-muted)}.gria .nota{font-size:12px;color:var(--ph-text-dim)}',
    '.gria .tela{display:flex;flex-direction:column;gap:16px;min-width:0}',
    '.gria .head{display:flex;justify-content:space-between;align-items:flex-end;gap:12px 16px;flex-wrap:wrap}.gria .head>div:first-child{flex:1 1 22rem;min-width:0}',
    '.gria .filtros{display:flex;gap:10px 18px;flex-wrap:wrap;align-items:center}.gria .filtros .rot{' + ROT + ';color:var(--ph-text-dim)}.gria .filtros .grupo{display:flex;gap:8px;flex-wrap:wrap;align-items:center;min-width:0}',
    '.gria .duas{display:grid;gap:16px;min-width:0}.gria .duas>*{min-width:0}@media (min-width:1100px){.gria .duas{grid-template-columns:minmax(0,3fr) minmax(0,2fr);align-items:start}}',
    '.gria .campos{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px 18px}.gria .campo{display:flex;flex-direction:column;gap:2px;min-width:0}',
    '.gria .campo .r{' + ROT + ';color:var(--ph-text-dim)}.gria .campo .v{font:600 15px/1.35 var(--ph-font-mono);font-variant-numeric:tabular-nums;overflow-wrap:anywhere}',
    '.gria .cli{display:block;font-weight:650}.gria .doc{display:block;font:500 11.5px/1.4 var(--ph-font-mono);color:var(--ph-text-dim);white-space:nowrap}',
    '.gria .ph-tabela td.neg{color:var(--ph-erro);font-weight:650}.gria .ph-tabela td.zero{color:var(--ph-ok);font-weight:650}.gria .ph-tabela tr.total td{font-weight:700;border-top:2px solid var(--ph-border)}',
    '.gria .ph-tabela tr.menor td{background:color-mix(in srgb,var(--ph-ok) 10%,var(--ph-card))}',
    '.gria .memoria{margin:0;padding:0;list-style:none;display:grid;gap:10px;counter-reset:m}.gria .memoria li{counter-increment:m;display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 10px}',
    '.gria .memoria li::before{content:counter(m);grid-row:span 2;width:22px;height:22px;display:grid;place-items:center;border:1px solid var(--ph-border);border-radius:50%;font:700 11px/1 var(--ph-font-mono);color:var(--ph-accent-light)}',
    '.gria .memoria b{font-weight:650}.gria .memoria span{grid-column:2;font-size:12.5px;color:var(--ph-text-muted)}',
    '.gria .carga{display:flex;align-items:center;gap:8px;justify-content:flex-end}.gria .trilho{flex:0 0 90px;height:6px;border-radius:3px;background:var(--ph-border-soft);overflow:hidden}.gria .trilho i{display:block;height:100%;background:var(--ph-info)}.gria tr.menor .trilho i{background:var(--ph-ok)}',
    '.gria .selo{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center}.gria .selo .ph-badge{white-space:normal;text-align:left}',
    '.gria .docs{margin:0;padding:0;list-style:none;display:grid;gap:10px}.gria .docs li{display:flex;justify-content:space-between;gap:4px 12px;flex-wrap:wrap;padding-bottom:10px;border-bottom:1px dashed var(--ph-border)}.gria .docs li:last-child{border:0;padding:0}',
    '@media (max-width:640px){.gria .trilho{display:none}.gria .carga{justify-content:flex-start}.gria .ph-tabela th>span,.gria .ph-tabela td{padding-left:8px;padding-right:8px}.gria .ap-tributos .ph-tabela{font-size:12px}.gria .ap-tributos .ph-tabela th>span,.gria .ap-tributos .ph-tabela td{padding-left:5px;padding-right:5px}.gria .ap-tributos .ph-tabela th{letter-spacing:0}}',
  ].join('\n');
  function injetarCss() {
    if (document.getElementById('gria-css')) return;
    const st = document.createElement('style');
    st.setAttribute('id', 'gria-css');
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ---------- dados de exemplo, 100% fictícios e escritos à mão; inscrições com dígito verificador inválido de propósito ---------- */
  const REGIME = { sn: P('Simples Nacional', 'Simples Nacional'), lp: P('Lucro Presumido', 'Presumed profit'), lr: P('Lucro Real', 'Actual profit') };
  const CLIENTES = [
    ['Cliente A Comércio Ltda', '12.345.678/0001-00', 'sn'], ['Padaria Exemplo ME', '23.456.789/0001-00', 'sn'], ['Cliente B Serviços Ltda', '34.567.890/0001-00', 'lp'],
    ['Oficina Modelo Ltda', '45.678.901/0001-00', 'sn'], ['Cliente C Indústria Ltda', '56.789.012/0001-11', 'lr'], ['Clínica Demonstração Ltda', '67.890.123/0001-00', 'lp'],
  ].map(([nome, doc, regime], i) => ({ i, nome, doc, regime }));
  /* obrigações do mês, já na ordem do vencimento: [id, cliente, obrigação, órgão, dia (a partir de hoje), valor da guia (0 = declaração, sem guia), situação] */
  const FED = P('Federal', 'Federal'), EST = P('Estadual', 'State'), MUN = P('Municipal', 'Municipal');
  const OBRIG = [
    ['o01', 1, P('Folha enviada ao eSocial', 'Payroll filed to eSocial'), FED, -5, 0, 'entregue'],
    ['o02', 4, P('Guia do ICMS', 'ICMS tax slip'), EST, -4, 8200, 'entregue'],
    ['o03', 2, P('DCTFWeb', 'DCTFWeb return'), FED, -3, 0, 'entregue'],
    ['o04', 0, P('DAS do Simples Nacional', 'Simples Nacional DAS slip'), FED, -2, 5200, 'atraso'],
    ['o05', 3, P('Guia do FGTS', 'FGTS slip'), FED, -1, 960, 'atraso'],
    ['o06', 1, P('DAS do Simples Nacional', 'Simples Nacional DAS slip'), FED, 0, 2200, 'hoje'],
    ['o07', 2, P('Guia do ISS', 'ISS tax slip'), MUN, 0, 750, 'hoje'],
    ['o08', 4, P('DCTFWeb', 'DCTFWeb return'), FED, 0, 0, 'hoje'],
    ['o09', 5, P('Guia de PIS e COFINS', 'PIS and COFINS slip'), FED, 2, 1460, 'pendente'],
    ['o10', 2, P('IRPJ e CSLL do trimestre', 'Quarterly IRPJ and CSLL'), FED, 3, 5300, 'pendente'],
    ['o11', 4, P('EFD-Contribuições', 'EFD-Contribuições return'), FED, 4, 0, 'pendente'],
    ['o12', 0, P('Guia da previdência sobre a folha', 'Payroll social security slip'), FED, 5, 1850, 'pendente'],
    ['o13', 5, P('Guia do ISS', 'ISS tax slip'), MUN, 6, 900, 'pendente'],
    ['o14', 3, P('DAS do Simples Nacional', 'Simples Nacional DAS slip'), FED, 7, 1600, 'pendente'],
    ['o15', 0, P('EFD-Reinf', 'EFD-Reinf return'), FED, 10, 0, 'pendente'],
    ['o16', 5, P('DCTFWeb', 'DCTFWeb return'), FED, 12, 0, 'pendente'],
  ].map(([id, cli, nome, orgao, dia, valor, sit]) => ({ id, cli: CLIENTES[cli], nome, orgao, dia, valor, sit }));
  const SIT = { atraso: [P('Em atraso', 'Overdue'), 'erro'], hoje: [P('Vence hoje', 'Due today'), 'alerta'], pendente: [P('Pendente', 'Pending'), 'info'], entregue: [P('Entregue', 'Filed'), 'ok'] };
  /* documentos que os clientes mandaram pelo portal: [cliente, documento, dia] */
  const DOCS = [[1, P('Extrato bancário do mês', 'Monthly bank statement'), -1], [3, P('Notas de serviço tomadas', 'Service invoices received'), -1], [0, P('Folha de ponto', 'Timesheet'), -2]];
  /* apuração do mês, pronta, de dois clientes do Simples Nacional. Receitas: [atividade, receita, alíquota, DAS da linha];
     tributos: [tributo, valor no sistema, valor no portal]. Valores ilustrativos, não é cálculo oficial. */
  const APUR = {
    0: { rbt12: 600000, receita: 80000, faixa: P('3ª faixa · Anexo I', 'Bracket 3 · Annex I'), aliquota: 7, das: 5200,
      receitas: [[P('Revenda de mercadorias', 'Resale of goods'), 60000, 7, 4200], [P('Revenda com ICMS já recolhido por substituição', 'Resale with ICMS already paid at source'), 20000, 5, 1000]],
      tributos: [['IRPJ', 300, 300], ['CSLL', 200, 200], ['COFINS', 700, 700], ['PIS', 150, 150], ['CPP', 2250, 2250], ['ICMS', 1600, 1600]] },
    1: { rbt12: 360000, receita: 40000, faixa: P('2ª faixa · Anexo I', 'Bracket 2 · Annex I'), aliquota: 6, das: 2200,
      receitas: [[P('Venda de produção própria e revenda', 'Own production and resale'), 30000, 6, 1800], [P('Revenda com ICMS já recolhido por substituição', 'Resale with ICMS already paid at source'), 10000, 4, 400]],
      tributos: [['IRPJ', 120, 120], ['CSLL', 80, 80], ['COFINS', 290, 290], ['PIS', 60, 60], ['CPP', 950, 950], ['ICMS', 700, 700]] },
  };
  /* comparativo de regimes, pronto, para um cenário de 12 meses: [regime, total anual, carga sobre a receita (%), largura da barra (%)] */
  const CENARIO = { cli: CLIENTES[2], receita: 1200000, folha: 10000, margem: 20 };
  const REGIMES = [['sn', 132000, 11, 65], ['lp', 192000, 16, 94], ['lr', 204000, 17, 100]];
  const MENOR = 'sn', ECONOMIA = 60000;
  /* tributo a tributo: [tributo, Simples Nacional, Lucro Presumido, Lucro Real] (0 = não se aplica ou já está no DAS) */
  const PARTILHA = [[P('DAS (guia única)', 'DAS (single slip)'), 132000, 0, 0], ['IRPJ', 0, 54000, 36000], ['CSLL', 0, 34000, 22000], ['PIS', 0, 8000, 15000], ['COFINS', 0, 36000, 71000],
    ['ISS', 0, 36000, 36000], [P('Previdência sobre a folha', 'Social security on payroll'), 0, 24000, 24000]];
  const entregues = {};   // o que a pessoa marcou como entregue nesta visita: sobrevive à troca de idioma

  Hub.registrar({
    id: 'gria',
    ordem: 2,
    grupo: P('Fiscal e financeiro', 'Tax and finance'),
    icone: 'scroll-text',
    nome: P('GRIA', 'GRIA'),
    resumo: P(
      'Sistema completo para escritório contábil: carteira de clientes, agenda de obrigações com prazo, apuração de tributos conferida ao centavo com memória de cálculo, folha, contabilidade, honorários e portal do cliente.',
      'A complete system for an accounting firm: client portfolio, deadline-driven filing calendar, tax calculations checked to the cent with a full calculation trail, payroll, bookkeeping, fees and a client portal.'
    ),
    manual: {
      pt: {
        destaque: 'O GRIA é o sistema de gestão de um escritório contábil, desenvolvido dentro do hub: da carteira de clientes à guia paga, com prazo na agenda, apuração conferida ao centavo e memória de cálculo em cada número.',
        oque: 'O desafio. Um escritório contábil vive de prazo: cada cliente tem um regime, um conjunto de obrigações e um calendário próprio, e um vencimento perdido vira multa para o cliente.\n\nO que o sistema faz. A carteira guarda o cadastro e o regime de cada cliente e gera sozinha a agenda de obrigações do mês, com o vencimento de cada uma. O painel abre o dia com o que está em atraso, o que vence hoje e as guias da semana. A apuração segrega a receita, monta a guia tributo a tributo, mostra a memória de cálculo e compara o valor do sistema com o do portal oficial, com a diferença à vista. O comparativo de regimes simula doze meses e aponta o menor custo. Há ainda folha, contabilidade, pessoa física, honorários, tabelas legais com vigência, automações e o portal em que o cliente recebe as guias e envia documentos.\n\nNesta demonstração pública, o Painel, a Agenda, a Apuração e o Comparativo funcionam com dados fictícios e valores ilustrativos; as outras áreas ficam fora da demonstração.',
        finalidade: 'Dar ao escritório um só lugar para saber o que vence, o que já foi entregue e quanto cada cliente paga, com o caminho de cada número guardado para conferir depois.\n\nProjetado e construído por Ruan Siqueira.',
        alcance: [
          'Carteira de clientes com regime, atividades e responsáveis',
          'Agenda de obrigações gerada pelo regime de cada cliente, com prazo e situação',
          'Apuração com receita segregada, guia por tributo e memória de cálculo',
          'Conferência do valor do sistema com o portal oficial, com a diferença à vista',
          'Comparativo de regimes em doze meses, com o menor custo',
          'Folha, contabilidade, pessoa física, honorários e portal do cliente',
        ],
        tecnologias: ['React', 'TypeScript', 'Banco de dados SQL'],
      },
      en: {
        destaque: 'GRIA is the management system of an accounting firm, built inside the hub: from the client portfolio to the paid tax slip, with deadlines on the calendar, calculations checked to the cent and a calculation trail behind every number.',
        oque: 'The challenge. An accounting firm lives on deadlines: each client has a tax regime, a set of filings and its own calendar, and a missed due date becomes a fine for the client.\n\nWhat the system does. The portfolio keeps each client\'s record and regime and builds the monthly filing calendar on its own, with the due date of each filing. The dashboard opens the day with what is overdue, what is due today and the tax slips of the week. The tax calculation splits revenue, builds the slip tax by tax, shows the calculation trail and compares the system amount with the official portal, with the difference in plain sight. The regime comparison simulates twelve months and points to the lowest cost. There are also payroll, bookkeeping, individuals, fees, legal tables with effective dates, automations and the portal where the client receives tax slips and sends documents.\n\nIn this public demo, the Dashboard, the Calendar, the Tax calculation and the Comparison work on fictitious data and illustrative figures; the other areas are outside the demo.',
        finalidade: 'Give the firm a single place to know what is due, what has been filed and how much each client pays, with the path behind every number kept for later review.\n\nDesigned and built by Ruan Siqueira.',
        alcance: [
          'Client portfolio with regime, activities and owners',
          'Filing calendar built from each client\'s regime, with due date and status',
          'Tax calculation with split revenue, slip by tax and calculation trail',
          'System amount checked against the official portal, with the difference in plain sight',
          'Twelve-month regime comparison, with the lowest cost',
          'Payroll, bookkeeping, individuals, fees and client portal',
        ],
        tecnologias: ['React', 'TypeScript', 'SQL database'],
      },
    },
    /* mini tour: só ganchos do módulo (.gria, data-aba-id), nada que dependa do idioma; termina no cartão fora da demonstração */
    tour: [
      { alvo: '.gria [data-aba-id="painel"]', acao: 'clicar', titulo: P('O dia do escritório num painel', 'The firm\'s day on one dashboard'),
        texto: P('O GRIA abre com o que está em atraso, o que vence hoje e as guias da semana. Marcar uma obrigação como entregue fica registrado.', 'GRIA opens with what is overdue, what is due today and the tax slips of the week. Marking a filing as filed is recorded.') },
      { alvo: '.gria [data-aba-id="agenda"]', acao: 'clicar', titulo: P('Agenda de obrigações', 'Filing calendar'),
        texto: P('Cada cliente ganha as obrigações do próprio regime, com o vencimento de cada uma. A agenda mostra por dia ou por cliente.', 'Each client gets the filings of its own regime, each with its due date. The calendar shows them by day or by client.') },
      { alvo: '.gria [data-aba-id="apuracao"]', acao: 'clicar', titulo: P('Apuração conferida ao centavo', 'Calculation checked to the cent'),
        texto: P('Receita segregada, guia tributo a tributo, memória de cálculo e o valor do sistema ao lado do valor do portal oficial.', 'Split revenue, the slip tax by tax, the calculation trail and the system amount next to the official portal amount.') },
      { alvo: '.gria [data-aba-id="clientes"]', acao: 'clicar', titulo: P('Um sistema inteiro', 'A whole system'),
        texto: P('Carteira de clientes, folha, contabilidade, honorários, pessoa física e portal do cliente fazem parte do mesmo sistema.', 'Client portfolio, payroll, bookkeeping, fees, individuals and the client portal are part of the same system.') },
      { alvo: '.gria .ph-fora', titulo: P('O resto está na versão completa', 'The rest is in the full version'),
        texto: P('A demonstração pública mostra quatro telas. Quer ver o sistema inteiro funcionando? É só me chamar por aqui.', 'The public demo shows four screens. Want to see the whole system running? Just reach me from here.') },
    ],

    montar(el, api) {
      injetarCss();
      const { t, h, ui, fmt } = api;
      const E = api.estado, L = api.lang;
      const tx = (pt, en) => (L === 'en' ? en : pt);
      const filhos = (...f) => f.flat(Infinity).filter(x => x != null && x !== false && x !== '');
      const e = (tag, cls, ...k) => h(tag, cls ? { class: cls } : null, ...k);
      const TAB = ui.tabela({ colunas: [], busca: false }).querySelector('table').className;
      const rs = v => fmt.moeda(v);
      const dataTx = d => fmt.data(api.data(d));
      const comp = () => { const d = api.data(0); d.setDate(1); d.setMonth(d.getMonth() - 1); return fmt.mes(d) + '/' + d.getFullYear(); };   // competência = mês anterior
      const sitDe = o => (entregues[o.id] ? 'entregue' : o.sit);
      const badgeSit = o => ui.badge(SIT[sitDe(o)][0], SIT[sitDe(o)][1]);
      const selo = () => { const b = ui.badge(P('Valores ilustrativos, não é cálculo oficial', 'Illustrative figures, not an official calculation'), 'alerta'); b.classList.add('selo-ilustrativo'); return b; };
      const btn = (texto, aoClicar, o = {}) => {
        const b = ui.botao({ texto, aoClicar, icone: o.ic, tom: o.tom || 'secundario', tamanho: o.g ? null : 'p' });
        if (o.foco) b.setAttribute('data-f', o.foco);
        return b;
      };
      const tab = (rotulo, cab, linhas, o = {}) => h('div', { class: 'ph-tabela-wrap', tabindex: '0', role: 'region', 'aria-label': rotulo, style: { '--ph-tabela-max': o.max || '60vh' } },
        h('table', { class: TAB }, h('caption', { class: 'vh' }, rotulo),
          h('thead', null, h('tr', null, cab.filter(c => c != null && c !== false).map(c => (Array.isArray(c) ? h('th', { scope: 'col', class: 'is-num' }, h('span', null, c[0])) : h('th', { scope: 'col' }, h('span', null, c)))))),
          h('tbody', null, linhas)));
      const td = (x, cls) => h('td', cls ? { class: cls } : null, x);
      const tdn = (x, cls) => h('td', { class: 'is-num' + (cls ? ' ' + cls : '') }, x);
      const cartao = (titulo, icone, conteudo, o = {}) => ui.cartao({ titulo, icone, classe: o.classe, acoes: o.acoes, conteudo: filhos(conteudo) });
      const chips = (opcoes, valor, rotulo, aoMudar, prefixo) => {
        const c = ui.chips({ opcoes, valor, rotulo, aoMudar });
        c.querySelectorAll('button').forEach((b, i) => b.setAttribute('data-f', prefixo + '-' + opcoes[i].valor));
        return c;
      };
      const campo = (rotulo, valor) => h('div', { class: 'campo' }, e('span', 'r', rotulo), e('span', 'v', valor));
      const cliCel = c => td([e('span', 'cli', c.nome), e('span', 'doc', c.doc)], 'is-quebra');
      const cabeca = (kicker, titulo, sub, acoes) => h('div', { class: 'head' }, h('div', null, e('p', 'ph-kicker', kicker), h('h2', { class: 'ph-h1', tabindex: '-1' }, titulo), e('p', 'ph-sub', sub)),
        acoes && h('div', { class: 'ph-linha' }, acoes));
      const raiz = h('div', { class: 'gria' });
      el.append(raiz);
      let abas = null;
      const repintar = foco => { if (!abas) return; abas.recarregar(); const b = foco && raiz.querySelector('[data-f="' + foco + '"]'); if (b) b.focus(); };

      /* ---------- marcar entregue: a única gravação da demonstração, com rastro e auditoria ---------- */
      function entregar(o) {
        ui.backend({ titulo: P('Marcar obrigação como entregue', 'Mark filing as filed'), subtitulo: o.cli.nome + ' · ' + t(o.nome), escrita: 'update',
          passos: [S('api', P('Recebe o pedido da tela', 'Receives the screen request'), 25), S('regra', P('Confere o acesso ao cliente', 'Checks access to the client'), 20),
            S('regra', P('Confere se a obrigação ainda está em aberto', 'Checks that the filing is still open'), 15), S('sql', P('Grava a entrega com data e responsável', 'Saves the filing with date and owner'), 40),
            S('sql', P('Registra o gesto no histórico do cliente', 'Records the action in the client history'), 25), S('api', P('Devolve a agenda atualizada', 'Returns the updated calendar'), 15)],
          resumo: P('A obrigação sai dos vencimentos e fica na agenda como entregue.', 'The filing leaves the due list and stays on the calendar as filed.'),
          aoConcluir: () => { entregues[o.id] = true; repintar(); ui.toast(P('Obrigação marcada como entregue.', 'Filing marked as filed.'), 'ok'); } });
      }
      const acaoCel = o => td(sitDe(o) === 'entregue' ? e('span', 'nota', P('Entregue', 'Filed'))
        : (() => { const b = btn(P('Marcar entregue', 'Mark as filed'), () => entregar(o), { ic: 'check', foco: 'entregar-' + o.id }); b.setAttribute('aria-label', tx('Marcar entregue: ', 'Mark as filed: ') + t(o.nome) + ' · ' + o.cli.nome); return b; })());
      const linhaObrig = (o, comCliente, semOrgao) => h('tr', { 'data-obrig': o.id }, td(dataTx(o.dia), 'mono'), comCliente && cliCel(o.cli), td(t(o.nome), 'is-quebra'), !semOrgao && td(t(o.orgao)),
        tdn(o.valor ? rs(o.valor) : '-'), td(badgeSit(o)), acaoCel(o));
      const cabObrig = (comCliente, semOrgao) => [P('Vencimento', 'Due date'), comCliente && P('Cliente', 'Client'), P('Obrigação', 'Filing'), !semOrgao && P('Órgão', 'Authority'), [P('Valor da guia', 'Slip amount')], P('Situação', 'Status'), P('Ação', 'Action')];

      /* ---------- Painel do escritório ---------- */
      function telaPainel(painel) {
        const abertas = OBRIG.filter(o => sitDe(o) !== 'entregue');
        const n = s => abertas.filter(o => o.sit === s).length;
        const semana = abertas.filter(o => o.dia <= 7), guias = semana.filter(o => o.dia > 0 && o.valor).length;
        const k = ui.kpis([
          { rotulo: P('Em atraso', 'Overdue'), valor: n('atraso'), tom: n('atraso') ? 'erro' : 'ok', icone: 'triangle-alert', detalhe: n('atraso') ? P('obrigações com o prazo vencido', 'filings past the due date') : P('nenhuma obrigação vencida', 'no filing past due') },
          { rotulo: P('Vence hoje', 'Due today'), valor: n('hoje'), tom: n('hoje') ? 'alerta' : 'ok', icone: 'clock', detalhe: P('para entregar até o fim do dia', 'to file by the end of the day') },
          { rotulo: P('Guias a vencer em 7 dias', 'Slips due in 7 days'), valor: guias, tom: 'info', icone: 'receipt', detalhe: P('guias já publicadas para o cliente', 'slips already published to the client') },
          { rotulo: P('Apurações sem conferência', 'Calculations not yet checked'), valor: 1, tom: 'neutro', icone: 'calculator', detalhe: tx('de ', 'of ') + CLIENTES.length + tx(' clientes na competência', ' clients in the period') }]);
        k.classList.add('kpis-painel');
        painel.append(h('div', { class: 'tela' },
          cabeca(tx('Escritório · competência ', 'Firm · period ') + comp(), P('Painel do escritório', 'Firm dashboard'),
            P('O dia do escritório: o que está em atraso, o que vence hoje e o que vence na semana, com o cliente e o valor de cada guia.', 'The firm\'s day: what is overdue, what is due today and what is due this week, with the client and the amount of each slip.'),
            btn(P('Ir para a agenda', 'Go to the calendar'), () => abas.ir('agenda'), { ic: 'calendario', foco: 'ir-agenda' })),
          k,
          h('div', { class: 'tela' },
            cartao(P('Vencimentos: atrasados e próximos 7 dias', 'Due: overdue and next 7 days'), 'calendario', [
              semana.length ? tab(P('Vencimentos da semana', 'Due this week'), cabObrig(true, true), semana.map(o => linhaObrig(o, true, true)), { max: '52vh' })
                : ui.vazio({ icone: 'circle-check', titulo: P('Nenhuma obrigação atrasada ou vencendo nos próximos 7 dias.', 'No filing overdue or due in the next 7 days.') }),
              e('p', 'nota', P('Marcar entregue tira a obrigação desta lista e deixa o gesto no histórico.', 'Marking as filed removes the filing from this list and leaves the action in the history.'))], { classe: 'semana' }),
            cartao(P('Documentos recebidos pelo portal', 'Documents received through the portal'), 'arquivo',
              h('ul', { class: 'docs' }, DOCS.map(([c, doc, d]) => h('li', null, h('div', null, e('span', 'cli', CLIENTES[c].nome), e('span', 'muted', t(doc))), e('span', 'nota mono', dataTx(d))))), { classe: 'portal-docs' }))));
      }

      /* ---------- Agenda de obrigações: por dia ou por cliente, com filtro de situação ---------- */
      function telaAgenda(painel) {
        const eixo = E.eixo || 'dia', f = E.fsit || 'todas';
        const lista = OBRIG.filter(o => f === 'todas' || sitDe(o) === f);
        const conta = s => OBRIG.filter(o => sitDe(o) === s).length;
        const fe = chips([{ valor: 'dia', texto: P('Por dia', 'By day'), icone: 'calendario' }, { valor: 'cliente', texto: P('Por cliente', 'By client'), icone: 'building-2' }], eixo, P('Eixo da agenda', 'Calendar axis'), v => { E.eixo = v; repintar('eixo-' + v); }, 'eixo');
        const fs = chips([{ valor: 'todas', texto: P('Todas', 'All'), contador: OBRIG.length }, { valor: 'atraso', texto: SIT.atraso[0], contador: conta('atraso') }, { valor: 'hoje', texto: SIT.hoje[0], contador: conta('hoje') },
          { valor: 'pendente', texto: P('Pendentes', 'Pending'), contador: conta('pendente') }, { valor: 'entregue', texto: P('Entregues', 'Filed'), contador: conta('entregue') }], f, P('Situação', 'Status'), v => { E.fsit = v; repintar('fsit-' + v); }, 'fsit');
        const nada = ui.vazio({ icone: 'circle-check', titulo: P('Nenhuma obrigação nesta situação.', 'No filing with this status.') });
        const corpo = !lista.length ? nada : eixo === 'dia'
          ? cartao(P('Obrigações por dia', 'Filings by day'), 'calendario', tab(P('Obrigações por dia', 'Filings by day'), cabObrig(true), lista.map(o => linhaObrig(o, true)), { max: '62vh' }), { classe: 'agenda-dia' })
          : h('div', { class: 'tela agenda-cliente' }, CLIENTES.filter(c => lista.some(o => o.cli === c)).map(c => cartao(c.nome + ' · ' + t(REGIME[c.regime]), 'building-2',
            [e('p', 'doc', c.doc), tab(tx('Obrigações de ', 'Filings of ') + c.nome, cabObrig(false), lista.filter(o => o.cli === c).map(o => linhaObrig(o, false)), { max: '40vh' })], { classe: 'do-cliente' })));
        painel.append(h('div', { class: 'tela' },
          cabeca(tx('Agenda · competência ', 'Calendar · period ') + comp(), P('Agenda de obrigações', 'Filing calendar'),
            P('Cada cliente recebe as obrigações do próprio regime, com o vencimento de cada uma. A mesma agenda vale por dia ou por cliente.', 'Each client gets the filings of its own regime, each with its due date. The same calendar works by day or by client.')),
          h('div', { class: 'filtros' }, h('div', { class: 'grupo' }, e('span', 'rot', P('Ver', 'View')), fe), h('div', { class: 'grupo' }, e('span', 'rot', P('Situação', 'Status')), fs)),
          corpo,
          e('p', 'nota', lista.length + tx(lista.length === 1 ? ' obrigação. ' : ' obrigações. ', lista.length === 1 ? ' filing. ' : ' filings. ') + tx('O traço no valor indica declaração, que não tem guia.', 'A dash in the amount marks a return, which has no slip.'))));
      }

      /* ---------- Apuração do mês: resultado pronto, com memória de cálculo e Sistema × Portal ---------- */
      function telaApuracao(painel) {
        const ci = E.apCli === 1 ? 1 : 0, c = CLIENTES[ci], a = APUR[ci];
        const fc = chips([0, 1].map(i => ({ valor: i, texto: CLIENTES[i].nome, icone: 'building-2' })), ci, P('Cliente', 'Client'), v => { E.apCli = v; repintar('apcli-' + v); }, 'apcli');
        const pct = v => fmt.pct(v, 2);
        const conferir = () => ui.backend({ titulo: P('Conferir a apuração com o portal', 'Check the calculation against the portal'), subtitulo: c.nome + ' · ' + comp(),
          passos: [S('api', P('Recebe o pedido da tela', 'Receives the screen request'), 25), S('sql', P('Lê a apuração gravada da competência', 'Reads the saved calculation for the period'), 35),
            S('arquivo', P('Lê o valor informado pelo portal oficial', 'Reads the amount reported by the official portal'), 60), S('regra', P('Compara tributo a tributo', 'Compares tax by tax'), 20),
            S('api', P('Devolve a diferença de cada linha', 'Returns the difference of each line'), 15)],
          resumo: P('Diferença zero em todos os tributos: a apuração confere ao centavo.', 'Zero difference on every tax: the calculation matches to the cent.'),
          aoConcluir: () => ui.toast(P('Conferência concluída: diferença zero.', 'Check finished: zero difference.'), 'ok') });
        painel.append(h('div', { class: 'tela' },
          cabeca(tx('Apuração · competência ', 'Tax calculation · period ') + comp(), P('Apuração do mês', 'Monthly tax calculation'),
            P('Do faturamento à guia: a receita segregada por atividade, o valor de cada tributo, a memória de cálculo e a conferência com o portal oficial.', 'From revenue to the slip: revenue split by activity, the amount of each tax, the calculation trail and the check against the official portal.'),
            btn(P('Conferir com o portal', 'Check against the portal'), conferir, { ic: 'shield-check', foco: 'conferir', tom: 'primario' })),
          h('div', { class: 'selo' }, selo(), e('span', 'nota', P('Clientes, inscrições e valores desta tela são fictícios.', 'Clients, tax IDs and amounts on this screen are fictitious.'))),
          h('div', { class: 'filtros' }, h('div', { class: 'grupo' }, e('span', 'rot', P('Cliente', 'Client')), fc)),
          cartao(c.nome, 'building-2', h('div', { class: 'campos' }, campo(P('Inscrição', 'Tax ID'), c.doc), campo(P('Regime', 'Regime'), REGIME[c.regime]), campo(P('Receita dos 12 meses anteriores', 'Revenue of the previous 12 months'), rs(a.rbt12)),
            campo(P('Receita bruta do mês', 'Gross revenue of the month'), rs(a.receita)), campo(P('Faixa / anexo', 'Bracket / annex'), a.faixa), campo(P('Alíquota efetiva', 'Effective rate'), pct(a.aliquota)), campo(P('Total da guia', 'Slip total'), rs(a.das))), { classe: 'ap-resumo' }),
          h('div', { class: 'duas' },
            h('div', { class: 'tela' },
              cartao(P('Receitas segregadas', 'Split revenue'), 'list', tab(P('Receitas segregadas', 'Split revenue'), [P('Atividade', 'Activity'), [P('Receita', 'Revenue')], [P('Alíquota', 'Rate')], [P('Guia da linha', 'Line amount')]],
                [...a.receitas.map(([ativ, rec, ali, das]) => h('tr', null, td(t(ativ), 'is-quebra'), tdn(rs(rec)), tdn(pct(ali)), tdn(rs(das)))),
                  h('tr', { class: 'total' }, td(P('Total', 'Total')), tdn(rs(a.receita)), tdn(''), tdn(rs(a.das)))], { max: '40vh' }), { classe: 'ap-receitas' }),
              cartao(P('Guia por tributo · Sistema × Portal', 'Slip by tax · System × Portal'), 'shield-check', [
                tab(P('Guia por tributo, sistema e portal', 'Slip by tax, system and portal'), [P('Tributo', 'Tax'), [P('Sistema', 'System')], [P('Portal', 'Portal')], [P('Diferença', 'Difference')]],
                  [...a.tributos.map(([nome, sis, por]) => h('tr', { 'data-tributo': nome }, td(h('b', null, nome)), tdn(rs(sis)), tdn(rs(por)), tdn(rs(0), 'zero'))),
                    h('tr', { class: 'total' }, td(P('Total', 'Total')), tdn(rs(a.das)), tdn(rs(a.das)), tdn(rs(0), 'zero'))], { max: '50vh' }),
                h('div', { class: 'selo' }, ui.badge(P('Confere ao centavo', 'Matches to the cent'), 'ok'), e('span', 'nota', P('O valor do sistema é comparado com o do portal oficial antes de a guia ir para o cliente.', 'The system amount is compared with the official portal before the slip goes to the client.')))], { classe: 'ap-tributos' })),
            cartao(P('Memória de cálculo', 'Calculation trail'), 'scroll-text', [
              h('ol', { class: 'memoria' },
                [[P('Receita dos 12 meses anteriores', 'Revenue of the previous 12 months'), rs(a.rbt12) + tx(' definem a faixa: ', ' set the bracket: ') + t(a.faixa)],
                  [P('Alíquota efetiva', 'Effective rate'), pct(a.aliquota) + tx(', pela tabela legal em vigor na competência', ', from the legal table in force for the period')],
                  [P('Receita segregada', 'Split revenue'), a.receitas.length + tx(' linhas, cada uma com o tratamento da própria atividade', ' lines, each with the treatment of its own activity')],
                  [P('Partilha por tributo', 'Split by tax'), a.tributos.length + tx(' tributos somam ', ' taxes add up to ') + rs(a.das)],
                  [P('Conferência com o portal', 'Check against the portal'), tx('diferença de ', 'difference of ') + rs(0) + tx(' em todos os tributos', ' on every tax')]]
                  .map(([tit, det]) => h('li', null, h('b', null, tit), h('span', null, det)))),
              e('p', 'nota', P('Resumo da memória. Na versão completa, cada linha abre a conta inteira, com a tabela legal usada.', 'Trail summary. In the full version, each line opens the whole computation, with the legal table used.'))], { classe: 'ap-memoria' }))));
      }

      /* ---------- Comparativo de regimes: cenário de 12 meses com o resultado pronto ---------- */
      function telaComparativo(painel) {
        const nomeMenor = t(REGIME[MENOR]);
        painel.append(h('div', { class: 'tela' },
          cabeca(P('Apuração · planejamento tributário', 'Tax calculation · tax planning'), P('Comparativo de regimes', 'Regime comparison'),
            P('O mesmo cenário de doze meses nos três regimes, com o custo anual de cada um, a carga sobre a receita e o menor custo entre os permitidos.', 'The same twelve-month scenario under the three regimes, with the annual cost of each, the burden on revenue and the lowest cost among those allowed.')),
          h('div', { class: 'selo' }, selo(), e('span', 'nota', P('Cenário e resultado escritos para a demonstração.', 'Scenario and result written for the demo.'))),
          cartao(P('Cenário', 'Scenario'), 'building-2', h('div', { class: 'campos' }, campo(P('Cliente', 'Client'), CENARIO.cli.nome), campo(P('Receita em 12 meses', '12-month revenue'), rs(CENARIO.receita)),
            campo(P('Folha mensal', 'Monthly payroll'), rs(CENARIO.folha)), campo(P('Margem de lucro', 'Profit margin'), fmt.pct(CENARIO.margem)), campo(P('Atividade', 'Activity'), P('Prestação de serviços', 'Services'))), { classe: 'cp-cenario' }),
          cartao(P('Custo anual por regime', 'Annual cost by regime'), 'chart-column', [
            tab(P('Custo anual por regime', 'Annual cost by regime'), [P('Regime', 'Regime'), P('Situação', 'Status'), [P('Total anual', 'Annual total')], [P('Carga efetiva sobre a receita', 'Effective burden on revenue')], P('Resultado', 'Result')],
              REGIMES.map(([r, total, carga, larg]) => h('tr', { class: r === MENOR ? 'menor' : null, 'data-regime': r }, td(h('b', null, REGIME[r])), td(ui.badge(P('Permitido', 'Allowed'), 'neutro')), tdn(rs(total)),
                tdn(h('div', { class: 'carga' }, h('span', { class: 'trilho', 'aria-hidden': 'true' }, h('i', { style: { width: larg + '%' } })), h('span', null, fmt.pct(carga, 1)))),
                td(r === MENOR ? ui.badge(P('Menor custo', 'Lowest cost'), 'ok') : ''))), { max: '40vh' }),
            h('p', { class: 'menor-custo', role: 'status' }, tx('Menor custo entre os regimes permitidos: ', 'Lowest cost among the allowed regimes: '), h('b', null, nomeMenor), tx(', com ', ', with ') + rs(ECONOMIA) + tx(' a menos por ano que o segundo colocado.', ' less per year than the runner-up.'))], { classe: 'cp-regimes' }),
          cartao(P('Tributo a tributo', 'Tax by tax'), 'list', [
            tab(P('Tributo a tributo por regime', 'Tax by tax for each regime'), [P('Tributo', 'Tax'), ...REGIMES.map(([r]) => [REGIME[r]])],
              [...PARTILHA.map(([nome, ...v]) => h('tr', null, td(h('b', null, nome)), v.map(x => tdn(x ? rs(x) : '-')))),
                h('tr', { class: 'total' }, td(P('Total anual', 'Annual total')), REGIMES.map(([, total]) => tdn(rs(total))))], { max: '50vh' }),
            e('p', 'nota', P('No Simples Nacional os tributos saem numa guia única. O traço indica tributo que não se aplica ao regime ou que já está na guia única.', 'Under Simples Nacional the taxes go on a single slip. A dash marks a tax that does not apply to the regime or is already on the single slip.'))], { classe: 'cp-partilha' })));
      }

      /* ---------- as áreas do GRIA nas abas do kit; quatro são navegáveis, as outras abrem o cartão fora da demonstração ---------- */
      const NAVEGA = { painel: telaPainel, agenda: telaAgenda, apuracao: telaApuracao, comparativo: telaComparativo };
      const TELAS = [['painel', P('Painel', 'Dashboard'), 'layout-dashboard'], ['agenda', P('Agenda', 'Calendar'), 'calendario'], ['apuracao', P('Apuração', 'Tax calculation'), 'calculator'],
        ['comparativo', P('Comparativo de regimes', 'Regime comparison'), 'chart-column'], ['clientes', P('Clientes', 'Clients'), 'building-2'], ['honorarios', P('Honorários', 'Fees'), 'wallet'],
        ['fiscal', P('Fiscal e XML', 'Tax books and XML'), 'receipt'], ['folha', P('Folha', 'Payroll'), 'users'], ['contabilidade', P('Contabilidade', 'Bookkeeping'), 'book-open'],
        ['pessoa_fisica', P('Pessoa física', 'Individuals'), 'id-card'], ['portal', P('Portal do cliente', 'Client portal'), 'app-window'], ['tabelas', P('Tabelas', 'Legal tables'), 'list'], ['automacoes', P('Automações', 'Automations'), 'workflow']];
      abas = ui.abas({ rotulo: P('Áreas do GRIA', 'GRIA areas'), chave: 'aba',
        abas: TELAS.map(([id, rotulo, icone]) => ({ id, rotulo, icone, montar: painel => { if (NAVEGA[id]) NAVEGA[id](painel); else painel.append(ui.foraDaDemo({ titulo: rotulo })); } })) });
      abas.querySelector('.ph-abas-lista').classList.add('gria-nav');
      raiz.append(abas);
    },
  });
})();
