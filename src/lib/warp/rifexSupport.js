// src/lib/warp/rifexSupport.js
// Fuente curada de `rifex.support.read` (Connector de Warp). Contenido
// estático tomado de la página pública /contacto (correo publicado y motivos
// que ahí se indican). No consulta la base, no envía formularios ni correos:
// el asistente solo orienta y la persona escribe por su cuenta.
//
// Fuera a propósito: teléfonos, horarios y plazos de respuesta, identidad
// del operador, ids internos y cualquier valor de configuración. Al cambiar
// /contacto, se actualiza aquí y se sube SUPPORT_VERSION (solo referencia
// interna; no se entrega a Warp).
import { publicOrigin } from './publicOrigin.js';
import { CONTACT_EMAIL } from '../contactoOficial.js';

export const SUPPORT_VERSION = '2026-12-29';
export const SUPPORT_FIELDS = Object.freeze(['contact_url', 'public_email', 'supported_reasons', 'safety_notice']);

const SUPPORT = Object.freeze({
  public_email: CONTACT_EMAIL,
  supported_reasons: Object.freeze([
    'Soporte de temas, plugins, licencias e IA (Warp Rent, Contratos Universales y el Asistente de IA), sin cuenta: formulario con número de caso.',
    'Privacidad.',
    'Seguridad.',
    'Reportes.',
    'Dudas o ideas sobre Rifex.',
  ]),
  safety_notice:
    'Nunca envíes contraseñas, códigos de verificación, claves de licencia, datos de pago ni accesos a tu WordPress, ' +
    'ni por el formulario de contacto ni por correo. Describe el problema sin incluirlos.',
});

export function readSupport() {
  return {
    contact_url: `${publicOrigin()}/soporte`,
    public_email: SUPPORT.public_email,
    supported_reasons: [...SUPPORT.supported_reasons],
    safety_notice: SUPPORT.safety_notice,
  };
}
