import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DOWNLOADS, downloadUrl, WARP_RENT_BUCKET, WARP_RENT_PREFIX } from '../src/lib/warpRentDownloads.js';
import { serveDownload } from '../src/lib/warpRentServe.js';

test('WR DL 1: lista fija tema 0.1.16 + core 0.1.47 en el bucket existente, sin cliente de licencias', () => {
  assert.deepEqual(DOWNLOADS.map((d) => d.file), ['warp-rent-theme-0.1.16.zip', 'warp-rent-core-0.1.47.zip']);
  assert.equal(WARP_RENT_BUCKET, 'contratos-plugin');
  assert.equal(WARP_RENT_PREFIX, 'warp-rent/');
  for (const d of DOWNLOADS) assert.match(d.sha256, /^[0-9a-f]{64}$/);
  assert.equal(downloadUrl('a b.zip'), '/api/warp-rent/descarga?f=a%20b.zip');
});

test('WR DL 2: sirve solo archivos de la lista y con SHA-256 correcto', async () => {
  const good = Buffer.from('zip-ok');
  const d = DOWNLOADS[0];
  assert.equal((await serveDownload('../secreto.zip', async () => good)).status, 404);
  assert.equal((await serveDownload(d.file, async () => { throw new Error('x'); })).status, 503);
  const bad = await serveDownload(d.file, async () => good);
  assert.equal(bad.status, 503);
  assert.match(bad.body, /integrity_mismatch/);
  let asked = '';
  await serveDownload(d.file, async (p) => { asked = p; return good; });
  assert.equal(asked, 'warp-rent/' + d.file);
});

test('WR DL 3: firmas iguales a las de SHA256SUMS del Notebook (si la carpeta está disponible)', (t) => {
  let sums;
  try { sums = readFileSync(`${process.env.HOME}/warp-renacar-exchange/WARP_RENT/DEFINITIVOS_PARA_STORAGE/SHA256SUMS.txt`, 'utf8'); } catch { return t.skip('sin carpeta de intercambio'); }
  for (const d of DOWNLOADS) assert.match(sums, new RegExp(`${d.sha256} \\*?${d.file.replace(/\./g, '\\.')}`));
});
