// src/lib/warp/rifexConnector.js
// Connector de Warp AI para Rifex (V1, solo lectura), sobre el SDK
// certificado `@warp-ai/connector` 0.4.0 — el mismo patrón ya validado en
// Renacar: Discovery en GET /api/v1/discovery y cada capacidad en
// GET /api/warp/capabilities/:id, con argumentos en la query string.
//
//   - Todas las capacidades son de lectura, `authentication: "public"` y
//     `risk: "low"`; el SDK rechaza al registrar cualquier definición con
//     forma de escritura.
//   - Los handlers solo llaman a fuentes estáticas de Rifex
//     (rifexServices.js, rifexSupport.js y rifexHelp.js): Warp nunca toca la
//     base, nunca recibe secretos y nunca ve ids internos.
//   - Esquemas cerrados (`additionalProperties: false`). Los campos sin valor
//     se omiten de la respuesta (el SDK no admite tipos anulables).
//   - `rifex.support.read` entrega solo datos fijos de /contacto (fuente
//     estática rifexSupport.js), sin consultar la base.
//   - `rifex.help.read` guía el menú interno por tema cerrado (fuente
//     estática rifexHelp.js): nunca lee la sesión ni datos de la persona.
//   - Rifas, Eventos, Campañas, Inscripciones, Medidor QR, pagos, checkout,
//     panel y administración quedan fuera (módulos retirados en Rifex 2027).
//   - Autenticación servidor a servidor: mejora futura coordinada entre Warp
//     AI Engine y el SDK; en V1 las capacidades son públicas, como Renacar.
import { createConnector } from '@warp-ai/connector';
import { listServices } from './rifexServices.js';
import { readSupport } from './rifexSupport.js';
import { readHelp, HELP_TOPICS } from './rifexHelp.js';
// Warp Discovery (solo `serve`: sin crawler ni red). El mapa aprobado vive
// fuera de public/ y se copia tal cual desde la entrega del Notebook (no se
// edita a mano: la validación al arrancar rechaza cualquier entrada no
// publicada, administrativa o con citas alteradas).
import { registerSiteDiscoveryCapabilities, SITE_CAPABILITY_IDS } from '@warp-ai/discovery/serve';
import approvedSiteMap from './site-map.json' with { type: 'json' };

export const RIFEX_PLATFORM = Object.freeze({ id: 'rifex', name: 'Rifex', version: '1.0', locale: 'es-CL' });
export const CONNECTOR_INFO = Object.freeze({ id: '@warp-ai/connector', version: '0.4.0' });
// RIFEX 2027 (2026-12-28): se retiraron las 6 capacidades de Eventos, Campañas e
// Inscripciones (también quitadas del motor por Notebook). Quedan 3 de Rifex + 2 de Discovery.
export const CAPABILITY_IDS = Object.freeze([
  'rifex.services.list',
  'rifex.support.read',
  'rifex.help.read',
]);

// Quita claves nulas o indefinidas de los objetos (recursivo); los arreglos
// conservan sus elementos.
// Capacidades genéricas de Warp Discovery, registradas después de las 3 de
// Rifex sin modificarlas. Origen fijo del mapa (DEV), nunca el Host de la
// petición.
export const SITE_DISCOVERY_IDS = Object.freeze([SITE_CAPABILITY_IDS.NAVIGATION, SITE_CAPABILITY_IDS.CONTENT]);
export const SITE_MAP_ORIGIN = 'https://rifex-frontend-main.vercel.app';

export function compact(value) {
  if (Array.isArray(value)) return value.map(compact);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (v === null || v === undefined) continue;
      out[k] = compact(v);
    }
    return out;
  }
  return value;
}

const str = (extra = {}) => ({ type: 'string', ...extra });
const bool = (extra = {}) => ({ type: 'boolean', ...extra });
const obj = (properties, required = []) => ({ type: 'object', properties, required, additionalProperties: false });
const arr = (items, extra = {}) => ({ type: 'array', items, ...extra });

const urlField = str({ title: 'Enlace', description: 'Página pública en Rifex.', 'x-presentation': 'detail' });

const serviceItem = obj(
  {
    service: str({ enum: ['warp_rent', 'warp_conversational', 'wordpress_assistant', 'contracts', 'custom_software', 'hosting', 'integrations'], 'x-presentation': 'hidden' }),
    name: str({ 'x-presentation': 'title' }),
    aliases: arr(str(), { title: 'También conocido como' }),
    summary: str({ 'x-presentation': 'detail' }),
    when_to_use: str({ title: 'Cuándo usarlo' }),
    pricing: str({ title: 'Costo' }),
    requires_mercado_pago: bool({ title: 'Requiere Mercado Pago' }),
    mercado_pago_note: str({ title: 'Mercado Pago' }),
    uses_qr: bool({ title: 'Usa QR' }),
    organizer_receives: str({ title: 'Qué recibe el cliente' }),
    url: urlField,
    create_url: str({
      title: 'Dónde crearlo o solicitarlo',
      description: 'Página pública donde la persona crea este servicio por su cuenta o, en el caso del Asistente de IA, elige cómo instalarlo (plugin gratis para WordPress o instalación asistida por WhatsApp). El asistente nunca crea ni envía nada.',
      'x-presentation': 'detail',
    }),
  },
  ['service', 'name', 'summary', 'when_to_use', 'pricing', 'requires_mercado_pago', 'mercado_pago_note', 'uses_qr', 'organizer_receives', 'url', 'create_url']
);

// `source` permite inyectar una capa de datos de prueba en los tests; en
// ejecución real siempre es la capa pública de Rifex.
export function createRifexConnector(source = { listServices, readSupport, readHelp }, siteMap = approvedSiteMap) {
  const connector = createConnector({ platform: { ...RIFEX_PLATFORM }, connector: { ...CONNECTOR_INFO } });
  const common = { risk: 'low', authentication: 'public' };

  connector.capability({
    ...common,
    id: 'rifex.services.list',
    description:
      'Lista los productos y servicios vigentes de Rifex (Warp Rent, Contratos Universales, Asistente de IA para WordPress, Asistente de IA en otros sitios, ' +
      'Desarrollo a medida, Hosting e Integraciones): para qué sirve cada uno, su costo, si requiere Mercado Pago, si usa QR y qué recibe el cliente. ' +
      'Rifex no ofrece otros productos ni servicios: si preguntan por algo que no está en esta lista, dilo y orienta a estos productos. ' +
      'Sobre el Asistente de IA responde solo con lo que dice este resultado (precio, condiciones, compatibilidad y límites), ' +
      'sin inventar descuentos, prueba gratuita, plazos, instalación automática ni compatibilidad garantizada, y para instalarlo entrega create_url ' +
      '(la persona elige el plugin para WordPress o pide la instalación asistida por WhatsApp; el asistente nunca lo envía ni crea solicitudes).',
    inputSchema: obj({}),
    outputSchema: obj(
      { version: str({ 'x-presentation': 'hidden' }), commission_note: str({ title: 'Comisión' }), items: arr(serviceItem) },
      ['version', 'commission_note', 'items']
    ),
    handler: async () => compact(source.listServices()),
  });

  connector.capability({
    ...common,
    id: 'rifex.support.read',
    description:
      'Entrega cómo contactar al equipo de Rifex para soporte, problemas con un módulo, privacidad, seguridad o reportes: la página de ' +
      'Contacto (con su formulario), el correo público y una advertencia de seguridad que siempre debe repetirse al orientar. ' +
      'Solo orienta: nunca envía formularios ni correos por la persona. Sin argumentos.',
    inputSchema: obj({}),
    outputSchema: obj(
      {
        contact_url: str({ title: 'Formulario de contacto', description: 'Página pública de Contacto de Rifex, con su formulario.', 'x-presentation': 'detail' }),
        public_email: str({ title: 'Correo de contacto', description: 'Correo público publicado en la página de Contacto.', 'x-presentation': 'detail' }),
        supported_reasons: arr(str(), { title: 'Motivos de contacto' }),
        safety_notice: str({ title: 'Importante', description: 'Advertencia que debe acompañar toda orientación de contacto.' }),
      },
      ['contact_url', 'public_email', 'supported_reasons', 'safety_notice']
    ),
    handler: async () => compact(source.readSupport()),
  });

  connector.capability({
    ...common,
    id: 'rifex.help.read',
    description:
      'Guía de Rifex para orientar sobre los productos vigentes, las descargas, la documentación y las licencias: dónde está cada cosa, cómo llegar y el enlace. ' +
      'Un tema por consulta, de una lista cerrada: elegir-producto (qué producto necesito), instalar-warp-rent (pasos y guía), licencias-y-pagos ' +
      '(Warp Rent gratis; licencia de Contratos Universales por módulo y sitio), saldo-ia (saldo prepago de la IA; la guía con botones no gasta saldo), hosting-requisitos, ' +
      'integraciones, documentacion (guías públicas), descargas (dónde bajar cada producto), maquinaria (rubro Maquinaria de Warp Rent y su módulo de Contratos) ' +
      'y support (Soporte sin cuenta, con número de caso). La web pública no ofrece cuenta ni «Ingresar»: no mandes a nadie a Mi cuenta ni a iniciar sesión. ' +
      'Fuera de estos temas no hay otras secciones para el cliente: no inventes menús ni pasos. ' +
      'Solo orienta: no ve ni puede afirmar el estado de la licencia, el saldo ni los datos de la persona, no actúa por ella y no muestra datos de otras cuentas. Ante una pregunta por un dato privado, indica dónde revisarlo la propia persona y repite safety_notice cuando venga.',
    inputSchema: obj(
      { topic: str({ enum: [...HELP_TOPICS], description: 'Tema exacto del menú, de la lista cerrada.' }) },
      ['topic']
    ),
    outputSchema: obj(
      {
        title: str({ 'x-presentation': 'title' }),
        summary: str({ 'x-presentation': 'detail' }),
        steps: arr(str(), { title: 'Cómo llegar' }),
        url: str({ title: 'Enlace', description: 'Página pública de Rifex. Ausente si el tema no tiene página propia.', 'x-presentation': 'detail' }),
        requires_session: bool({ title: 'Requiere iniciar sesión' }),
        safety_notice: str({ title: 'Importante' }),
      },
      ['title', 'summary', 'steps', 'requires_session']
    ),
    handler: async ({ topic }) => compact(source.readHelp({ topic })),
  });

  // Nivel 1, públicas, de lectura, riesgo bajo y sin confirmación (las
  // define el paquete). Si el mapa no es válido, lanza y no registra nada.
  registerSiteDiscoveryCapabilities(connector, { siteMap, origin: SITE_MAP_ORIGIN });

  return connector;
}

let instance = null;
export function getRifexConnector() {
  if (!instance) instance = createRifexConnector();
  return instance;
}
