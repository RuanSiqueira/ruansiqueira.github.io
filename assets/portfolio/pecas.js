// Cortes de cada tela nas peças da própria interface (barra, título, cartões, linhas, colunas).
// Em pixels da textura de 1280 x 800: [x, y, largura, altura]. Os cortes passam pelos vãos entre os cartões
// e cobrem a tela inteira, sem sobra nem buraco. Valem para tex/tela_N.png e para tex/tela_N_en.png.
// Usados em dois lugares: nas trocas de tela do notebook (abertura.js) e nas mini-telas da leitura (leitura.js).
export const LARG_TELA = 1280, ALT_TELA = 800;
export const CORTES = {
  1: [ // painel inicial: saudação, cartão azul e seis cartões de sistema
    [0, 0, 1280, 88], [0, 88, 471, 193], [0, 281, 471, 519],
    [471, 88, 385, 242], [856, 88, 424, 242], [471, 330, 385, 224], [856, 330, 424, 224], [471, 554, 385, 246], [856, 554, 424, 246],
  ],
  2: [ // NF Autônoma: uma peça por etapa da nota
    [0, 0, 1280, 94], [0, 94, 1280, 84],
    [0, 178, 1280, 100], [0, 278, 1280, 92], [0, 370, 1280, 90], [0, 460, 1280, 131], [0, 591, 1280, 91], [0, 682, 1280, 118],
  ],
  3: [ // GRIA: obrigações do mês, três números e as linhas do cliente
    [0, 0, 1280, 93], [0, 93, 1280, 84],
    [0, 177, 786, 443], [0, 620, 280, 180], [280, 620, 220, 180], [500, 620, 286, 180],
    [786, 177, 494, 253], [786, 430, 494, 102], [786, 532, 494, 104], [786, 636, 494, 164],
  ],
  4: [ // RH: quatro conversas à esquerda e o resumo da IA à direita, linha a linha
    [0, 0, 1280, 93], [0, 93, 1280, 83],
    [0, 176, 599, 154], [0, 330, 599, 146], [0, 476, 599, 146], [0, 622, 599, 178],
    [599, 176, 681, 220], [599, 396, 681, 70], [599, 466, 681, 72], [599, 538, 681, 262],
  ],
  5: [ // BI de Vendas: a pergunta, o título do gráfico, uma peça por barra e os dois cartões
    [0, 0, 1280, 88], [0, 88, 1280, 128], [0, 216, 861, 100],
    [0, 316, 268, 484], [268, 316, 180, 484], [448, 316, 180, 484], [628, 316, 233, 484],
    [861, 216, 419, 282], [861, 498, 419, 302],
  ],
  6: [ // AUTO CRM: uma peça por coluna do funil
    [0, 0, 1280, 93], [0, 93, 1280, 84],
    [0, 177, 339, 623], [339, 177, 302, 623], [641, 177, 301, 623], [942, 177, 338, 623],
  ],
  7: [ // AI Library Hub (página inicial, tema escuro): faixas da interface. O título tem 3 linhas em PT e 2 em EN (tudo
       // abaixo dele desce 89 px em PT): os cortes passam só pelos vãos comuns aos dois idiomas, inclusive entre as linhas do título
    [0, 0, 1280, 85], [0, 85, 1280, 126], [0, 211, 1280, 103], [0, 314, 1280, 89], [0, 403, 1280, 94], [0, 497, 1280, 223], [0, 720, 1280, 80],
  ],
};
// Checagem: a soma das áreas de cada tela tem de dar a tela inteira (pega coordenada errada na hora).
for (const [n, cortes] of Object.entries(CORTES)) {
  console.assert(cortes.reduce((s, [, , w, h]) => s + w * h, 0) === LARG_TELA * ALT_TELA, `cortes da tela ${n} não fecham`);
}
