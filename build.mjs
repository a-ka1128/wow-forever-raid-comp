// index.html(Artifact용 원본 조각)을 GitHub Pages용 완성 문서 docs/index.html로 만든다.
// 사용: node build.mjs
//  - docs/roster.json 이 있으면 그 편성을 페이지 안 기본값(rc-data)으로 넣는다 (roster.json을 못 읽을 때 대비).
//  - docs/roster.json 이 없으면 index.html 안의 편성으로 roster.json을 만든다.
import fs from 'node:fs';

const src = fs.readFileSync('index.html', 'utf8');
const js = src.match(/<script id="rc-app">([\s\S]*?)<\/script>/)[1];
const reset = new Function(js.slice(js.indexOf('var SKEL_RESET'), js.indexOf('var SKEL_OPEN')) + '; return SKEL_RESET;')();

const dataRe = /(<script type="application\/json" id="rc-data">)([\s\S]*?)(<\/script>)/;
fs.mkdirSync('docs', { recursive: true });
let roster;
if (fs.existsSync('docs/roster.json')) {
  roster = JSON.parse(fs.readFileSync('docs/roster.json', 'utf8'));
} else {
  roster = JSON.parse(src.match(dataRe)[2]);
  fs.writeFileSync('docs/roster.json', JSON.stringify(roster, null, 2) + '\n');
}
const body = src.replace(dataRe, (m, a, b, c) => a + JSON.stringify(roster).replace(/</g, '\\u003c') + c);

const split = body.indexOf('<style id="rc-style">');
const head = body.slice(0, split).replace(/<meta name="claude:viewport-fit-sides"[^>]*>\n?/, '');
const rest = body.slice(split);

const out = '<!doctype html>\n<html lang="ko">\n<head>\n<meta charset="utf-8">\n' +
  '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n' +
  '<style>' + reset + '</style>\n' + head + '</head>\n<body>\n' + rest + '</body>\n</html>\n';
fs.writeFileSync('docs/index.html', out);
fs.writeFileSync('docs/.nojekyll', '');
console.log('docs/index.html', out.length, 'bytes; roster updatedAt', roster.updatedAt);
