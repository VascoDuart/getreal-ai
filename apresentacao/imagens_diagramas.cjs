// Converte SVG dos diagramas em PNG de alta resolução para os diapositivos (apresentacao/imagens).
// Uso (na raiz do projeto): node apresentacao/imagens_diagramas.cjs
const path = require('path');
const fs = require('fs');
const RAIZ = path.join(__dirname, '..');
const { chromium } = require(path.join(RAIZ, 'testes', 'node_modules', '@playwright', 'test'));
const lista = [['verificacao_mvp/DS-C2.svg', 'DS-C2_alta.png'], ['modelo_dominio/MD-01.svg', 'MD-01_alta.png']];
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  for (const [svg, png] of lista) {
    const ficheiro = path.join(RAIZ, 'docs', svg);
    const txt = fs.readFileSync(ficheiro, 'utf8');
    const m = txt.match(/viewBox="[\d.\-]+ [\d.\-]+ ([\d.]+) ([\d.]+)"/);
    const larg = 2000;
    const alt = Math.round(larg * Number(m[2]) / Number(m[1]));
    const p = await b.newPage({ viewport: { width: larg + 40, height: alt + 40 }, deviceScaleFactor: 2 });
    await p.setContent('<html><body style="margin:0;background:#fff"><img id="d" src="data:image/svg+xml;base64,' + Buffer.from(txt).toString('base64') + '" style="width:' + larg + 'px;height:' + alt + 'px;display:block"></body></html>');
    await p.waitForTimeout(600);
    await p.locator('#d').screenshot({ path: path.join(__dirname, 'imagens', png) });
    console.log(png, larg * 2, alt * 2);
    await p.close();
  }
  await b.close();
})();
