// src/lib/ops/countDownload.js
// Suma una descarga (producto, versión, día, canal) cuando una ruta de descarga ya entregó el ZIP
// verificado. Sin identificar a nadie: no se guarda IP, sitio, usuario ni agente. Un fallo del
// contador nunca afecta la descarga (se ignora y se anota en el log del servidor).
import { channelOf, isValidCount } from './downloads.js';

export async function countDownload(supabase, { product, version, userAgent }) {
  const channel = channelOf(userAgent);
  if (!isValidCount({ product, version, channel })) return false;
  try {
    const { error } = await supabase.rpc('increment_download', { p_product: product, p_version: version, p_channel: channel });
    if (error) { console.warn('[descargas] no se pudo contar', product, version); return false; }
    return true;
  } catch {
    console.warn('[descargas] no se pudo contar', product, version);
    return false;
  }
}
