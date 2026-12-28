// src/middleware.js
// MÓDULOS ANTERIORES (2026-12-27) — con el interruptor central
// (src/lib/moduleVisibility.js) en «oculto»:
// - las landings de Rifas, Campañas, Eventos, Inscripciones y Medidor QR se
//   reescriben a /modulo-retirado (aviso con enlaces, 200 + noindex, nunca 500);
// - /mis-iniciativas lleva al panel de cliente nuevo (/mi-cuenta), 307.
// - /wizard («¿Qué quieres crear?», embudo de los módulos anteriores) lleva a la portada, 307 (2026-12-28).
// - /panel/bancos (Mercado Pago de los módulos anteriores) lleva a /mi-cuenta, 307 (2026-12-28). El código,
//   las APIs y los datos de Mercado Pago se conservan para los futuros módulos embebidos.
// - /perfil (ficha de creador de los módulos anteriores) lleva a /mi-cuenta, 307 (2026-12-28). Código conservado.
// Solo coincidencias exactas (ver `matcher`): las páginas de cada rifa, evento,
// colecta, inscripción o medidor, los paneles y las APIs no pasan por aquí.
import { NextResponse } from 'next/server';
import { landingModule, isModuleVisible, anyLegacyVisible } from '@/lib/moduleVisibility';

export function middleware(req) {
  const { pathname } = req.nextUrl;

  if (pathname === '/mis-iniciativas') {
    if (anyLegacyVisible()) return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = '/mi-cuenta';
    return NextResponse.redirect(url, 307);
  }

  if (pathname === '/wizard' || pathname === '/panel/bancos' || pathname === '/perfil') {
    if (anyLegacyVisible()) return NextResponse.next();
    const url = req.nextUrl.clone();
    url.pathname = pathname === '/wizard' ? '/' : '/mi-cuenta';
    url.search = '';
    return NextResponse.redirect(url, 307);
  }

  const key = landingModule(pathname);
  if (!key || isModuleVisible(key)) return NextResponse.next();
  const url = req.nextUrl.clone();
  url.pathname = '/modulo-retirado';
  url.search = `?modulo=${encodeURIComponent(key)}`;
  const res = NextResponse.rewrite(url);
  res.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return res;
}

export const config = {
  matcher: [
    '/mis-iniciativas',
    '/wizard',
    '/panel/bancos',
    '/perfil',
    '/soluciones/rifas',
    '/campanas',
    '/eventos',
    '/soluciones/eventos',
    '/inscripciones',
    '/medidor-qr',
  ],
};
