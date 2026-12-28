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
import { PRODUCTS, LICENSE_POINTS, legacyTools, readLegacyCounts } from '@/lib/clientPanel';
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

  const [counts, warpRequests] = await Promise.all([
    readLegacyCounts(adminDb(), user),
    s.from('warp_pilot_requests').select('id', { count: 'exact', head: true })
      .then(({ count, error }) => (error ? null : count || 0), () => null),
  ]);

  return { props: { legacy: legacyTools(counts), warpRequests } };
}

export default function MiCuenta({ legacy = [], warpRequests = null }) {
  return (
    <div className={styles.page}>
      <p className={styles.eyebrow}>Mi cuenta</p>
      <h1 className={styles.title}>Tus productos Rifex<span className={styles.dot}>.</span></h1>
      <p className={styles.lead}>
        Descargas, guías, licencias y soporte de tus temas, plugins y asistentes de IA.
      </p>

      <section className={styles.section} aria-labelledby="productos-title">
        <h2 id="productos-title" className={styles.sectionTitle}>Productos y descargas</h2>
        <p className={styles.sectionLead}>Descarga siempre la última versión desde aquí; después se actualiza sola desde WordPress.</p>
        <div className={styles.grid}>
          {PRODUCTS.map((p) => (
            <article key={p.key} className={styles.item} data-testid={`cuenta-${p.key}`}>
              <div className={styles.itemHead}>
                <h3 className={styles.itemTitle}>{p.title}</h3>
                <span className={styles.tag}>{p.tag}</span>
              </div>
              <p className={styles.itemText}>
                {p.text}
                {p.key === 'asistente-otros' && warpRequests !== null && (
                  <> {warpRequests === 1 ? 'Tienes 1 solicitud.' : `Tienes ${warpRequests} solicitudes.`}</>
                )}
              </p>
              <div className={styles.links}>
                {p.links.map((l) => <Link key={l.href} href={l.href} className={styles.link}>{l.label}</Link>)}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="licencias-title">
        <h2 id="licencias-title" className={styles.sectionTitle}>Licencias y suscripciones</h2>
        <ul className={styles.list}>
          {LICENSE_POINTS.map((t) => <li key={t}>{t}</li>)}
        </ul>
      </section>

      <section className={styles.section} aria-labelledby="cuenta-title">
        <h2 id="cuenta-title" className={styles.sectionTitle}>Cuenta y soporte</h2>
        <div className={styles.grid}>
          <article className={styles.item}>
            <h3 className={styles.itemTitle}>Tu cuenta</h3>
            <p className={styles.itemText}>Datos de perfil y conexión de pagos.</p>
            <div className={styles.links}>
              <Link href="/perfil" className={styles.link}>Perfil</Link>
              <Link href="/panel/bancos" className={styles.link}>Bancos y pagos</Link>
            </div>
          </article>
          <article className={styles.item}>
            <h3 className={styles.itemTitle}>Soporte</h3>
            <p className={styles.itemText}>Escríbenos por WhatsApp o a {CONTACT_EMAIL}.</p>
            <div className={styles.links}>
              <a href={WHATSAPP_URL} className={styles.link} target="_blank" rel="noopener noreferrer">WhatsApp</a>
              <Link href="/contacto" className={styles.link}>Contacto</Link>
              <Link href="/documentacion" className={styles.link}>Documentación</Link>
            </div>
          </article>
        </div>
      </section>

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
  <Layout title="Mi cuenta — Rifex" description="Tus productos, licencias, descargas y soporte." noindex noarchive>
    {page}
  </Layout>
);
