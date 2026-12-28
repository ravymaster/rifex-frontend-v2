// src/pages/mi-cuenta.jsx
// PANEL DE CLIENTE (2026-12-27) — reemplaza a «Mis iniciativas» (que ahora
// redirige aquí, ver src/middleware.js). PSCG: PRIVATE_AUTHENTICATED,
// boundary ssr_redirect, noindex. Reúne lo que ya existe: productos (temas,
// plugins, IA) con sus descargas y guías, solicitudes del asistente
// (/panel/warp), licencias (se compran en WordPress; rifex.pro no cobra),
// cuenta (perfil y pagos) y soporte. «Herramientas anteriores» aparece solo
// si el usuario tiene datos en Rifas, Campañas, Eventos, Inscripciones o
// Medidor QR: sus paneles siguen funcionando.
import Link from 'next/link';
import { createClient } from '@supabase/supabase-js';
import Layout from '@/components/Layout';
import styles from '@/styles/cuenta.module.css';
import { getSupabaseServer } from '@/lib/supabaseServer';
import { PANEL_SECTIONS, legacyTools, readLegacyCounts } from '@/lib/clientPanel';
import { anyLegacyVisible } from '@/lib/moduleVisibility';
import { CONTACT_EMAIL } from '@/lib/contactoOficial';
import { WHATSAPP_URL } from '@/lib/contactoAMedida';

function adminDb() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

export async function getServerSideProps(ctx) {
  const s = getSupabaseServer(ctx.req, ctx.res);
  let user = null;
  try {
    const { data } = await s.auth.getUser();
    user = data?.user || null;
  } catch (_) {
    user = null;
  }
  if (!user) {
    return { redirect: { destination: '/login?next=/mi-cuenta', permanent: false } };
  }

  // Rifex 2027 (2026-12-28): los módulos anteriores fueron solo pruebas; con el interruptor
  // en «oculto» no se leen ni se muestran («Tus herramientas anteriores» desaparece).
  const [counts, warpRequests] = await Promise.all([
    anyLegacyVisible() ? readLegacyCounts(adminDb(), user) : {},
    s.from('warp_pilot_requests').select('id', { count: 'exact', head: true })
      .then(({ count, error }) => (error ? null : count || 0), () => null),
  ]);

  return { props: { legacy: legacyTools(counts), warpRequests } };
}

export default function MiCuenta({ legacy = [], warpRequests = null }) {
  return (
    <div className={styles.page}>
      <p className={styles.eyebrow}>Mi cuenta</p>
      <h1 className={styles.title}>Tu panel Rifex<span className={styles.dot}>.</span></h1>
      <p className={styles.lead}>
        Tus sitios, licencias, descargas, saldo de IA, integraciones y soporte en un solo lugar.
      </p>

      <nav className={styles.chips} aria-label="Secciones del panel">
        {PANEL_SECTIONS.map((sec) => <a key={sec.id} href={`#${sec.id}`} className={styles.chip}>{sec.title}</a>)}
      </nav>

      <div className={styles.panelGrid}>
        {PANEL_SECTIONS.map((sec, i) => (
          <section key={sec.id} id={sec.id} className={styles.card} aria-labelledby={`${sec.id}-title`} data-testid={`cuenta-${sec.id}`}>
            <span className={styles.cardNum} aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <h2 id={`${sec.id}-title`} className={styles.cardTitle}>{sec.title}</h2>
            {sec.text && <p className={styles.itemText}>{sec.text}</p>}
            {sec.requests && warpRequests !== null && (
              <p className={styles.itemText}><strong>{warpRequests === 1 ? 'Tienes 1 solicitud.' : `Tienes ${warpRequests} solicitudes.`}</strong></p>
            )}
            {sec.points && (
              <ul className={styles.list}>
                {sec.points.map((t) => <li key={t}>{t}</li>)}
              </ul>
            )}
            {sec.support && <p className={styles.itemText}>Escríbenos por WhatsApp o a {CONTACT_EMAIL}.</p>}
            <div className={styles.links}>
              {sec.support && <a href={WHATSAPP_URL} className={styles.link} target="_blank" rel="noopener noreferrer">WhatsApp</a>}
              {sec.links.map((l) => <Link key={l.href + l.label} href={l.href} className={styles.link}>{l.label}</Link>)}
            </div>
          </section>
        ))}
      </div>

      {legacy.length > 0 && (
        <section className={styles.section} aria-labelledby="anteriores-title" data-testid="cuenta-anteriores">
          <h2 id="anteriores-title" className={styles.sectionTitle}>Tus herramientas anteriores</h2>
          <p className={styles.sectionLead}>Ya no se ofrecen a nuevas cuentas, pero lo que creaste sigue funcionando y lo administras desde aquí.</p>
          <div className={styles.links}>
            {legacy.map((t) => <Link key={t.key} href={t.href} className={styles.link}>{t.label}</Link>)}
          </div>
        </section>
      )}
    </div>
  );
}

MiCuenta.getLayout = (page) => (
  <Layout title="Mi cuenta — Rifex" description="Tus sitios, licencias, descargas, saldo de IA, integraciones y soporte." noindex noarchive>
    {page}
  </Layout>
);
