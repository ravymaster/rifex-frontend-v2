// src/pages/modulo-retirado.jsx
// MÓDULOS ANTERIORES (2026-12-27) — aviso que reemplaza a las landings
// ocultas por el interruptor central (src/lib/moduleVisibility.js). Llega
// por reescritura del middleware (la URL original no cambia). Nunca 500:
// clave desconocida → texto genérico. noindex.
import Link from 'next/link';
import Layout from '@/components/Layout';
import styles from '@/styles/cuenta.module.css';
import { LEGACY_MODULES, isModuleVisible } from '@/lib/moduleVisibility';

const EXTRA = {
  eventos: 'Si compraste entradas, el enlace que recibiste por correo sigue funcionando.',
  campanas: 'Los enlaces de las campañas que ya compartiste siguen funcionando.',
  inscripciones: 'Si te inscribiste en una actividad, tu enlace y tu código QR siguen funcionando.',
  'medidor-qr': 'Los códigos QR que ya imprimiste siguen funcionando.',
  rifas: 'Los enlaces de las rifas que ya compartiste siguen funcionando.',
};

export function getServerSideProps({ query, res }) {
  const key = typeof query?.modulo === 'string' && LEGACY_MODULES[query.modulo] ? query.modulo : null;
  if (key && isModuleVisible(key)) {
    return { redirect: { destination: LEGACY_MODULES[key].landings[0], permanent: false } };
  }
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  return { props: { moduleKey: key, label: key ? LEGACY_MODULES[key].label : null } };
}

export default function ModuloRetirado({ moduleKey, label }) {
  return (
    <div className={styles.page}>
      <div className={styles.notice}>
        <p className={styles.eyebrow}>Rifex</p>
        <h1 className={styles.title}>
          {label ? `${label} ya no está disponible para nuevas cuentas` : 'Esta sección ya no está disponible'}
          <span className={styles.dot}>.</span>
        </h1>
        <p className={styles.lead}>
          Rifex ahora se dedica a temas, plugins, integraciones y asistentes de IA para el sitio de tu negocio.
          Si ya usabas {label || 'esta herramienta'}, tus datos siguen guardados y puedes administrarlos desde tu cuenta.
        </p>
        {moduleKey && EXTRA[moduleKey] && <p className={styles.note}>{EXTRA[moduleKey]}</p>}
        <div className={styles.actions}>
          <Link href="/mi-cuenta" className={styles.btn}>Ir a mi cuenta</Link>
          <Link href="/#directorio" className={styles.btnPlain}>Ver productos de Rifex</Link>
          <Link href="/contacto" className={styles.btnPlain}>Contacto</Link>
        </div>
      </div>
    </div>
  );
}

ModuloRetirado.getLayout = (page) => (
  <Layout
    title={page.props.label ? `${page.props.label} — Rifex` : 'Rifex'}
    description="Esta herramienta ya no se ofrece a nuevas cuentas."
    noindex
  >
    {page}
  </Layout>
);
