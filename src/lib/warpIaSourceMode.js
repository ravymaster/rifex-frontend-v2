// src/lib/warpIaSourceMode.js
// Modo de fuentes del panel /ia, leído SOLO en el servidor (getServerSideProps
// y /api/ia/[vista]). No es secreto: solo dice qué motor(es) de Warp se leen.
//   WARP_IA_SOURCE_MODE=selector → Rifex DEV: Ganancias con selector «Warp DEV»
//                                  (predeterminada) / «Warp PROD · solo lectura»;
//                                  las demás pestañas leen Warp DEV.
//   ausente o cualquier otro valor → rifex.pro: Warp PROD es la única fuente de
//                                  todas las pestañas. Falla cerrado: sin la
//                                  variable nunca se lee Warp DEV.
export const SOURCE_MODE_SELECTOR = 'selector';
export const SOURCE_MODE_PROD = 'prod';

export function sourceModeOf(env = process.env) {
  return env.WARP_IA_SOURCE_MODE === SOURCE_MODE_SELECTOR ? SOURCE_MODE_SELECTOR : SOURCE_MODE_PROD;
}

export function defaultSourceFor(mode) {
  return mode === SOURCE_MODE_SELECTOR ? 'dev' : 'prod';
}
