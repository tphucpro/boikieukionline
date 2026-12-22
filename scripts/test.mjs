// Chạy bộ test bằng node:test (không cần cài Vitest).
import { createRequire } from 'node:module';
import { execSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const dirs = [path.join(root, 'node_modules'), ...(process.env.NODE_PATH ?? '').split(path.delimiter).filter(Boolean)];
try { dirs.push(execSync('npm root -g').toString().trim()); } catch {}
const dir = dirs.find((d) => fs.existsSync(path.join(d, 'esbuild')));
if (!dir) throw new Error('Thiếu esbuild. Hãy chạy: npm install');
const require = createRequire(import.meta.url);
const esbuild = require(path.join(dir, 'esbuild'));
const out = path.join(root, '.test-build');
fs.rmSync(out, { recursive: true, force: true });
const entries = fs.readdirSync(path.join(root, 'src/tests')).filter((f) => f.endsWith('.test.ts'));
await esbuild.build({
  entryPoints: entries.map((f) => path.join(root, 'src/tests', f)), bundle: true, platform: 'node', format: 'esm', outdir: out, outExtension: { '.js': '.mjs' },
  alias: { vitest: path.join(root, 'scripts/shim/vitest.mjs') }, nodePaths: dirs.filter((d) => fs.existsSync(path.join(d, 'react'))), jsx: 'automatic', logLevel: 'warning',
});
const r = spawnSync(process.execPath, ['--test', ...fs.readdirSync(out).map((f) => path.join(out, f))], { stdio: 'inherit' });
fs.rmSync(out, { recursive: true, force: true });
process.exit(r.status ?? 1);
