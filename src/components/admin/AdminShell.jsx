// src/components/admin/AdminShell.jsx
// Centro de operaciones Rifex (2026-12-29): marco común de /admin con menú lateral (azul oscuro,
// blanco y naranja). Solo presentación: la autorización vive en el boundary SSR de cada página y en
// resolveAdmin de cada API.
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { supabaseBrowser as supabase } from '@/lib/supabaseClient';
import { ADMIN_SECTIONS, ADMIN_ARCHIVE, isSectionActive } from '@/lib/ops/adminNav';
import s from '@/styles/admin.module.css';

const ICONS = {
  resumen: 'M3 13h8V3H3v10zm0 8h8v-6H3v6zm10 0h8V11h-8v10zm0-18v6h8V3h-8z',
  productos: 'M21 16V8l-9-5-9 5v8l9 5 9-5zM12 5.2 18.5 9 12 12.6 5.5 9 12 5.2z',
  descargas: 'M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z',
  instalaciones: 'M4 5h16v11H4zM2 18h20v2H2z',
  licencias: 'M12 1 3 5v6c0 5.5 3.8 10.7 9 12 5.2-1.3 9-6.5 9-12V5l-9-4zm-1 15-4-4 1.4-1.4L11 13.2l5.6-5.6L18 9l-7 7z',
  ia: 'M12 2a3 3 0 0 0-3 3v1H7a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3V9a3 3 0 0 0-3-3h-2V5a3 3 0 0 0-3-3zm-3 10a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm6 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z',
  finanzas: 'M3 17h2v4H3zm4-6h2v10H7zm4 3h2v7h-2zm4-8h2v15h-2zm4 4h2v11h-2z',
  hosting: 'M4 3h16v6H4zm0 8h16v6H4zm2-6v2h2V5zm0 8v2h2v-2zM10 20h4v2h-4z',
  soporte: 'M12 2C6.5 2 2 6 2 11c0 2.4 1 4.6 2.8 6.2L4 22l4.6-2.3c1.1.3 2.2.5 3.4.5 5.5 0 10-4 10-9s-4.5-9.2-10-9.2z',
  estado: 'M3 12h4l3-8 4 16 3-8h4',
  archivo: 'M4 4h16v4H4zm1 6h14v10H5zm4 2v2h6v-2z',
};

function Icon({ name }) {
  const d = ICONS[name] || ICONS.archivo;
  const stroke = name === 'estado';
  return (
    <svg className={s.navIcon} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} fill={stroke ? 'none' : 'currentColor'} stroke={stroke ? 'currentColor' : 'none'} strokeWidth={stroke ? 2 : 0} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function AdminShell({ title, subtitle, actions = null, children, stage = undefined }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const pathname = router?.pathname || '';
  useEffect(() => { setOpen(false); }, [pathname]);
  // Misma convención que src/lib/environmentPolicy.js: solo «development» es el entorno DEV.
  const shownStage = stage !== undefined ? stage : (process.env.NEXT_PUBLIC_STAGE === 'development' ? 'DEV' : '');

  async function logout() {
    try { await supabase.auth.signOut(); } catch {}
    router.push('/');
  }

  return (
    <div className={s.shell}>
      <Head>
        <title>{`${title} · Operaciones · Rifex`}</title>
        <meta name="robots" content="noindex, nofollow, noarchive" />
      </Head>
      <aside className={s.side} data-open={open ? 'true' : 'false'} aria-label="Menú del centro de operaciones">
        <div className={s.row} style={{ paddingRight: 12 }}>
          <Link href="/admin" className={s.brand}>
            <img src="/brand/rifex-icon-v2-light.png" alt="" width={28} height={28} />
            <span>
              <span className={s.brandName}>R<i>i</i>fex</span>
              <span className={s.brandSub}>Centro de operaciones</span>
            </span>
          </Link>
          <button type="button" className={s.menuToggle} onClick={() => setOpen((v) => !v)} aria-expanded={open}>Menú</button>
        </div>
        <nav className={s.nav}>
          {ADMIN_SECTIONS.map((it) => (
            <Link key={it.href} href={it.href} className={s.navLink} data-active={isSectionActive(it, pathname) ? 'true' : 'false'}>
              <Icon name={it.icon} />{it.label}
            </Link>
          ))}
          <span className={s.navGroup}>Archivo</span>
          {ADMIN_ARCHIVE.map((it) => (
            <Link key={it.href} href={it.href} className={s.navLink} data-active={isSectionActive(it, pathname) ? 'true' : 'false'}>
              <Icon name="archivo" />{it.label}
            </Link>
          ))}
        </nav>
        <div className={s.sideFoot}>
          <a href="/" target="_blank" rel="noopener noreferrer">Ver sitio público ↗</a>
          <button type="button" onClick={logout}>Cerrar sesión</button>
        </div>
      </aside>
      <div className={s.main}>
        <header className={s.top}>
          <div className={s.topText}>
            <h1 className={s.title}>{title}</h1>
            {subtitle && <p className={s.subtitle}>{subtitle}</p>}
          </div>
          <div className={s.topActions}>
            {shownStage && <span className={s.stage} title="Entorno de pruebas">{shownStage}</span>}
            {actions}
          </div>
        </header>
        <div className={s.content}>{children}</div>
      </div>
    </div>
  );
}
