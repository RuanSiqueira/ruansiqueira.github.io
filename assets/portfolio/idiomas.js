// Idiomas da página: o português continua escrito no HTML; este arquivo guarda o dicionário do inglês da página nova
// (abertura, faixas, seções) e faz a troca sem recarregar.
// Como funciona: a chave é o texto em português, do jeito que aparece na página (um nó de texto ou um atributo
// legível: alt, aria-label, data-nome). Na troca, cada nó de texto que tem tradução é substituído e o original fica
// guardado para a volta. As fichas antigas usam outro caminho: data-i18n="chave", com o inglês em en_fichas.js
// (baixado só quando o idioma é o inglês). A escolha fica salva em localStorage["plaqueta-lang"], a mesma chave da
// demonstração, e também pode vir pela URL (?lang=en ou ?lang=pt).

export const EN = {
  // ── página e logotipo
  'Ruan Siqueira · Engenheiro de software': 'Ruan Siqueira · Software engineer',
  'Ruan Siqueira, engenheiro de software em Marau-RS. Projeto e construo o hub de sistemas com IA, em produção numa indústria, e uma biblioteca de interfaces.':
    'Ruan Siqueira, software engineer in Marau, Brazil. I design and build an AI systems hub, in production at a manufacturer, and an interface library.',
  'Ruan Siqueira, engenheiro de software: início': 'Ruan Siqueira, software engineer: home',
  'ENGENHEIRO DE SOFTWARE': 'SOFTWARE ENGINEER',
  'Principal': 'Main',
  'IA': 'AI',
  'Sistemas': 'Systems',
  'Sobre': 'About',
  'Abrir o hub': 'Open the hub',
  'Seções da página': 'Page sections',

  // ── abertura: capítulos 01 a 05
  'O hub': 'The hub',
  '01 / Engenharia de software': '01 / Software engineering',
  'com IA.': 'with AI.',
  'Projeto e construo o hub,': 'I design and build the hub,',
  'em produção numa indústria,': 'in production at a manufacturer,',
  'e uma biblioteca de interfaces.': 'and an interface library.',
  'Role para ver uma nota passar': 'Scroll to watch an invoice go through',
  'Notebook mostrando o painel inicial do hub de sistemas, com dados fictícios': 'Laptop showing the home panel of the systems hub, with sample data',
  // capítulo 01 no estado biblioteca (primeira_tela.js); "Interfaces" e "AI Library Hub" são iguais nos dois idiomas
  'Projeto em destaque': 'Featured project',
  '01 / Produto próprio': '01 / My own product',
  'prontas.': 'to ship.',
  'Projeto e construo uma biblioteca,': 'I design and build a library,',
  'com código e prompt': 'with code and a prompt',
  'em cada item.': 'in every item.',
  'Visitar ailibraryhub.com': 'Visit ailibraryhub.com',
  'Visitar ailibraryhub.com, abre em nova aba': 'Visit ailibraryhub.com, opens in a new tab',
  'Notebook mostrando a página inicial do AI Library Hub, no tema escuro': 'Laptop showing the AI Library Hub home page, in the dark theme',
  'NF Autônoma': 'Autonomous Invoice Posting',
  '02 / NF Autônoma': '02 / Autonomous Invoice Posting',
  'A nota chega.': 'The invoice arrives.',
  'O robô lê.': 'The robot reads it.',
  'As regras decidem.': 'Rules decide.',
  'A IA só entra no caso ambíguo.': 'AI only steps in on the ambiguous case.',
  'Notebook mostrando uma nota de entrada passando pelos passos do fluxo, com dados fictícios': 'Laptop showing an incoming invoice going through the steps of the flow, with sample data',
  '03 / GRIA': '03 / GRIA',
  'Financeiro': 'Finance',
  'e contábil.': 'and accounting.',
  'Um escritório contábil inteiro,': 'A whole accounting office,',
  'desenvolvido dentro do hub.': 'built inside the hub.',
  'Notebook mostrando o sistema financeiro e contábil, com dados fictícios': 'Laptop showing the finance and accounting system, with sample data',
  'Pessoas e vendas': 'People and sales',
  '04 / Pessoas e vendas': '04 / People and sales',
  'Pergunte.': 'Ask.',
  'A IA monta.': 'AI builds it.',
  'RH, BI de Vendas e CRM no mesmo hub,': 'HR, Sales BI and CRM in the same hub,',
  'cada um com a IA no lugar certo.': 'each with AI in the right place.',
  'RH · Gestão de Pessoas': 'HR · People Management',
  'Notebook mostrando o sistema de gestão de pessoas, com dados fictícios': 'Laptop showing the people management system, with sample data',
  'Agora é com você': 'Your turn',
  '05 / Agora é com você': '05 / Your turn',
  'Escolha o sistema.': 'Pick a system.',
  'Gire o notebook.': 'Spin the laptop.',
  'Sistema na tela do notebook': 'System on the laptop screen',
  'RH': 'HR',
  'BI de Vendas': 'Sales BI',
  'Giro automático': 'Auto spin',
  'Arraste para girar, ou use as setas esquerda e direita do teclado.': 'Drag to spin, or use the left and right arrow keys.',
  'Ver todos os sistemas': 'See all systems',
  'Notebook mostrando o sistema escolhido, com dados fictícios': 'Laptop showing the chosen system, with sample data',

  // ── leitura: chamada e os 5 principais
  'Em destaque': 'Featured',
  'Sistemas em destaque': 'Featured systems',
  'Os 5': 'The top',
  'principais.': 'five.',
  'Cinco sistemas que projetei e construí.': 'Five systems I designed and built.',
  'Em todos, a regra vem primeiro e a pessoa confirma.': 'In all of them, the rule comes first and a person confirms.',
  '/ 05 · Fiscal': '/ 05 · Tax',
  'Lê o XML, decide pelo documento e pelo cadastro e prepara o lançamento da nota de entrada, com cada decisão explicada.':
    'Reads the invoice file, decides from the document and the master data, and prepares the posting of the incoming invoice, with every decision explained.',
  'Regra': 'Rule',
  'Documento e cadastro decidem antes de qualquer estatística.': 'Document and master data decide before any statistics do.',
  'Entra só no caso ambíguo, e a linha fica marcada.': 'Steps in only on the ambiguous case, and the line stays flagged.',
  'Pessoa': 'Person',
  'Vê a simulação completa e confirma antes de gravar.': 'Sees the full simulation and confirms before anything is saved.',
  'Abrir no hub': 'Open in the hub',
  'Ler o caso completo': 'Read the full case',
  'Lançar uma nota de entrada mexe ao mesmo tempo em estoque, impostos, livro fiscal, contas a pagar, ordem de compra e orçamento. É o projeto mais difícil que já conduzi: automatizar sem perder o controle.':
    'Posting an incoming invoice touches inventory, taxes, the tax ledger, accounts payable, the purchase order and the budget, all at once. It is the hardest project I have led: automating without losing control.',
  'Levantei os requisitos com as áreas usuárias e transformei as respostas em regras escritas. O sistema lê o XML, decide pela fonte, simula o lançamento completo e só grava no sistema de gestão da empresa o que passa em todas as travas. O que não passa fica segurado, com o motivo por escrito.':
    'I gathered the requirements with the teams that use it and turned their answers into written rules. The system reads the invoice file, decides from the source, simulates the full posting and only saves to the company\'s business system what passes every check. Whatever does not pass is held, with the reason in writing.',
  'Tela da NF Autônoma com dados fictícios: os seis passos de uma nota de entrada, com a pessoa confirmando só a exceção.':
    'Autonomous Invoice Posting screen with sample data: the six steps of an incoming invoice, with a person confirming only the exception.',
  '/ 05 · Financeiro e contabilidade': '/ 05 · Finance and accounting',
  'Sistema de escritório contábil completo, com clientes, obrigações, fiscal, contabilidade e folha, desenvolvido dentro do hub.':
    'A complete accounting office system, with clients, filings, tax, accounting and payroll, built inside the hub.',
  'Escritório': 'Office',
  'Clientes, obrigações e prazos num painel só.': 'Clients, filings and deadlines on a single panel.',
  'Prepara o rascunho do lançamento a partir do documento.': 'Prepares a draft entry from the document.',
  'O contador confere e confirma antes de fechar.': 'The accountant reviews and confirms before closing.',
  'O caso completo do GRIA entra aqui: a situação do escritório, o que construí e como cada módulo conversa com os outros.':
    'The full GRIA case goes here: the situation at the office, what I built and how each module talks to the others.',
  'Tela do GRIA com dados fictícios: obrigações do mês entregues, a vencer e em atraso, e a situação de um cliente.':
    'GRIA screen with sample data: the month\'s filings delivered, due and overdue, and the status of one client.',
  'Gestão de Pessoas': 'People Management',
  '/ 05 · Pessoas': '/ 05 · People',
  'A partir da folha, abre no prazo as entrevistas e as conversas de experiência, e o RH registra o que foi conversado.':
    'Working from payroll, it opens interviews and probation check-ins on time, and HR records what was said.',
  'Folha': 'Payroll',
  'Admissão ou desligamento vira conversa na fila, com prazo.': 'A hire or a departure becomes a conversation in the queue, with a deadline.',
  'Analisa as respostas sem nome nem identificador de pessoa.': 'Analyzes the answers with no name or personal identifier.',
  'O RH conduz a conversa e registra o que foi dito.': 'HR leads the conversation and records what was said.',
  'Entrevistas e conversas de acompanhamento dependem de datas que mudam a cada admissão e a cada desligamento. O sistema cuida do calendário e das filas, e as pessoas do RH ficam com a conversa.':
    'Interviews and check-ins depend on dates that change with every hire and every departure. The system looks after the calendar and the queues, and the HR team keeps the conversation.',
  'Tela da Gestão de Pessoas com dados fictícios: conversas de 30 e 90 dias com prazo e o resumo de uma conversa feito pela IA.':
    'People Management screen with sample data: 30 and 90 day check-ins with deadlines and an AI summary of one conversation.',
  '/ 05 · Comercial': '/ 05 · Sales',
  'Análise de vendas dentro do hub: o departamento monta os próprios dashboards e cada número explica como é calculado.':
    'Sales analysis inside the hub: the department builds its own dashboards and every number explains how it is calculated.',
  'Cada número mostra a conta e a origem do dado.': 'Every number shows the math and where the data comes from.',
  'Prepara um rascunho de dashboard a partir de um pedido escrito.': 'Prepares a draft dashboard from a written request.',
  'O departamento ajusta e grava o próprio dashboard.': 'The department adjusts and saves its own dashboard.',
  'O caso completo do BI de Vendas entra aqui: por que o motor de análise fica dentro do hub, como a pergunta escrita vira rascunho e como cada número é conferido.':
    'The full Sales BI case goes here: why the analysis engine lives inside the hub, how a written question becomes a draft and how every number is checked.',
  'Tela do BI de Vendas com dados fictícios: uma pergunta escrita e o gráfico de vendas por região montado pela IA.':
    'Sales BI screen with sample data: a written question and the sales by region chart built by AI.',
  'O CRM que a própria gestão monta: funil, metas e cadências na tela, carteira e prospecção num lugar só.':
    'The CRM that managers set up themselves: pipeline, targets and cadences on screen, accounts and prospecting in one place.',
  'Cada contato registrado já marca a data do próximo.': 'Every logged contact already sets the date of the next one.',
  'Escreve a mensagem de acompanhamento e resume o cliente antes da visita.': 'Writes the follow-up message and summarizes the client before the visit.',
  'O vendedor revisa, envia e conduz a negociação.': 'The salesperson reviews, sends and leads the negotiation.',
  'Levantei com a equipe comercial como a carteira e a prospecção funcionavam e projetei e construí o sistema, do banco de dados à tela. Colunas, metas, cadências e modelos de mensagem são configurados na tela, sem programar.':
    'I worked out with the sales team how accounts and prospecting ran, then designed and built the system, from the database to the screen. Columns, targets, cadences and message templates are set up on screen, with no coding.',
  'Tela do AUTO CRM com dados fictícios: o funil de clientes em quatro colunas, com um cartão movido pelo robô.':
    'AUTO CRM screen with sample data: the client pipeline in four columns, with one card moved by the robot.',

  // ── leitura: todos os sistemas
  'Todos os sistemas': 'All systems',
  'O hub inteiro': 'The whole hub',
  'Todos os': 'All the',
  'sistemas.': 'systems.',
  'Os demais, por departamento.': 'The rest, by department.',
  'Todos abrem com o mesmo login.': 'They all open with the same login.',
  'Fiscal': 'Tax',
  'Nota de Débito': 'Debit Note',
  'Cria a nota a partir do pedido.': 'Creates the note from the order.',
  'Validação de notas × pedidos': 'Invoice × order check',
  'Confere nota e pedido, ao centavo.': 'Checks invoice against order, to the cent.',
  'Controle de verba': 'Budget control',
  'Mostra a verba antes de a compra sair.': 'Shows the budget before the purchase goes out.',
  'Planejamento orçamentário': 'Budget planning',
  'Cada gestor monta o orçamento do ano.': 'Each manager builds the budget for the year.',
  'Comercial': 'Sales',
  'Motor de clientes': 'Customer Engine',
  'Reativação de clientes': 'Customer Engine',
  'Encontra clientes inativos e retoma o contato.': 'Finds inactive clients and gets back in touch.',
  'Funis do CRM': 'CRM pipelines',
  'Cada equipe acompanha o próprio funil.': 'Each team follows its own pipeline.',
  'Leads e campanhas': 'Leads and campaigns',
  'Recebe o lead da campanha e encaminha.': 'Takes in the campaign lead and routes it.',
  'Raio-X do cliente': 'Client X-ray',
  'Reúne histórico e compras de cada cliente.': 'Brings together each client\'s history and purchases.',
  'Atendimento com IA': 'Support with AI',
  'Responde no WhatsApp e passa para a pessoa.': 'Answers on WhatsApp and hands over to a person.',
  'Saldo para venda': 'Stock to sell',
  'Mostra o que pode ser atendido no prazo.': 'Shows what can be delivered on time.',
  'Pessoas': 'People',
  'Pesquisa de clima': 'Climate survey',
  'Pesquisas anônimas com relatório pronto na hora.': 'Anonymous surveys with the report ready right away.',
  'Carrossel TV': 'TV carousel',
  'O recado certo na TV de cada setor.': 'The right message on each area\'s TV.',
  'Operação': 'Operations',
  'Planejamento de importados': 'Import planning',
  'Indica o que comprar e até quando.': 'Says what to buy and by when.',
  'Inventário de bobinas': 'Coil inventory',
  'Mede o fio da bobina pela foto.': 'Measures the wire on a coil from a photo.',
  'Almoxarifado': 'Stockroom',
  'Registra retiradas e devoluções de materiais.': 'Logs materials taken out and returned.',
  'Controle de veículos': 'Vehicle control',
  'Agenda os veículos e registra cada saída.': 'Books the vehicles and logs every trip.',
  'Conhecimento': 'Knowledge',
  'Base de conhecimento': 'Knowledge base',
  'Guarda regras e respostas de cada área.': 'Keeps each area\'s rules and answers.',

  // ── seções vindas da página anterior, no navegador lateral (os títulos delas na página são data-i18n, do en_fichas.js)
  'Casos completos': 'Full cases',
  'Mais sobre o trabalho': 'More about the work',

  // ── leitura: quem sou e contato
  'Quem sou': 'About me',
  'Engenheiro': 'Software',
  'de software.': 'engineer.',
  'Eu me formei em Engenharia de Software em 2026. Projeto e construo sistemas com IA que já rodam em produção numa indústria, com supervisão humana.':
    'I graduated in Software Engineering in 2026. I design and build systems with AI that already run in production at an industrial company, with human oversight.',
  'Antes do código, passei por infraestrutura e por controladoria. Isso me ajuda a acompanhar um problema do servidor até a regra de negócio e a tela que a equipe usa.':
    'Before code, I worked in infrastructure and in financial control. That helps me follow a problem from the server to the business rule and the screen the team uses.',
  'Infraestrutura': 'Infrastructure',
  'Comecei cuidando de rede e de servidores.': 'I started out looking after networks and servers.',
  'Controladoria': 'Financial control',
  'Aprendi como a empresa mede orçamento e resultado.': 'I learned how a company measures budget and results.',
  'Engenharia de Software': 'Software Engineering',
  'Estudei e passei a escrever os sistemas que as áreas pediam.': 'I studied and began writing the systems the teams asked for.',
  'Sistemas com IA': 'Systems with AI',
  'Hoje sou engenheiro de software, com diversos projetos em funcionamento.': 'Today I am a software engineer with several projects up and running.',
  'Contato': 'Contact',
  'Para conversar sobre sistemas com IA,': 'To talk about systems with AI,',
  'escreva para mim.': 'write to me.',
  'E-mail': 'Email',
  'Voltar ao topo ↑': 'Back to top ↑',

};

const ATRIBUTOS = ['alt', 'aria-label', 'data-nome'];
const limpo = s => s.replace(/\s+/g, ' ').trim();
const originais = new WeakMap();   // nó de texto -> texto em português, como estava
const atributosPT = new WeakMap(); // elemento -> { atributo: valor em português }
const tituloPT = document.title;
const descricao = document.querySelector('meta[name="description"]');
const descricaoPT = descricao?.content ?? '';

// Idioma inicial: da URL, senão o que ficou salvo (a mesma chave da demonstração), senão português.
const CHAVE = 'plaqueta-lang';
const daURL = new URLSearchParams(location.search).get('lang');
let salvo = null;
try { salvo = localStorage.getItem(CHAVE); } catch { /* armazenamento bloqueado: segue sem lembrar */ }
let lingua = /^(en|pt)$/.test(daURL ?? '') ? daURL : salvo === 'en' ? 'en' : 'pt';
// O idioma que veio pela URL também fica salvo: a demonstração lê só o armazenamento.
if (lingua === daURL && lingua !== salvo) try { localStorage.setItem(CHAVE, lingua); } catch { /* sem armazenamento: vale só nesta visita */ }

// Tradução de um texto em português (null se não houver).
function emIngles(pt) {
  const en = EN[limpo(pt)];
  return en === undefined ? null : en;
}
export const t = pt => (lingua === 'en' ? emIngles(pt) ?? pt : pt);

// ── Fichas antigas: textos marcados com data-i18n="chave" e data-i18n-attr="atributo:chave;atributo:chave".
// O inglês delas fica em en_fichas.js (EN_FICHAS), que só é baixado quando o idioma é o inglês. O português é o
// que está no HTML: fica guardado na primeira troca, para a volta.
let fichasEN = null, pedidoFichas = null;
const fichasPT = new WeakMap();    // elemento -> { texto, atributos: { atributo: valor } } em português
const paresDe = el => el.getAttribute('data-i18n-attr').split(';').map(p => p.split(':').map(s => s.trim())).filter(p => p.length === 2);
function traduzirFichas() {
  const en = lingua === 'en' ? fichasEN : null;
  if (lingua === 'en' && !en) return;   // o dicionário ainda não chegou: fica em português até chegar
  document.querySelectorAll('[data-i18n],[data-i18n-attr]').forEach(el => {
    let pt = fichasPT.get(el);
    if (!pt) {
      if (!en) return;                  // nunca foi trocado: já está em português
      pt = { texto: el.textContent, atributos: {} };
      fichasPT.set(el, pt);
    }
    if (el.hasAttribute('data-i18n')) {
      const v = en?.[el.getAttribute('data-i18n')];
      const texto = typeof v === 'string' ? v : pt.texto;
      if (el.textContent !== texto) el.textContent = texto;
    }
    if (el.hasAttribute('data-i18n-attr')) paresDe(el).forEach(([a, k]) => {
      pt.atributos[a] ??= el.getAttribute(a) ?? '';
      const v = en?.[k];
      const valor = typeof v === 'string' ? v : pt.atributos[a];
      if (el.getAttribute(a) !== valor) el.setAttribute(a, valor);
    });
  });
}
function pedirFichas() {
  if (!document.querySelector('[data-i18n],[data-i18n-attr]')) return Promise.resolve();
  return (pedidoFichas ??= import('./en_fichas.js')
    .then(m => { fichasEN = m.EN_FICHAS ?? {}; })
    .catch(erro => { pedidoFichas = null; console.warn('Dicionário das fichas indisponível: elas ficam em português.', erro); }));
}

// Troca os textos de um trecho da página para o idioma atual.
function traduzir(raiz) {
  // Fora do andador: script, estilo, noscript e tudo o que tem data-i18n (essas subárvores são das fichas).
  const andador = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT, {
    acceptNode: n => (n.parentElement?.closest('script,style,noscript,[data-i18n]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  const nos = [];
  while (andador.nextNode()) nos.push(andador.currentNode);
  nos.forEach(no => {
    // Se o texto do nó não é o inglês que este arquivo pôs, é português novo (escrito por script): guarda de novo.
    const guardado = originais.get(no);
    if (!guardado || (no.nodeValue !== guardado.en && no.nodeValue !== guardado.pt)) originais.set(no, { pt: no.nodeValue, en: null });
    const reg = originais.get(no);
    if (lingua === 'pt') { if (no.nodeValue !== reg.pt) no.nodeValue = reg.pt; return; }
    const en = emIngles(reg.pt);
    if (en === null) return;
    // mantém os espaços das pontas, que fazem parte do desenho da linha
    reg.en = reg.pt.match(/^\s*/)[0] + en + reg.pt.match(/\s*$/)[0];
    if (no.nodeValue !== reg.en) no.nodeValue = reg.en;
  });
  const elementos = raiz.nodeType === 1 ? [raiz, ...raiz.querySelectorAll('[alt],[aria-label],[data-nome]')] : [];
  elementos.forEach(el => {
    // atributo que a ficha já traduz pela chave (data-i18n-attr) não passa por aqui
    const daFicha = el.hasAttribute('data-i18n-attr') ? paresDe(el).map(p => p[0]) : [];
    ATRIBUTOS.forEach(a => {
      if (!el.hasAttribute(a) || daFicha.includes(a)) return;
      const pt = (atributosPT.get(el) ?? atributosPT.set(el, {}).get(el));
      pt[a] ??= el.getAttribute(a);
      const valor = lingua === 'en' ? emIngles(pt[a]) ?? pt[a] : pt[a];
      if (el.getAttribute(a) !== valor) el.setAttribute(a, valor);
    });
  });
}

function aplicar() {
  document.documentElement.lang = lingua === 'en' ? 'en' : 'pt-BR';
  document.title = lingua === 'en' ? emIngles(tituloPT) ?? tituloPT : tituloPT;
  if (descricao) descricao.content = lingua === 'en' ? emIngles(descricaoPT) ?? descricaoPT : descricaoPT;
  traduzir(document.body);
  traduzirFichas();
  // em inglês, as fichas trocam quando o dicionário delas chega (se o idioma ainda for o inglês)
  if (lingua === 'en' && !fichasEN) pedirFichas().then(() => { if (fichasEN) { traduzirFichas(); idioma.aoTraduzirFichas?.(); } });
  document.querySelectorAll('[data-lingua]').forEach(a => a.setAttribute('aria-current', String(a.dataset.lingua === lingua)));
}

export const idioma = {
  get lingua() { return lingua; },
  get sufixo() { return lingua === 'en' ? '_en' : ''; },   // dos arquivos de imagem: tela_N_en.webp, hub_tela_en.webp
  aoTraduzirFichas: null,   // avisado quando os textos das fichas chegam depois (mudam de tamanho: refazer medidas)
  aplicar,
  definir(nova) {
    if (nova === lingua) return false;
    lingua = nova;
    try { localStorage.setItem(CHAVE, lingua); } catch { /* sem armazenamento: vale só nesta visita */ }
    aplicar();
    return true;
  },
};
