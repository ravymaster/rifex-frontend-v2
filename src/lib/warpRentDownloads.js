// src/lib/warpRentDownloads.js
// WARP RENT — descargas públicas del tema y del core (2026-12-25). Los ZIP viven en el bucket privado
// existente «contratos-plugin», carpeta warp-rent/ (sin bucket ni políticas nuevas); los sirve
// /api/warp-rent/descarga?f=<archivo> (src/lib/warpRentServe.js) solo si el SHA-256 coincide con esta lista. Versión nueva = archivo
// nuevo (no se sobrescribe) + nueva fila aquí.
export const WARP_RENT_BUCKET = "contratos-plugin";
export const WARP_RENT_PREFIX = "warp-rent/";

export const DOWNLOADS = Object.freeze([
  { title: "Tema Warp Rent", file: "warp-rent-theme-0.1.16.zip", version: "0.1.16", size: 7310, sha256: "967c57acb4e0ee4d58b015cd3d882e136208513fa37bb0d42c7b05bec36d9e7c", where: "Apariencia › Temas › Añadir nuevo › Subir tema" },
  { title: "Warp Rent Core", file: "warp-rent-core-0.1.47.zip", version: "0.1.47", size: 67465, sha256: "9de8e420e82f0981b28c99d461339e796037160e102b3088b718104064b71c12", where: "Plugins › Añadir nuevo › Subir plugin (activa WooCommerce antes)" },
]);

export const downloadUrl = (file) => `/api/warp-rent/descarga?f=${encodeURIComponent(file)}`;
