// Gera os diagramas de sequência (SVG e PNG) a partir dos blocos Mermaid de docs/06_diagramas_sequencia.md.
// Uso: node docs/diagramas_sequencia/gerar_diagramas.js   (precisa de internet para carregar o Mermaid)
const fs = require('fs');
const path = require('path');
const { chromium } = require(path.join(__dirname, '../../testes/node_modules/@playwright/test'));

const MD = path.join(__dirname, '../06_diagramas_sequencia.md');
const texto = fs.readFileSync(MD, 'utf8');
// cada diagrama: título "### <ID> - ..." seguido de um bloco ```mermaid
const re = /### ((?:DSS|DS)-[\w-]+) - [^\n]*\n[\s\S]*?```mermaid\n([\s\S]*?)```/g;
const diagramas = [];
let m;
while ((m = re.exec(texto))) diagramas.push({ id: m[1], codigo: m[2] });

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 2 });
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8">
    <style>body{margin:0;background:#fff;font-family:Calibri,Arial,sans-serif} #d{display:inline-block;padding:16px}</style>
    </head><body><div id="d"></div></body></html>`);
  // Mermaid: ficheiro local (variável MERMAID_JS) ou, se não existir, a CDN
  const local = process.env.MERMAID_JS;
  if (local && fs.existsSync(local)) await page.addScriptTag({ path: local });
  else await page.addScriptTag({ url: 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js' });
  await page.waitForFunction(() => window.mermaid);
  await page.evaluate(() => mermaid.initialize({
    startOnLoad: false, theme: 'base',
    themeVariables: {
      fontFamily: 'Calibri, Arial, sans-serif', fontSize: '15px',
      primaryColor: '#E8F6F5', primaryBorderColor: '#2EC4B6', primaryTextColor: '#0E1116',
      actorBkg: '#E8F6F5', actorBorder: '#1F8F85', actorTextColor: '#0E1116',
      signalColor: '#263142', signalTextColor: '#0E1116', labelBoxBkgColor: '#FFF4E8',
      labelBoxBorderColor: '#F2A65A', labelTextColor: '#0E1116', loopTextColor: '#0E1116',
      noteBkgColor: '#FFF8EC', noteBorderColor: '#F2A65A', noteTextColor: '#0E1116',
      activationBkgColor: '#E8F6F5', sequenceNumberColor: '#FFFFFF'
    },
    sequence: { mirrorActors: true, messageMargin: 32, boxMargin: 8, noteMargin: 10, wrap: false, showSequenceNumbers: true }
  }));
  for (const d of diagramas) {
    const svg = await page.evaluate(async ({ id, codigo }) => {
      const { svg } = await mermaid.render('g' + id.replace(/\W/g, ''), codigo);
      document.getElementById('d').innerHTML = svg;
      return svg;
    }, d);
    fs.writeFileSync(path.join(__dirname, d.id + '.svg'), svg);
    await page.locator('#d').screenshot({ path: path.join(__dirname, d.id + '.png') });
    console.log('gerado', d.id);
  }
  await browser.close();
  console.log(diagramas.length + ' diagramas');
})();
