// src/lib/warpRentDownloads.js
// WARP RENT — descargas públicas del tema y del core (2026-12-25). Los ZIP viven en el bucket privado
// existente «contratos-plugin», carpeta warp-rent/ (sin bucket ni políticas nuevas); los sirve
// /api/warp-rent/descarga?f=<archivo> (src/lib/warpRentServe.js) solo si el SHA-256 coincide con esta lista. Versión nueva = archivo
// nuevo (no se sobrescribe) + nueva fila aquí.
export const WARP_RENT_BUCKET = "contratos-plugin";
export const WARP_RENT_PREFIX = "warp-rent/";

export const DOWNLOADS = Object.freeze([
  { title: "Tema Warp Rent", file: "warp-rent-theme-0.1.22.zip", version: "0.1.22", size: 10539, sha256: "9f674c188b12f65955b9eecb6c985207dc76f90930d19962fba432691fd98d90", where: "Apariencia › Temas › Añadir nuevo › Subir tema" },
  { title: "Warp Rent Core", file: "warp-rent-core-0.1.49.zip", version: "0.1.49", size: 72150, sha256: "5db4cb9096431f56bd5caff2fe787a683a350d87c05adff10678a02d8fecea0d", where: "Plugins › Añadir nuevo › Subir plugin (activa WooCommerce antes)" },
]);

export const downloadUrl = (file) => `/api/warp-rent/descarga?f=${encodeURIComponent(file)}`;
