// src/lib/warp/pageContexts.js
// Contexto de página para el asistente (Assistant 0.7.5, Warp Nivel 1).
//
// Tabla fija y cerrada: plantilla de ruta de Next.js → pageContext. La clave
// es `router.pathname` (la plantilla, p. ej. "/eventos/[id]"), nunca la URL
// real: no se leen slugs, query, hash, DOM, formularios, cookies ni sesión.
// Una ruta que no está en la tabla no envía contexto.
//
// El contexto solo orienta («Ya estoy aquí, ¿qué hago?»): no da permisos, no
// habilita capacidades ni prueba ningún rol. Cada combinación debe estar
// declarada también en `allowedPageContexts` de la configuración privada de
// Warp (ver PAGE_CONTEXT_ALLOWLIST).
//
// Sin contexto, a propósito:
//   - checkout, órdenes y resultados de pago: pagos;
//   - scanner de eventos e inscripciones: operación de acceso;
//   - /admin y /panel/admin/*: administración (el asistente público no
//     entrega datos administrativos);
//   - Rifas: excluidas del asistente;
//   - detalles de pago, callbacks y credenciales;
//   - detalles del panel con id de una iniciativa, perfiles de otras
//     personas, enlaces con token y páginas de respuesta de Medidor QR:
//     podrían sugerir datos privados o de terceros;
//   - recuperación de contraseña y callbacks técnicos.

const ctx = (pageId, module, area, guidance) => Object.freeze({ pageId, module, area, guidance });

// RIFEX 2027 (2026-12-28): se retiraron los 14 contextos de Eventos, Campañas,
// Inscripciones y Medidor QR (también quitados del motor por Notebook) y los de
// Perfil, Difusión y Bancos & Pagos (esas rutas redirigen a /mi-cuenta o son
// paneles de herramientas anteriores). /mi-cuenta reutiliza la combinación ya
// autorizada `account-panel`. Los contextos nuevos de documentación y Warp Rent
// se agregan solo cuando Notebook los declare en `allowedPageContexts`.
export const PAGE_CONTEXTS = Object.freeze({
  '/': ctx('home', 'home', 'public', 'browse'),
  '/contacto': ctx('support-contact', 'support', 'public', 'get-help'),
  '/login': ctx('account-login', 'account', 'public', 'sign-in'),
  '/register': ctx('account-register', 'account', 'public', 'sign-up'),
  // Inicio de la cuenta (secciones generales; nunca su contenido).
  '/mi-cuenta': ctx('account-panel', 'account', 'account', 'account-orientation'),
});

// Rutas visuales evaluadas y dejadas sin contexto, con su motivo (documentación
// y pruebas; no se envía nada para ellas).
export const EXCLUDED_PAGE_CONTEXT_ROUTES = Object.freeze({
  '/checkout': 'payments',
  '/eventos/orden/[token]': 'payments',
  '/eventos/pago/exito': 'payments',
  '/eventos/pago/pendiente': 'payments',
  '/eventos/pago/error': 'payments',
  '/panel/eventos/[id]/scanner': 'operations',
  '/panel/inscripciones/[id]/scanner': 'operations',
  '/admin': 'administration',
  '/admin/cumplimiento': 'administration',
  '/admin/cumplimiento/[id]': 'administration',
  '/panel/admin/trust': 'administration',
  '/panel/admin/trust/[userId]': 'administration',
  '/panel': 'raffles',
  '/rifas': 'raffles',
  '/rifas/[id]': 'raffles',
  '/rifas/[id]/checkout': 'raffles',
  '/rifas/crear': 'raffles',
  '/crear-rifa': 'raffles',
  '/soluciones/rifas': 'raffles',
  '/terminos-rifas': 'raffles',
  '/c/[token]': 'raffles',
  '/chat/[raffleId]': 'raffles',
  '/panel/eventos/[id]': 'private-data',
  '/panel/inscripciones/[id]': 'private-data',
  '/panel/medidor-qr/[id]': 'private-data',
  '/panel/cumplimiento': 'private-data',
  '/panel/cumplimiento/[id]': 'private-data',
  '/perfil/[id]': 'private-data',
  '/i/[token]': 'private-data',
  '/t/[token]': 'private-data',
  '/cumplimiento/caso/[token]': 'private-data',
  '/m/[slug]': 'third-party-respondent',
  '/reset-password': 'account-recovery',
  '/auth/callback': 'technical',
  '/piloto-warp': 'technical',
  // Módulos retirados (2026-12-28): sin contexto; sus paneles quedan solo para quien tiene datos.
  '/eventos': 'retired-module',
  '/eventos/[id]': 'retired-module',
  '/crear-evento': 'retired-module',
  '/campanas': 'retired-module',
  '/colectas/[id]': 'retired-module',
  '/crear-colecta': 'retired-module',
  '/inscripciones': 'retired-module',
  '/inscripcion/[id]': 'retired-module',
  '/crear-inscripcion': 'retired-module',
  '/medidor-qr': 'retired-module',
  '/crear-medidor-qr': 'retired-module',
  '/mis-iniciativas': 'retired-module',
  '/perfil': 'retired-module',
  '/panel/eventos': 'retired-module',
  '/panel/inscripciones': 'retired-module',
  '/panel/medidor-qr': 'retired-module',
  '/difusion': 'retired-module',
  '/panel/bancos': 'retired-module',
});

export function pageContextFor(pathname) {
  const key = typeof pathname === 'string' ? pathname : '';
  return Object.prototype.hasOwnProperty.call(PAGE_CONTEXTS, key) ? PAGE_CONTEXTS[key] : null;
}

// Lista exacta para `allowedPageContexts` en la configuración privada de Warp.
export const PAGE_CONTEXT_ALLOWLIST = Object.freeze(Object.values(PAGE_CONTEXTS).map((c) => ({ ...c })));
