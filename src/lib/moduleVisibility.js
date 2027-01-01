// src/lib/moduleVisibility.js
// INTERRUPTOR CENTRAL DE MÓDULOS ANTERIORES (2026-12-27, pedido de Doris).
//
// Rifex se centra en temas, plugins, integraciones y asistentes de IA. Los
// módulos alojados en rifex.pro (Rifas, Campañas, Eventos, Inscripciones y
// Medidor QR) se OCULTAN de la oferta pública: menú, pie, portada, sitemap,
// /planes, catálogo del asistente y sus landings. El código NO se borra:
//
// - Las páginas públicas de cada rifa, evento, colecta, inscripción y
//   medidor (enlaces que los clientes ya compartieron), sus paneles, sus
//   APIs, los correos transaccionales y las conexiones de pago (Mercado Pago,
//   billing) siguen funcionando igual.
// - Las landings ocultas muestran un aviso (src/middleware.js →
//   /modulo-retirado), nunca un 500.
//
// Cómo volver atrás (sin tocar código): definir en Vercel la variable de
// build NEXT_PUBLIC_RIFEX_VISIBLE_MODULES y redesplegar.
//   (sin definir o vacía) → los cinco módulos ocultos (estado nuevo)
//   all                   → todo como antes
//   eventos,campanas      → solo esos visibles (claves de LEGACY_MODULES)
// Es NEXT_PUBLIC porque el menú (Layout) también lo lee en el navegador; se
// fija en el build. Sin imports: lo usan el middleware (edge), páginas,
// librerías del asistente y node:test.

export const LEGACY_MODULES = Object.freeze({
  rifas: Object.freeze({ label: 'Rifas', landings: ['/soluciones/rifas'], panel: '/panel', create: '/crear-rifa' }),
  campanas: Object.freeze({ label: 'Campañas', landings: ['/campanas'], panel: '/crear-colecta', create: '/crear-colecta' }),
  eventos: Object.freeze({ label: 'Eventos', landings: ['/eventos', '/soluciones/eventos'], panel: '/panel/eventos', create: '/crear-evento' }),
  inscripciones: Object.freeze({ label: 'Inscripciones', landings: ['/inscripciones'], panel: '/panel/inscripciones', create: '/crear-inscripcion' }),
  'medidor-qr': Object.freeze({ label: 'Medidor QR', landings: ['/medidor-qr'], panel: '/panel/medidor-qr', create: '/crear-medidor-qr' }),
});

export const LEGACY_MODULE_KEYS = Object.freeze(Object.keys(LEGACY_MODULES));

// Pura: recibe el valor crudo de la variable y devuelve el conjunto visible.
export function parseVisibleModules(raw) {
  const value = String(raw ?? '').trim().toLowerCase();
  if (!value) return new Set();
  if (value === 'all' || value === 'todos') return new Set(LEGACY_MODULE_KEYS);
  return new Set(
    value.split(',').map((s) => s.trim()).filter((k) => LEGACY_MODULE_KEYS.includes(k)),
  );
}

// Referencia literal para que Next la incruste en el build (cliente y edge).
function rawEnv() {
  try {
    return process.env.NEXT_PUBLIC_RIFEX_VISIBLE_MODULES;
  } catch {
    return undefined;
  }
}

export function visibleModules(raw = rawEnv()) {
  return parseVisibleModules(raw);
}

// Un ítem sin módulo (productos nuevos) siempre es visible.
export function isModuleVisible(key, raw = rawEnv()) {
  if (!key) return true;
  if (!LEGACY_MODULE_KEYS.includes(key)) return true;
  return parseVisibleModules(raw).has(key);
}

export function anyLegacyVisible(raw = rawEnv()) {
  return parseVisibleModules(raw).size > 0;
}

// Ruta de landing → clave del módulo (solo coincidencia exacta: /eventos/[id]
// y demás páginas de cada ítem NO se ocultan).
export function landingModule(pathname) {
  const p = String(pathname || '').replace(/\/+$/, '') || '/';
  for (const key of LEGACY_MODULE_KEYS) {
    if (LEGACY_MODULES[key].landings.includes(p)) return key;
  }
  return null;
}

// Destino por defecto tras iniciar sesión o registrarse: el panel de cliente nuevo (/mi-cuenta)
// cuando los módulos antiguos están ocultos; /panel (el de siempre) si alguno está visible.
// Un ?next= explícito siempre manda: los enlaces a paneles antiguos siguen funcionando.
export function defaultAccountPath(raw = rawEnv()) {
  return anyLegacyVisible(raw) ? '/panel' : '/mi-cuenta';
}
