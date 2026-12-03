// Gera o PDF do relatório final a partir do HTML, com o Google Chrome instalado.
// Uso: node relatorio/gerar_pdf_final.js   (a partir da raiz do projeto; precisa de testes/node_modules,
// ou de PLAYWRIGHT_DIR com uma pasta onde esteja instalado o playwright-core)
const path = require('path');
function carregarPlaywright() {
  try { return require(path.join(__dirname, '..', 'testes', 'node_modules', '@playwright', 'test')); }
  catch (e) {
    if (!process.env.PLAYWRIGHT_DIR) throw e;
    return require(path.join(process.env.PLAYWRIGHT_DIR, 'node_modules', 'playwright-core'));
  }
}
const { chromium } = carregarPlaywright();

(async () => {
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();
  await page.goto('file:///' + path.join(__dirname, 'relatorio_final.html').replace(/\\/g, '/'));
  await page.waitForLoadState('networkidle');
  const rodape = '<div style="width:100%;font-family:Calibri,Carlito,sans-serif;font-size:7.5pt;color:#555;padding:0 20mm;display:flex;justify-content:space-between">' +
    '<span>GetReal AI · Relatório Final</span><span class="pageNumber"></span></div>';
  await page.pdf({
    path: path.join(__dirname, 'GetReal_AI_Relatorio_Final.pdf'),
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: rodape,
    margin: { top: '24mm', bottom: '22mm', left: '20mm', right: '20mm' }
  });
  await browser.close();
  console.log('PDF gerado: relatorio/GetReal_AI_Relatorio_Final.pdf');
})();
