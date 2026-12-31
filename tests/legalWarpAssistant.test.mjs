// 2026-12-30: textos legales de Warp Assistant (orden de Rodrigo). Fija lo que deben decir y lo que NO pueden afirmar.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const body = (f) => readFileSync(new URL(`../src/pages/${f}.js`, import.meta.url), 'utf8')
  .split('\n').filter((l) => !l.trim().startsWith('//')).join('\n');
const T = body('terminos');
const P = body('privacidad');
const R = body('reembolsos');

test('LEGAL IA 1: términos nombran Warp Assistant, OpenAI, consentimiento y limitaciones de la IA', () => {
  assert.match(T, /id="asistente"/);
  assert.match(T, /Warp Assistant/);
  assert.match(T, /OpenAI/);
  assert.match(T, /Conectar con Warp/);
  assert.match(T, /pueden ser incompletas, desactualizadas o incorrectas/);
  assert.match(T, /No constituyen asesoría/);
  assert.match(T, /id="consumidores"/);
  assert.match(T, /Ley N° 19\.496/);
});

test('LEGAL IA 2: saldo sin vencimiento y recargas por PayPal desde el plugin (no «desde la cuenta de Rifex»)', () => {
  assert.match(T, /id="ia"/);
  assert.match(T, /no tiene fecha de vencimiento/);
  assert.match(T, /pestaña «Saldo» del plugin Warp Assistant mediante PayPal/);
  assert.match(T, /US\$5 a US\$500/);
  assert.match(T, /topes de consumo diario y mensual/);
  assert.doesNotMatch(T, /se recarga desde la cuenta de Rifex/);
  assert.match(R, /no tiene fecha de vencimiento/);
  assert.match(R, /Ley N° 19\.496/);
});

test('LEGAL IA 3: privacidad separa información pública del consultor privado y no dice que solo viajan mensajes', () => {
  assert.match(P, /id="asistente-ia"/);
  assert.match(P, /Asistente público: información pública/);
  assert.match(P, /Consultor privado: información empresarial autorizada/);
  assert.match(P, /nombre del cliente, ciudad, total, medio de pago/);
  assert.doesNotMatch(P, /solo (se )?(envía|transmite|transmiten)n? (el|los) mensajes?/i);
  assert.match(P, /OpenAI/);
  assert.match(P, /Railway/);
  assert.match(P, /su dirección IP, para limitar los intentos fallidos/);
  assert.match(P, /fuera de Chile/);
});

test('LEGAL IA 4: no se afirma que Railway u OpenAI borren conversaciones o registros', () => {
  assert.match(P, /Rifex no puede garantizar que esos registros se eliminen/);
  for (const src of [T, P, R]) {
    assert.doesNotMatch(src, /(OpenAI|Railway)[^.]{0,80}(elimina|borra|no guarda|no conserva)/);
  }
});
