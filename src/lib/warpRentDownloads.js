// src/lib/warpRentDownloads.js
// WARP RENT — descargas públicas del tema y del core (2026-12-25). Los ZIP viven en el bucket privado
// existente «contratos-plugin», carpeta warp-rent/ (sin bucket ni políticas nuevas); los sirve
// /api/warp-rent/descarga?f=<archivo> (src/lib/warpRentServe.js) solo si el SHA-256 coincide con esta lista. Versión nueva = archivo
// nuevo (no se sobrescribe) + nueva fila aquí.
export const WARP_RENT_BUCKET = "contratos-plugin";
export const WARP_RENT_PREFIX = "warp-rent/";

export const DOWNLOADS = Object.freeze([
  // 2026-12-28: entrega de Notebook (ACTUALIZACIONES_PARA_PAGINA_2026-12-28), huellas verificadas.
  { title: "Tema Warp Rent", file: "warp-rent-theme-0.2.17.zip", version: "0.2.17", size: 346905, sha256: "7fad190e7f30186478f8c240f6a54f3e9d7391d1ed0927ab548ecf8f6cd3ddee", where: "Apariencia › Temas › Añadir nuevo › Subir tema" },
  { title: "Warp Rent Core", file: "warp-rent-core-0.2.19.zip", version: "0.2.19", size: 73013, sha256: "c4550cc172adfd93edcef03e87e01ca8368eee1faf6b692760b6e650807732e3", where: "Plugins › Añadir nuevo › Subir plugin (activa WooCommerce antes)" },
]);

export const downloadUrl = (file) => `/api/warp-rent/descarga?f=${encodeURIComponent(file)}`;
