// Run after fetching the public Pages branch. Keep its copy in an inert template
// so the visual portfolio can load from a pinned CDN URL without cross-site fetches.
const fs = require('node:fs');
const {execFileSync} = require('node:child_process');
const path = require('node:path');
const root = path.resolve(__dirname, '../../..');
const ref = process.argv[2] || 'origin/main';
const git = (...args) => execFileSync('git', args, {cwd:root, encoding:'utf8'}).replace(/\r\n/g,'\n');
const commit = git('rev-parse','--verify',ref+'^{commit}').trim();
const html = git('show',commit+':index.html');
const body = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1];
if (!body || /<(script|template)\b/i.test(body)) throw Error('Inspect the published markup before importing');
const source = body.replace(/<!--[\s\S]*?-->/g,'')
  .replace(/(\s(?:src|poster|href|data-shot)=")(?!(?:[a-z]+:|[\/#]))/gi,'$1../../')
  .split('\n').map(line=>line.trimEnd()).filter(Boolean).join('\n');
for (const target of ['lab/home/index.html', 'lab/preview/index.html']) {
  const file = path.join(root, target);
  const page = fs.readFileSync(file,'utf8').replace(/\r\n/g,'\n')
    .replace(/<template id="published"[^>]*>[\s\S]*?<\/template>\n?/,'');
  if(!page.includes('</body>'))throw Error('Cannot find the portfolio body');
  const template = '<template id="published" data-source="'+commit+'">\n'+source+'\n</template>\n';
  fs.writeFileSync(file,page.replace('</body>',()=>template+'</body>'));
}
console.log('Copied published home from',commit);
