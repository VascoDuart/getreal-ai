// Diagrama de casos de uso (versão 3) do GetReal AI: só atores, casos de uso e associações (sem include/extend).
// Gera DCU.svg e DCU.png nesta pasta. Uso: node docs/casos_de_uso/gerar_dcu.js
const fs = require('fs');
const path = require('path');
const { chromium } = require(path.join(__dirname, '../../testes/node_modules/@playwright/test'));

const W = 1180, H = 700;
const COR = { linha: '#263142', texto: '#0E1116', sec: '#5B6576', caixa: '#F4F6F9', uc: '#E8F6F5', ucBorda: '#1F8F85', novo: '#FFF4E8', novoBorda: '#F2A65A' };
const sistema = { x: 330, y: 80, w: 520, h: 560 };
const ucs = [
  { id: 'UC-002', nome: ['Configurar', 'oponente de IA'], y: 170 },
  { id: 'UC-001', nome: ['Realizar simulação', 'de entrevista'], y: 300 },
  { id: 'UC-003', nome: ['Receber relatório', 'de feedback'], y: 430 },
  { id: 'UC-004', nome: ['Gerir conta'], y: 560, novo: true }
];
const UCX = sistema.x + sistema.w / 2, RX = 150, RY = 46;
const atores = [
  { nome: ['Utilizador'], x: 150, y: 330, lado: 'esq' },
  { nome: ['«sistema externo»', 'Serviço LLM'], x: 1030, y: 190, lado: 'dir' },
  { nome: ['«sistema externo»', 'Serviço de', 'avatar e voz'], x: 1030, y: 380, lado: 'dir' },
  { nome: ['«sistema externo»', 'Serviço de', 'autenticação'], x: 1030, y: 560, lado: 'dir', novo: true }
];
const assoc = [
  [0, 'UC-002'], [0, 'UC-001'], [0, 'UC-003'], [0, 'UC-004'],
  [1, 'UC-002', true], [1, 'UC-001'], [1, 'UC-003'],
  [2, 'UC-001'],
  [3, 'UC-004', true]
];

function boneco(a) {
  const { x, y } = a, c = a.novo ? COR.novoBorda : COR.linha;
  let s = `<g stroke="${c}" stroke-width="2.2" fill="none">` +
    `<circle cx="${x}" cy="${y - 52}" r="14" fill="#fff"/>` +
    `<line x1="${x}" y1="${y - 38}" x2="${x}" y2="${y}"/>` +
    `<line x1="${x - 24}" y1="${y - 24}" x2="${x + 24}" y2="${y - 24}"/>` +
    `<line x1="${x}" y1="${y}" x2="${x - 18}" y2="${y + 30}"/>` +
    `<line x1="${x}" y1="${y}" x2="${x + 18}" y2="${y + 30}"/></g>`;
  a.nome.forEach((t, i) => {
    const est = t.startsWith('«') ? `font-size="13" fill="${COR.sec}" font-style="italic"` : `font-size="16" fill="${COR.texto}" font-weight="600"`;
    s += `<text x="${x}" y="${y + 54 + i * 19}" text-anchor="middle" ${est}>${t}</text>`;
  });
  return s;
}
function ponto(a, uc) {
  // da figura do ator até à borda da elipse do caso de uso
  const ax = a.lado === 'esq' ? a.x + 30 : a.x - 30, ay = a.y - 20;
  const dx = ax - UCX, dy = ay - uc.y, k = 1 / Math.sqrt((dx * dx) / (RX * RX) + (dy * dy) / (RY * RY));
  return [ax, ay, UCX + dx * k, uc.y + dy * k];
}

let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Calibri, Arial, sans-serif">` +
  `<rect width="${W}" height="${H}" fill="#fff"/>` +
  `<text x="${W / 2}" y="40" text-anchor="middle" font-size="22" font-weight="700" fill="${COR.texto}">Diagrama de casos de uso - GetReal AI (versão 3, Meta 3)</text>` +
  `<rect x="${sistema.x}" y="${sistema.y}" width="${sistema.w}" height="${sistema.h}" rx="14" fill="${COR.caixa}" stroke="${COR.linha}" stroke-width="1.5"/>` +
  `<text x="${sistema.x + 18}" y="${sistema.y + 30}" font-size="17" font-weight="700" fill="${COR.texto}">GetReal AI</text>`;
for (const [i, id, novo] of assoc) {
  const [x1, y1, x2, y2] = ponto(atores[i], ucs.find(u => u.id === id));
  svg += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${novo ? COR.novoBorda : COR.linha}" stroke-width="1.8"${novo ? ' stroke-dasharray="0"' : ''}/>`;
}
for (const u of ucs) {
  svg += `<ellipse cx="${UCX}" cy="${u.y}" rx="${RX}" ry="${RY}" fill="${u.novo ? COR.novo : COR.uc}" stroke="${u.novo ? COR.novoBorda : COR.ucBorda}" stroke-width="2"/>`;
  const linhas = [u.id].concat(u.nome), y0 = u.y - (linhas.length - 1) * 9;
  linhas.forEach((t, i) => {
    svg += `<text x="${UCX}" y="${y0 + i * 19 + 5}" text-anchor="middle" font-size="${i === 0 ? 13 : 16}" ${i === 0 ? `fill="${COR.sec}" font-weight="700"` : `fill="${COR.texto}"`}>${t}</text>`;
  });
}
atores.forEach(a => { svg += boneco(a); });
svg += `<g font-size="13" fill="${COR.sec}"><rect x="40" y="${H - 44}" width="16" height="12" fill="${COR.novo}" stroke="${COR.novoBorda}"/>` +
  `<text x="64" y="${H - 34}">Novo na Meta 3: UC-004 Gerir conta, Serviço de autenticação e associação Configurar oponente - Serviço LLM (perfil gerado pela IA)</text></g>`;
svg += '</svg>';

fs.writeFileSync(path.join(__dirname, 'DCU.svg'), svg);
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  await p.setContent('<html><body style="margin:0">' + svg + '</body></html>');
  await p.locator('svg').screenshot({ path: path.join(__dirname, 'DCU.png') });
  await b.close();
  console.log('DCU.svg e DCU.png gerados');
})();
