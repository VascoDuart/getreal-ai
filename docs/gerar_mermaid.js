// Gera SVG e PNG de cada diagrama Mermaid de um documento.
// Cada diagrama tem um título "### <ID> - ..." (por exemplo "### MD-01 - ...") seguido de um bloco ```mermaid.
// Uso: node docs/gerar_mermaid.js <documento.md> <pasta de saída>
// O Mermaid carrega da internet; se falhar, aponta a variável MERMAID_JS para uma cópia local de mermaid.min.js.
const fs = require('fs');
const path = require('path');
const { chromium } = require(path.join(__dirname, '../testes/node_modules/@playwright/test'));

const [md, saida] = process.argv.slice(2);
if (!md || !saida) { console.error('Uso: node docs/gerar_mermaid.js <documento.md> <pasta de saída>'); process.exit(1); }
const texto = fs.readFileSync(md, 'utf8');
const re = /### ([A-Z]{2,3}-[\w-]+) - [^\n]*\n[\s\S]*?```mermaid\n([\s\S]*?)```/g;
const diagramas = [];
let m;
while ((m = re.exec(texto))) diagramas.push({ id: m[1], codigo: m[2] });
fs.mkdirSync(saida, { recursive: true });

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1800, height: 1000 }, deviceScaleFactor: 2 });
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8">
    <style>body{margin:0;background:#fff;font-family:Calibri,Arial,sans-serif} #d{display:inline-block;padding:16px}</style>
    </head><body><div id="d"></div></body></html>`);
  const local = process.env.MERMAID_JS;
  if (local && fs.existsSync(local)) await page.addScriptTag({ path: local });
  else await page.addScriptTag({ url: 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js' });
  await page.waitForFunction(() => window.mermaid);
  await page.evaluate(() => mermaid.initialize({
    startOnLoad: false, theme: 'base',
    themeVariables: {
      fontFamily: 'Calibri, Arial, sans-serif', fontSize: '15px',
      primaryColor: '#E8F6F5', primaryBorderColor: '#1F8F85', primaryTextColor: '#0E1116',
      lineColor: '#263142', secondaryColor: '#FFF8EC', tertiaryColor: '#F4F6F9',
      actorBkg: '#E8F6F5', actorBorder: '#1F8F85', actorTextColor: '#0E1116',
      signalColor: '#263142', signalTextColor: '#0E1116', labelBoxBkgColor: '#FFF4E8',
      labelBoxBorderColor: '#F2A65A', labelTextColor: '#0E1116', loopTextColor: '#0E1116',
      noteBkgColor: '#FFF8EC', noteBorderColor: '#F2A65A', noteTextColor: '#0E1116',
      sequenceNumberColor: '#FFFFFF'
    },
    sequence: { mirrorActors: true, messageMargin: 32, showSequenceNumbers: true },
    class: { hideEmptyMembersBox: true }
  }));
  for (const d of diagramas) {
    await page.evaluate(async ({ id, codigo }) => {
      const { svg } = await mermaid.render('g' + id.replace(/\W/g, ''), codigo);
      document.getElementById('d').innerHTML = svg;
    }, d);
    const svg = await page.evaluate(() => document.querySelector('#d svg').outerHTML);
    fs.writeFileSync(path.join(saida, d.id + '.svg'), svg);
    await page.locator('#d').screenshot({ path: path.join(saida, d.id + '.png') });
    console.log('gerado', d.id);
  }
  await browser.close();
  console.log(diagramas.length + ' diagramas em ' + saida);
})();
