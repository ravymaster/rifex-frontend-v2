// src/pages/index.js
// HOME EDITORIAL (2026-12-09) — portada editorial: fondo blanco, azul tinta
// y naranjo solo para la acción principal. Reemplaza al Hero de imagen
// (RIFEX HOME HERO 2026) y a la grilla de tarjetas oscuras.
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
// - Las piezas visuales son reales: el formato de la entrada de
//   /t/[token] (rotulada como ejemplo) y la captura del widget del
//   Asistente de IA.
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

export const HERO_TITLE = 'Recauda, vende entradas y atiende a tus clientes desde un solo lugar.';

// Cada área tiene un ancla en esta portada (#id) y ítems con acciones
// concretas hacia rutas que ya existen. `status` describe la
// disponibilidad real; `devOnly` se omite fuera de DEV.
export const AREAS = [
  {
    id: 'recaudacion',
    number: '01',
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
    number: '02',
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
    number: '03',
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
    number: '04',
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

// Pieza real del producto: mismo formato que la entrada de /t/[token]
// (Rifex Eventos · título · fecha · lugar · estado · tipo · número),
// rotulada como ejemplo. El QR apunta a la cartelera pública /eventos.
function TicketSample() {
  return (
    <figure className={styles.ticket}>
      <span className={styles.ticketTag}>Ejemplo de entrada</span>
      <div className={styles.ticketBody}>
        <p className={styles.ticketBrand}>Rifex Eventos</p>
        <p className={styles.ticketTitle}>Concierto de primavera</p>
        <p className={styles.ticketMeta}>sábado 10 de octubre · 20:00</p>
        <p className={styles.ticketMeta}>Teatro Municipal</p>
        <img className={styles.ticketQr} src="/images/home/entrada-ejemplo-qr.svg" alt="Código QR de ejemplo" width={148} height={148} />
        <span className={styles.ticketValid}>✓ Entrada válida</span>
        <p className={styles.ticketType}>General</p>
        <p className={styles.ticketNumber}>EV-000142</p>
      </div>
      <figcaption className={styles.ticketCaption}>Cada entrada lleva su QR y se valida desde el celular.</figcaption>
    </figure>
  );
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

      {/* PRIMERA PANTALLA — título a la izquierda, acción principal en
          naranjo e índice visible con las cuatro áreas. */}
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={`${styles.wrap} ${styles.heroWrap}`}>
          <div className={styles.heroGrid}>
            <div className={styles.heroText}>
              <p className={styles.eyebrow}>Rifex · Plataforma para organizaciones y negocios</p>
              <h1 id="home-title" className={styles.title}>{HERO_TITLE}</h1>
              <p className={styles.lead}>
                Colectas, eventos con entradas QR, inscripciones, medición de interés y un asistente de IA para tu sitio web.
              </p>
              <div className={styles.heroActions}>
                <Link href="/register" className={styles.btnPrimary}>Crear cuenta gratis</Link>
                <Link href="/eventos" className={styles.btnLink}>Ver eventos <Arrow /></Link>
              </div>
            </div>
            <div className={styles.heroVisual}>
              <TicketSample />
            </div>
          </div>

          <nav className={styles.index} aria-label="Áreas de Rifex">
            <ol className={styles.indexList}>
              {areas.map((a) => (
                <li key={a.id}>
                  <a href={`#${a.id}`} className={styles.indexLink}>
                    <span className={styles.indexNumber}>{a.number}</span>
                    <span className={styles.indexText}>
                      <span className={styles.indexTitle}>{a.title}</span>
                      <span className={styles.indexSummary}>{a.summary}</span>
                    </span>
                    <Arrow />
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </section>

      {areas.map((a) => (
        <section key={a.id} id={a.id} className={styles.area} aria-labelledby={`${a.id}-title`}>
          <div className={`${styles.wrap} ${styles.areaGrid}`}>
            <header className={styles.areaHead}>
              <span className={styles.areaNumber}>{a.number}</span>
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
