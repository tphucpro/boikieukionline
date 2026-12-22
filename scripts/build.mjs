// Đóng gói thành một tệp dist/index.html duy nhất (mở trực tiếp bằng trình duyệt được).
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dirs = [path.join(root, 'node_modules')];
try { dirs.push(execSync('npm root -g').toString().trim()); } catch {}
dirs.push(...(process.env.NODE_PATH ?? '').split(path.delimiter).filter(Boolean));
const resolveDir = (name) => {
  const d = dirs.find((x) => fs.existsSync(path.join(x, name)));
  if (!d) throw new Error(`Thiếu gói "${name}". Hãy chạy: npm install`);
  return d;
};
const require = createRequire(import.meta.url);
const esbuild = require(path.join(resolveDir('esbuild'), 'esbuild'));

const js = await esbuild.build({
  entryPoints: [path.join(root, 'src/main.tsx')], bundle: true, minify: true, write: false, format: 'iife', charset: 'utf8',
  jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"' }, nodePaths: [resolveDir('react'), resolveDir('react-dom')], logLevel: 'warning',
});

// Tailwind 4: gom tên lớp trong mã nguồn rồi biên dịch.
const twRoot = path.join(resolveDir('tailwindcss'), 'tailwindcss');
const tw = require(path.join(twRoot, 'dist/lib.js'));
const files = fs.readdirSync(path.join(root, 'src'), { recursive: true }).filter((f) => f.endsWith('.tsx'));
const candidates = new Set();
for (const f of files) for (const t of fs.readFileSync(path.join(root, 'src', f), 'utf8').split(/[\s"'`{}<>=]+/)) if (t) candidates.add(t);
const compiler = await tw.compile(fs.readFileSync(path.join(root, 'src/styles/app.css'), 'utf8'), {
  base: root,
  loadStylesheet: async () => ({ base: twRoot, path: path.join(twRoot, 'index.css'), content: fs.readFileSync(path.join(twRoot, 'index.css'), 'utf8') }),
});
const css = compiler.build([...candidates]);

const script = js.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const html = `<!DOCTYPE html>
<html lang="vi"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Kiều Ký</title>
<meta name="description" content="Gieo quẻ và chiêm nghiệm Truyện Kiều"><style>${css}</style></head>
<body><div id="root"><p style="text-align:center;padding:3rem">Đang tải Kiều Ký…</p></div><noscript>Kiều Ký cần JavaScript để chạy.</noscript>
<script>${script}</script></body></html>`;
fs.mkdirSync(path.join(root, 'dist'), { recursive: true });
fs.writeFileSync(path.join(root, 'dist/index.html'), html);
console.log(`Đã build dist/index.html (${(html.length / 1024).toFixed(0)} KB)`);
