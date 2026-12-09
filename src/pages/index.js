// src/pages/index.js
// HOME EDITORIAL (2026-12-09) — Rifex como empresa de software.
// Primera pantalla compacta de ancho completo en azul tinta (título blanco,
// botón naranjo «Explorar productos» → #directorio) y, justo debajo sobre
// blanco, un directorio de dos columnas con las cuatro áreas. Debajo, el
// detalle de cada área (anclas que usa el menú del encabezado). Reemplaza
// al Hero de imagen (RIFEX HOME HERO 2026) y a la grilla de tarjetas.
//
// Reglas que se mantienen:
// - Rifas NUNCA se promociona acá (ni en el menú ni en enlaces). Rifas sigue
//   intacto dentro del área autenticada (footer con sesión, /mis-iniciativas).
// - Solo se enlaza a destinos que ya existen. Si un área no tiene página
//   propia, el destino es un ancla dentro de esta portada.
// - Contratos Universales es una versión de prueba que solo existe en DEV:
//   se muestra únicamente cuando isDevStage() (NEXT_PUBLIC_STAGE, fijo en
//   el build).
// - El encabezado claro con las cuatro áreas vive en Layout
//   (headerVariant="editorial") y SOLO lo usa esta página.
// - Sin ticket, sin foto y sin columna derecha en la primera pantalla. La
//   única imagen es la captura real del widget del Asistente de IA, en el
//   detalle de su área.
// - Título, descripción y canonical de la portada no cambian.
import Head from 'next/head';
import Link from 'next/link';
import Layout from '@/components/Layout';
import styles from '@/styles/index.module.css';
import { SITE_URL } from '@/lib/publicMetadata';
import { isDevStage } from '@/lib/environmentPolicy';

// PUBLIC SURFACE FINAL CLEANUP — JSON-LD mínimo, solo en Home (entidad
// canónica, no se repite por página). Contiene únicamente hechos
// verificables desde este repositorio (nombre, URL, logo real en
// public/); nunca legalName no certificado, aggregateRating, review,
// address, teléfono ni sameAs sin verificar.
const ORGANIZATION_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'Rifex',
  url: SITE_URL,
  logo: `${SITE_URL}/rifex-logo.png`,
};

const WEBSITE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Rifex',
  url: SITE_URL,
};

export const HERO_TITLE = 'Software para tu negocio.';
export const HERO_LEAD = 'Desarrollamos aplicaciones web, plugins para WordPress e integraciones que puedes incorporar a tu propio sitio.';

// Cada área tiene un ancla en esta portada (#id), una entrada en el
// directorio (`pitch` + títulos de sus ítems visibles) e ítems con acciones
// concretas hacia rutas que ya existen. `status` describe la
// disponibilidad real; `devOnly` se omite fuera de DEV.
export const AREAS = [
  {
    id: 'recaudacion',
    pitch: 'Recibe aportes, vende entradas con QR y gestiona cupos para tus actividades.',
    title: 'Recaudación y eventos',
    summary: 'Colectas, Eventos e Inscripciones',
    intro: 'Recibe aportes, vende entradas con QR y gestiona cupos. Los pagos se reciben mediante tu proveedor conectado.',
    items: [
      {
        key: 'colectas',
        title: 'Colectas',
        status: 'Disponible',
        text: 'Crea una campaña de recaudación con meta y recibe aportes mediante tu proveedor de pagos conectado.',
        actions: [
          { label: 'Crear colecta', href: '/crear-colecta', primary: true },
          { label: 'Cómo funcionan', href: '/campanas' },
        ],
      },
      {
        key: 'eventos',
        title: 'Eventos',
        status: 'Disponible',
        text: 'Publica tu evento y vende entradas digitales con código QR.',
        features: [
          { title: 'Control de acceso', text: 'Valida las entradas desde el celular en la entrada del evento.' },
          { title: 'Reportes', text: 'Revisa ventas, entradas emitidas y validaciones de cada evento.' },
        ],
        actions: [
          { label: 'Ver eventos', href: '/eventos', primary: true },
          { label: 'Crear evento', href: '/crear-evento' },
        ],
      },
      {
        key: 'inscripciones',
        title: 'Inscripciones',
        status: 'Gratis',
        text: 'Talleres, cursos y actividades gratuitas con cupos, QR y lista de asistentes.',
        actions: [
          { label: 'Crear inscripción', href: '/crear-inscripcion', primary: true },
          { label: 'Cómo funcionan', href: '/inscripciones' },
        ],
      },
    ],
  },
  {
    id: 'inteligencia',
    pitch: 'Mide el interés real de tu público antes de invertir.',
    title: 'Inteligencia comercial',
    summary: 'Medidor QR',
    intro: 'Herramientas para medir el interés real de tu público antes de invertir.',
    items: [
      {
        key: 'medidor-qr',
        title: 'Medidor QR',
        status: 'Gratis · 10/mes',
        text: 'Crea una pregunta, genera tu QR y mide las respuestas de tu público donde lo pongas.',
        actions: [
          { label: 'Crear medidor QR', href: '/crear-medidor-qr', primary: true },
          { label: 'Cómo funciona', href: '/medidor-qr' },
        ],
      },
    ],
    note: 'Sumaremos más herramientas a esta área cuando cada una tenga una experiencia pública lista.',
  },
  {
    id: 'asistente',
    products: 'Asistente de IA · Funciona con Warp',
    pitch: 'Atiende a los visitantes de tu sitio con la información que tu negocio autoriza.',
    title: 'Asistente IA',
    summary: 'Asistente de IA para tu sitio',
    intro: 'Un asistente para el sitio web de tu negocio. Funciona con Warp.',
    items: [
      {
        key: 'warp-conversacional',
        title: 'Asistente de IA',
        status: 'Piloto asistido',
        href: '/warp-conversacional',
        text: 'Lo que hace en el sitio de tu negocio:',
        bullets: [
          'Responde solo con la información que tu negocio autoriza.',
          'Orienta a cada visitante hacia la página, el producto o el servicio correcto.',
          'Lleva a tus formularios de contacto, cotización o inscripción.',
          'Trabaja con límites de uso y un presupuesto de consumo controlado.',
        ],
        actions: [
          { label: 'Ver el asistente', href: '/warp-conversacional', primary: true },
          { label: 'Solicitar piloto', href: '/warp-conversacional#solicitar' },
        ],
      },
    ],
    visual: true,
  },
  {
    id: 'integraciones',
    pitch: 'Plugins e integraciones para llevar Rifex a tu propio sitio.',
    title: 'WordPress e integraciones',
    summary: 'Plugins para WordPress',
    intro: 'Lleva Rifex a tu propio sitio. Cada integración indica su disponibilidad real.',
    items: [
      {
        key: 'wordpress',
        title: 'Asistente de IA para WordPress',
        status: 'Disponible · plugin gratuito',
        text: 'Instala el plugin en WordPress o WooCommerce: responde preguntas sobre tu negocio y tus productos y lleva al cliente al WhatsApp de tu equipo.',
        actions: [
          { label: 'Instalar en WordPress', href: '/wordpress#instalacion', primary: true },
          { label: 'Conocer el plugin', href: '/wordpress' },
        ],
      },
      {
        key: 'contratos',
        devOnly: true,
        title: 'Contratos Universales',
        status: 'Versión de prueba',
        text: 'Plugin de WordPress para contratos de arriendo con folio, PDF y firma. Módulo disponible: Arriendo de vehículos.',
        actions: [
          { label: 'Descargar versión de prueba', href: '/contratos#descarga', primary: true },
        ],
      },
      {
        key: 'embebidos',
        title: 'Otros sitios web',
        status: 'Instalación asistida',
        text: 'El Asistente de IA también se integra en sitios Next.js, PHP y otras plataformas mediante instalación asistida. Los widgets de eventos y colectas para insertar en otros sitios todavía no están disponibles.',
        actions: [
          { label: 'Ver compatibilidad', href: '/warp-conversacional' },
        ],
      },
    ],
  },
];

export function visibleAreas(dev) {
  return AREAS.map((a) => ({ ...a, items: a.items.filter((it) => dev || !it.devOnly) }));
}

function Arrow() {
  return <span aria-hidden="true" className={styles.arrow}>→</span>;
}

export default function Home({ dev = false }) {
  const areas = visibleAreas(dev);
  return (
    <div className={styles.page}>
      <Head>
        <script
          key="ld-organization"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANIZATION_JSON_LD) }}
        />
        <script
          key="ld-website"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(WEBSITE_JSON_LD) }}
        />
      </Head>

      {/* PRIMERA PANTALLA — ancho completo, azul tinta. */}
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.wrap}>
          <h1 id="home-title" className={styles.title}>
            <span className={styles.titleLine}>Software para</span>{' '}
            <span className={styles.titleLine}>tu negocio<span className={styles.titleDot}>.</span></span>
          </h1>
          <div className={styles.heroFoot}>
            <p className={styles.lead}>{HERO_LEAD}</p>
            <a href="#directorio" className={styles.btnPrimary}>
              Explorar productos <span aria-hidden="true" className={styles.btnArrow}>↓</span>
            </a>
          </div>
        </div>
      </section>

      {/* DIRECTORIO — dos columnas con líneas divisorias; filas en móvil. */}
      <section id="directorio" className={styles.directory} aria-labelledby="directorio-title">
        <div className={styles.wrap}>
          <h2 id="directorio-title" className={styles.dirTitle}>Productos</h2>
          <ul className={styles.dirList}>
            {areas.map((a) => (
              <li key={a.id} className={styles.dirItem}>
                <a href={`#${a.id}`} className={styles.dirLink}>
                  <span className={styles.dirHead}>
                    <span className={styles.dirName}>{a.title}</span>
                    <Arrow />
                  </span>
                  <span className={styles.dirPitch}>{a.pitch}</span>
                  <span className={styles.dirProducts}>{a.products || a.items.map((it) => it.title).join(' · ')}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {areas.map((a) => (
        <section key={a.id} id={a.id} className={styles.area} aria-labelledby={`${a.id}-title`}>
          <div className={`${styles.wrap} ${styles.areaGrid}`}>
            <header className={styles.areaHead}>
              <h2 id={`${a.id}-title`} className={styles.areaTitle}>{a.title}</h2>
              <p className={styles.areaIntro}>{a.intro}</p>
              {a.visual && (
                <img
                  className={styles.assistantShot}
                  src="/images/wordpress/widget-visitante.webp"
                  alt="Ventana del Asistente de IA en un sitio web: saludo inicial y campo para escribir la consulta"
                  width={354}
                  height={470}
                  loading="lazy"
                />
              )}
            </header>
            <div className={styles.items}>
              {a.items.map((it) => (
                <article key={it.key} className={styles.item}>
                  <div className={styles.itemHead}>
                    <h3 className={styles.itemTitle}>{it.title}</h3>
                    <span className={styles.status}>{it.status}</span>
                  </div>
                  <p className={styles.itemText}>{it.text}</p>
                  {it.bullets && (
                    <ul className={styles.bullets}>
                      {it.bullets.map((b) => <li key={b}>{b}</li>)}
                    </ul>
                  )}
                  {it.features && (
                    <dl className={styles.features}>
                      {it.features.map((f) => (
                        <div key={f.title} className={styles.feature}>
                          <dt>{f.title}</dt>
                          <dd>{f.text}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                  <div className={styles.itemActions}>
                    {it.actions.map((ac) => (
                      <Link key={ac.href + ac.label} href={ac.href} className={ac.primary ? styles.actionPrimary : styles.action}>
                        {ac.label} <Arrow />
                      </Link>
                    ))}
                  </div>
                </article>
              ))}
              {a.note && <p className={styles.areaNote}>{a.note}</p>}
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}

// Estático: la única variación es la etapa (DEV/PROD), fija en el build.
export async function getStaticProps() {
  return { props: { dev: isDevStage() } };
}

Home.getLayout = function getLayout(page) {
  return (
    <Layout
      title="Rifex — Eventos, entradas y recaudación en línea"
      description="Crea eventos, vende entradas digitales y administra campañas de recaudación desde una sola plataforma."
      canonicalPath="/"
      headerVariant="editorial"
    >
      {page}
    </Layout>
  );
};
