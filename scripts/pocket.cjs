const fs = require('node:fs');
const read = file => fs.readFileSync(file, 'utf8');
const data = (file, type) => 'data:image/' + type + ';base64,' + fs.readFileSync(file).toString('base64');
const html = read('index.html')
  .replace(/<link rel="manifest"[^>]+>\s*<link\s+rel="apple-touch-icon"[^>]+>/, '')
  .replaceAll('logo.svg', data('logo.svg','svg+xml'))
  .replace('<link rel="stylesheet" href="ui.css" />', () =>
    '<style>' + read('ui.css').replace('url(gece.jpg)', 'url(' + data('gece.jpg','jpeg') + ')') + '</style>')
  .replace('<script src="app.js"></script>', () => '<script>' + read('app.js') + '</script>');
if (/<(?:script|img|link)\b[^>]*(?:src|href)="(?!data:)/i.test(html.split('<script>')[0])) throw Error('Harici dosya kaldı');
fs.writeFileSync('build/Salon-Cep.html',html);
