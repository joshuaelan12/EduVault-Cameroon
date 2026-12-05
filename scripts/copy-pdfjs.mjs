// Copies the pdf.js viewer library into public/pdfjs so the browser can load it as-is.
// The legacy build is used because it also works on older Android phones.
import { copyFileSync, mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const dir = path.join(path.dirname(require.resolve('pdfjs-dist/package.json')), 'legacy', 'build');
const out = path.join(process.cwd(), 'public', 'pdfjs');
mkdirSync(out, { recursive: true });
for (const file of ['pdf.min.mjs', 'pdf.worker.min.mjs']) copyFileSync(path.join(dir, file), path.join(out, file));
console.log('pdf.js copied to public/pdfjs');
