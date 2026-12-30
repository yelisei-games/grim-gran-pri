// Перевіряє, що гра ціла і в її скриптах немає синтаксичних помилок.
// Запуск: node scripts/check.mjs
import fs from 'node:fs';
import vm from 'node:vm';

const file = new URL('../public/index.html', import.meta.url);
const html = fs.readFileSync(file, 'utf8');
const errors = [];

if (!/^<!doctype html>/i.test(html)) errors.push('немає <!doctype html> на початку');
if (!html.trimEnd().endsWith('</html>')) errors.push('файл обірваний: немає </html> у кінці');

let count = 0;
for (const m of html.matchAll(/<script(\s[^>]*)?>([\s\S]*?)<\/script>/g)) {
  if (/\ssrc=/.test(m[1] || '')) continue;
  count++;
  const line = html.slice(0, m.index).split('\n').length;
  try {
    new vm.Script(m[2], { filename: 'index.html', lineOffset: line - 1 });
  } catch (e) {
    errors.push(`скрипт №${count}: ${e.message}\n${String(e.stack).split('\n')[0]}`);
  }
}
for (const name of fs.readdirSync(new URL('../public/', import.meta.url)).filter(n => n.endsWith('.js'))) {
  count++;
  try {
    new vm.Script(fs.readFileSync(new URL('../public/' + name, import.meta.url), 'utf8'), { filename: name });
  } catch (e) {
    errors.push(`${name}: ${e.message}`);
  }
}
if (!count) errors.push('не знайдено жодного скрипта гри');

if (errors.length) {
  console.error('ПОМИЛКА:\n- ' + errors.join('\n- '));
  process.exit(1);
}
console.log(`Гаразд: перевірено скриптів: ${count}`);
