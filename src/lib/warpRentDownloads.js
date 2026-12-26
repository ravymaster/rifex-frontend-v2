// src/lib/warpRentDownloads.js
// WARP RENT — descargas públicas del tema y del core (2026-12-25). Los ZIP viven en el bucket privado
// existente «contratos-plugin», carpeta warp-rent/ (sin bucket ni políticas nuevas); los sirve
// /api/warp-rent/descarga?f=<archivo> (src/lib/warpRentServe.js) solo si el SHA-256 coincide con esta lista. Versión nueva = archivo
// nuevo (no se sobrescribe) + nueva fila aquí.
export const WARP_RENT_BUCKET = "contratos-plugin";
export const WARP_RENT_PREFIX = "warp-rent/";

export const DOWNLOADS = Object.freeze([
  { title: "Tema Warp Rent", file: "warp-rent-theme-0.1.19.zip", version: "0.1.19", size: 8185, sha256: "6cc97de6e028859bcee83a801a0f0e2880af202dd52f84ae05e4327c464d0eb7", where: "Apariencia › Temas › Añadir nuevo › Subir tema" },
  { title: "Warp Rent Core", file: "warp-rent-core-0.1.47.zip", version: "0.1.47", size: 67465, sha256: "9de8e420e82f0981b28c99d461339e796037160e102b3088b718104064b71c12", where: "Plugins › Añadir nuevo › Subir plugin (activa WooCommerce antes)" },
]);

export const downloadUrl = (file) => `/api/warp-rent/descarga?f=${encodeURIComponent(file)}`;
