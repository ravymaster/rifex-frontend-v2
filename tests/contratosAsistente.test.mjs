// tests/contratosAsistente.test.mjs
// El asistente público reconoce Contratos Universales: ficha en rifex.services.list con para qué
// sirve, estado real de la compra (cerrada) y enlace a /contratos. Sin Rifas ni pagos en Rifex.
import { test } from 'node:test';
import assert from 'node:assert/strict';

const { listServices } = await import('../src/lib/warp/rifexServices.js');
const { CONTRATOS_COMPRA } = await import('../src/lib/contratosCompra.js');

test('ASISTENTE 1: ficha de Contratos Universales con para qué sirve y enlace a /contratos', () => {
  const s = listServices();
  const c = s.items.find((i) => i.service === 'contracts');
  assert.ok(c, 'existe');
  assert.equal(c.name, 'Contratos Universales');
  assert.match(c.summary, /Mini ERP para WordPress especializado en la gestión integral de negocios de arriendo/);
  assert.match(c.summary, /contratos con folio correlativo/);
  assert.match(c.summary, /Arriendo de vehículos/);
  assert.ok(c.url.endsWith('/contratos'), c.url);
  assert.ok(c.create_url.endsWith('/contratos#descarga'), c.create_url);
  assert.equal(c.requires_mercado_pago, false);
  assert.equal(s.items.filter((i) => /contratos universales/i.test(i.name)).length, 1, 'sin ficha duplicada');
});

test('ASISTENTE 2: el precio dice la verdad sobre la compra (cerrada mientras el servicio no cobre)', () => {
  const c = listServices().items.find((i) => i.service === 'contracts');
  // Precio 2026-12-25 (licencias Warp): US$12,90/año, sin prueba gratis, compra en el panel de WordPress.
  assert.match(c.pricing, /US\$12,90 al año por módulo y sitio/);
  assert.match(c.pricing, /Sin prueba gratis/);
  assert.match(c.pricing, /Ajustes › Licencias Warp; Rifex no cobra/);
  assert.doesNotMatch(c.pricing, /99\.000|30 días|US\$20/);
  void CONTRATOS_COMPRA;
  assert.doesNotMatch(JSON.stringify(c), /\brifas?\b|checkout|paypal\.com/i);
});

test('ASISTENTE 3: ficha «Desarrollo de software a medida» enlaza a la sección de la portada con el WhatsApp', () => {
  const c = listServices().items.find((i) => i.service === 'custom_software');
  assert.equal(c.name, 'Desarrollo de software a medida');
  assert.match(c.summary, /aplicaciones web en JavaScript, sitios y plugins para WordPress e integraciones/);
  assert.ok(c.url.endsWith('/#a-medida'), c.url);
  assert.equal(c.create_url, 'https://wa.me/56961324873?text=Hola%2C%20vi%20en%20Rifex%20que%20desarrollan%20software%20a%20medida.%20Quiero%20conversar%20sobre%20un%20proyecto.');
});
