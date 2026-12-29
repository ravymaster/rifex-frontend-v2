// Interruptor central de la venta de Arriendo de maquinaria (Contratos 0.9.2, 2026-12-29).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { contratosModulosTexto, MAQUINARIA_A_LA_VENTA_POR_OMISION } from '../src/lib/contratosModulos.js';

test('MODULOS 1: con Maquinaria a la venta, los textos nombran los dos módulos', () => {
  const t = contratosModulosTexto(true);
  assert.equal(t.nombres, 'Arriendo de vehículos y Arriendo de maquinaria');
  assert.equal(t.chip, 'Vehículos · Maquinaria');
  assert.match(t.maquinariaEstado, /^Disponible\./);
  assert.match(t.ventaFrase, /cada uno con su propia licencia\./);
});

test('MODULOS 2: sin Maquinaria a la venta (PROD antes de la confirmación de Notebook), nada la ofrece como comprable', () => {
  const t = contratosModulosTexto(false);
  assert.equal(t.nombres, 'Arriendo de vehículos');
  assert.equal(t.chip, 'Vehículos');
  assert.match(t.maquinariaEstado, /^Próximamente/);
  for (const v of Object.values(t)) if (typeof v === 'string') assert.doesNotMatch(v, /maquinaria.{0,10}(ya se vende|a la venta)/i);
  assert.doesNotMatch(t.ventaFrase, /y Arriendo de maquinaria/);
});

test('MODULOS 3: el valor por omisión de la rama y la variable de entorno', () => {
  const src = fs.readFileSync(new URL('../src/lib/contratosModulos.js', import.meta.url), 'utf8');
  assert.match(src, /NEXT_PUBLIC_CONTRATOS_MAQUINARIA_VENTA/);
  assert.equal(typeof MAQUINARIA_A_LA_VENTA_POR_OMISION, 'boolean');
});
