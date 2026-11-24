// Gera o PDF do relatório da Meta 2 a partir do HTML, com o Google Chrome instalado.
// Uso: node relatorio/gerar_pdf.js   (a partir da raiz do projeto; precisa de testes/node_modules)
const path = require('path');
const { chromium } = require(path.join(__dirname, '..', 'testes', 'node_modules', '@playwright', 'test'));

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();
  await page.goto('file:///' + path.join(__dirname, 'relatorio_meta2.html').replace(/\\/g, '/'));
  await page.waitForLoadState('networkidle');
  const rodape = '<div style="width:100%;font-family:Calibri,Carlito,sans-serif;font-size:7.5pt;color:#555;padding:0 20mm;display:flex;justify-content:space-between">' +
    '<span>GetReal AI · Relatório Meta 2</span><span class="pageNumber"></span></div>';
  await page.pdf({
    path: path.join(__dirname, 'GetReal_AI_Relatorio_Meta2.pdf'),
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: rodape,
    margin: { top: '24mm', bottom: '22mm', left: '20mm', right: '20mm' }
  });
  await browser.close();
  console.log('PDF gerado: relatorio/GetReal_AI_Relatorio_Meta2.pdf');
})();
