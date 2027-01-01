// src/lib/warpTicketsDownloads.js
// WARP TICKETS — descarga pública del plugin gratuito (2027-01-01). Mismo esquema que Warp Rent: el ZIP vive en el
// bucket privado existente «contratos-plugin», carpeta warp-tickets/ (sin bucket, tabla ni políticas nuevas), y lo
// sirve /api/warp-tickets/descarga?f=<archivo> solo si el SHA-256 coincide con esta lista. Versión nueva = archivo
// nuevo (no se sobrescribe) + nueva fila aquí. Warp Tickets Pro NO se descarga todavía: falta el producto de
// licencia «warp-tickets-pro» en el catálogo de Warp License (decisión de Rodrigo).
export const WARP_TICKETS_BUCKET = "contratos-plugin";
export const WARP_TICKETS_PREFIX = "warp-tickets/";

export const TICKETS_DOWNLOADS = Object.freeze([
  // 2027-01-01: 1.1.1 (repo ~/warp-tickets, v1.1-ux 7405164). Pruebas: 54/54 gratis + 47/47 Pro, actualización desde 1.0.0 sin pérdida.
  { title: "Warp Tickets", file: "warp-tickets-1.1.1.zip", version: "1.1.1", size: 335675, sha256: "a96d454bae3f207da5b4fb5ca623e106cbb6fdc54a31693b6b4c8ac64a78b8c9", where: "Plugins › Añadir nuevo › Subir plugin (activa WooCommerce antes)" },
]);

export const PRO_VERSION = "1.0.0";

export const ticketsDownloadUrl = (file) => `/api/warp-tickets/descarga?f=${encodeURIComponent(file)}`;
