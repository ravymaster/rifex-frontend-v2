// src/pages/index.js
// HOME EDITORIAL (2026-12-09) — Rifex como empresa de software.
// 1. Primera pantalla compacta de ancho completo en azul tinta (título
//    blanco, botón naranjo «Explorar productos» → #directorio).
// 2. Directorio de dos columnas con las cuatro áreas (aprobado por Rodrigo).
// 3. Una sección por área (anclas que usan el menú y el directorio). No
//    repiten el texto del directorio: muestran los productos de cada área
//    con su estado y sus acciones. Ritmo de fondos: blanco, gris claro,
//    azul tinta (Asistente IA, con la vista del asistente) y blanco.
//
// Reglas que se mantienen:
// - Rifas NUNCA se promociona acá (ni en el menú ni en enlaces). Rifas sigue
//   intacto dentro del área autenticada (footer con sesión, /mis-iniciativas).
// - Solo se enlaza a destinos que ya existen. Si un área no tiene página
//   propia, el destino es un ancla dentro de esta portada.
// - Contratos Universales está publicado en PROD (2026-12-10) y se muestra
//   en ambos entornos. `devOnly` sigue disponible para ítems de solo DEV
//   (se filtran con isDevStage(), NEXT_PUBLIC_STAGE fijo en el build).
// - El encabezado claro con las cuatro áreas vive en Layout
//   (headerVariant="editorial") y SOLO lo usa esta página.
// - Sin degradados, brillos ni sombras. La vista del asistente reproduce el
//   widget real (mismo saludo) con una conversación rotulada como ejemplo.
// - Título y descripción con el mensaje aprobado (GO 2026-12-09); el
//   canonical no cambia.
import Head from 'next/head';
import Link from 'next/link';
import Layout from '@/components/Layout';
import styles from '@/styles/index.module.css';
import { SITE_URL } from '@/lib/publicMetadata';
import { CONTACT_EMAIL, CONTACT_PHONE_E164 } from '@/lib/contactoOficial';
import { isDevStage } from '@/lib/environmentPolicy';
import { isModuleVisible } from '@/lib/moduleVisibility';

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
  logo: `${SITE_URL}/brand/rifex-icon-v2.png`,
  email: CONTACT_EMAIL,
  telephone: CONTACT_PHONE_E164,
  contactPoint: [
    {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: CONTACT_EMAIL,
      telephone: CONTACT_PHONE_E164,
      areaServed: 'CL',
      availableLanguage: ['es'],
    },
  ],
};

const WEBSITE_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'Rifex',
  url: SITE_URL,
};

export const HERO_TITLE = 'Tecnología que trabaja para tu negocio.';
export const HERO_LEAD = 'Inteligencia artificial, automatización y herramientas digitales para hacer crecer tu empresa.';

// Cada área: ancla (#id), entrada del directorio (`pitch` y `products` o los
// títulos de sus ítems visibles) e ítems con estado real y acciones hacia
// rutas que ya existen. `devOnly` se omite fuera de DEV. `tone` define el
// fondo de su sección.
export const AREAS = [
  {
    id: 'recaudacion',
    tone: 'light',
    pitch: 'Recibe aportes, vende entradas con QR y gestiona cupos para tus actividades.',
    title: 'Recaudación y eventos',
    items: [
      {
        key: 'colectas',
        module: 'campanas',
        title: 'Colectas',
        status: 'Disponible',
        text: 'Campañas de recaudación con meta. Los aportes llegan mediante tu proveedor de pagos conectado.',
        actions: [
          { label: 'Crear colecta', href: '/crear-colecta', primary: true },
          { label: 'Cómo funcionan', href: '/campanas' },
        ],
      },
      {
        key: 'eventos',
        module: 'eventos',
        title: 'Eventos',
        status: 'Disponible',
        text: 'Publica tu evento y vende entradas digitales con código QR.',
        features: [
          { title: 'Control de acceso' },
          { title: 'Reportes' },
        ],
        actions: [
          { label: 'Ver eventos', href: '/eventos', primary: true },
          { label: 'Crear evento', href: '/crear-evento' },
        ],
      },
      {
        key: 'inscripciones',
        module: 'inscripciones',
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
    tone: 'soft',
    pitch: 'Mide el interés real de tu público antes de invertir.',
    title: 'Inteligencia comercial',
    items: [
      {
        key: 'medidor-qr',
        module: 'medidor-qr',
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
    tone: 'ink',
    products: 'Asistente de IA · Funciona con Warp',
    pitch: 'Atiende a los visitantes de tu sitio con la información que tu negocio autoriza.',
    title: 'Asistente IA',
    lead: 'Un asistente de inteligencia artificial para el sitio web de tu negocio. Funciona con Warp.',
    items: [
      {
        key: 'warp-conversacional',
        title: 'Asistente de IA',
        status: 'Plugin gratis · IA prepago',
        href: '/warp-conversacional',
        bullets: [
          'Responde solo con la información que tu negocio autoriza.',
          'Orienta a cada visitante hacia la página, el producto o el servicio correcto.',
          'Lleva a tus formularios de contacto, cotización o inscripción.',
          'WordPress: plugin gratis. Otros sitios: instalación asistida por $29.990 CLP en un pago único. La IA se paga con saldo prepago.',
        ],
        actions: [
          { label: 'Ver el asistente', href: '/warp-conversacional', primary: true },
          { label: 'Ver cómo instalarlo', href: '/warp-conversacional#solicitar' },
        ],
      },
    ],
  },
  {
    id: 'integraciones',
    tone: 'light',
    pitch: 'Plugins e integraciones para llevar Rifex a tu propio sitio.',
    title: 'WordPress e integraciones',
    items: [
      {
        key: 'warprent',
        wide: true,
        title: 'Warp Rent: sitio completo para rent a car',
        status: 'Nuevo · Tema + plugins',
        statusTone: 'accent',
        text: 'Tema de WordPress para arriendo de vehículos con catálogo, buscador por fechas, reservas y cuenta del cliente. Se integra con Contratos Universales y trae la guía de IA gratis, sin consumo de tokens.',
        available: 'Tema Warp Rent · Warp Rent Core · Contratos Universales · Guía de IA',
        actions: [
          { label: 'Ver Warp Rent', href: '/warp-rent', primary: true },
          { label: 'Ver la demo en vivo', href: '/warp-rent#demo' },
        ],
      },
      {
        key: 'wordpress',
        title: 'Asistente de IA para WordPress',
        status: 'Plugin gratuito',
        text: 'Responde preguntas sobre tu negocio y tus productos en WordPress o WooCommerce, y lleva al cliente al WhatsApp de tu equipo.',
        actions: [
          { label: 'Instalar en WordPress', href: '/wordpress#instalacion', primary: true },
          { label: 'Ver el plugin', href: '/wordpress' },
        ],
      },
      {
        key: 'contratos',
        title: 'Gestión de contratos y arriendos',
        status: 'US$12,90 al año',
        statusTone: 'accent',
        text: 'Crea y firma contratos desde WordPress. Gestiona la flota, las mantenciones y los resultados por tipo de arriendo.',
        available: 'Arriendo de vehículos',
        actions: [
          { label: 'Descargar plugin para WordPress', href: '/contratos#descarga', primary: true },
        ],
      },
      {
        key: 'embebidos',
        title: 'Otros sitios web',
        status: 'Instalación asistida',
        text: 'El Asistente de IA se instala en sitios Next.js, PHP y otras plataformas con instalación asistida por $29.990 CLP en un pago único; la IA se paga con saldo prepago. Los widgets de eventos y colectas para otros sitios todavía no están disponibles.',
        // Con Eventos y Campañas ocultos no se anuncian sus widgets.
        textHidden: 'El Asistente de IA se instala en sitios Next.js, PHP y otras plataformas con instalación asistida por $29.990 CLP en un pago único; la IA se paga con saldo prepago.',
        actions: [
          { label: 'Ver compatibilidad', href: '/warp-conversacional' },
        ],
      },
    ],
  },
];

// Desarrollo a medida: el número de WhatsApp vive en una sola constante (src/lib/contactoAMedida.js).
import { WHATSAPP_URL } from '@/lib/contactoAMedida';

// MÓDULOS ANTERIORES (2026-12-27): los ítems con `module` siguen el
// interruptor central (src/lib/moduleVisibility.js); un área sin ítems
// visibles desaparece (y su ancla del menú, ver Layout). `visible` se puede
// inyectar en pruebas.
export function visibleAreas(dev, visible = isModuleVisible) {
  const legacyOff = !visible('eventos') && !visible('campanas');
  return AREAS
    .map((a) => ({
      ...a,
      items: a.items
        .filter((it) => (dev || !it.devOnly) && (!it.module || visible(it.module)))
        .map((it) => (legacyOff && it.textHidden ? { ...it, text: it.textHidden } : it)),
    }))
    .filter((a) => a.items.length > 0);
}

function Arrow() {
  return <span aria-hidden="true" className={styles.arrow}>→</span>;
}

function Check() {
  return (
    <svg className={styles.check} viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
      <path d="M5 10.5l3.2 3.2L15 6.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Actions({ actions, onInk = false }) {
  return (
    <div className={styles.actions}>
      {actions.map((ac) => (
        <Link
          key={ac.href + ac.label}
          href={ac.href}
          className={ac.primary ? (onInk ? styles.btnLight : styles.btnInk) : (onInk ? styles.linkLight : styles.linkInk)}
        >
          {ac.label} {!ac.primary && <Arrow />}
        </Link>
      ))}
    </div>
  );
}

// Producto dentro de un área: nombre, estado, descripción, funciones y
// acciones al pie (alineadas entre productos de la misma fila).
function ProductTile({ item }) {
  return (
    <article className={item.wide ? `${styles.tile} ${styles.tileWide}` : styles.tile}>
      <div className={styles.tileHead}>
        <span className={item.statusTone === 'accent' ? `${styles.status} ${styles.statusAccent}` : styles.status}>{item.status}</span>
        <h3 className={styles.tileTitle}>{item.title}</h3>
      </div>
      <p className={styles.tileText}>{item.text}</p>
      {item.available && <p className={styles.tileMeta}><strong>Disponible:</strong> {item.available}</p>}
      {item.features && (
        <ul className={styles.tags} aria-label={`Funciones de ${item.title}`}>
          {item.features.map((f) => <li key={f.title}>{f.title}</li>)}
        </ul>
      )}
      <Actions actions={item.actions} />
    </article>
  );
}

// Vista del asistente: reproduce el widget real (encabezado «Asistente de
// IA», mismo saludo inicial, campo y botón «Enviar») con una conversación
// rotulada como ejemplo.
function AssistantPreview() {
  return (
    <figure className={styles.chatFigure}>
      <div className={styles.chat} role="img" aria-label="Vista del Asistente de IA en un sitio web, con una conversación de ejemplo">
        <div className={styles.chatBar}>
          <span>Asistente de IA</span>
          <span aria-hidden="true">×</span>
        </div>
        <div className={styles.chatBody}>
          <p className={styles.msgBot}>¡Hola! Soy el asistente de IA. ¿En qué puedo ayudarte?</p>
          <p className={styles.msgUser}>¿Hacen despachos a regiones?</p>
          <p className={styles.msgBot}>
            Sí. En esta página están los plazos y costos por región:
            <span className={styles.msgLink}>Despachos y entregas →</span>
          </p>
        </div>
        <div className={styles.chatInput}>
          <span>Escribe tu consulta...</span>
          <span className={styles.chatSend}>Enviar</span>
        </div>
      </div>
      <figcaption className={styles.chatCaption}>Conversación de ejemplo</figcaption>
    </figure>
  );
}

function AreaSection({ area }) {
  if (area.tone === 'ink') {
    const item = area.items[0];
    return (
      <section id={area.id} className={`${styles.area} ${styles.areaInk}`} aria-labelledby={`${area.id}-title`}>
        <div className={`${styles.wrap} ${styles.showcase}`}>
          <div className={styles.showcaseText}>
            <span className={styles.statusOnInk}>{item.status}</span>
            <h2 id={`${area.id}-title`} className={styles.areaTitle}>{area.title}</h2>
            <p className={styles.showcaseLead}>{area.lead}</p>
            <ul className={styles.benefits}>
              {item.bullets.map((b) => <li key={b}><Check />{b}</li>)}
            </ul>
            <Actions actions={item.actions} onInk />
          </div>
          <AssistantPreview />
        </div>
      </section>
    );
  }
  const cols = Math.min(Math.max(area.items.length + (area.note ? 1 : 0), 2), 3);
  return (
    <section id={area.id} className={`${styles.area} ${area.tone === 'soft' ? styles.areaSoft : ''}`} aria-labelledby={`${area.id}-title`}>
      <div className={styles.wrap}>
        <h2 id={`${area.id}-title`} className={styles.areaTitle}>{area.title}</h2>
        <div className={styles.tiles} style={{ '--cols': cols }}>
          {area.items.map((it) => <ProductTile key={it.key} item={it} />)}
          {area.note && (
            <aside className={styles.tileNote}>
              <p>{area.note}</p>
            </aside>
          )}
        </div>
      </div>
    </section>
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

      {/* PRIMERA PANTALLA — ancho completo, azul tinta. */}
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={styles.wrap}>
          <h1 id="home-title" className={styles.title}>
            <span className={styles.titleLine}>Tecnología que trabaja</span>{' '}
            <span className={styles.titleLine}>para tu negocio<span className={styles.titleDot}>.</span></span>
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

      {areas.map((a) => <AreaSection key={a.id} area={a} />)}

      {/* DESARROLLO A MEDIDA — banda azul tinta a todo el ancho. */}
      <section id="a-medida" className={styles.custom} aria-labelledby="a-medida-title">
        <div className={`${styles.wrap} ${styles.customInner}`}>
          <div>
            <h2 id="a-medida-title" className={styles.customTitle}>Desarrollamos software a medida</h2>
            <p className={styles.customText}>Creamos sitios en WordPress, aplicaciones web en JavaScript, plugins e integraciones para tu negocio.</p>
          </div>
          <a href={WHATSAPP_URL} className={styles.btnPrimary} target="_blank" rel="noopener noreferrer">Cuéntanos tu proyecto por WhatsApp</a>
        </div>
      </section>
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
      title="Rifex — Tecnología que trabaja para tu negocio."
      description="Inteligencia artificial, automatización y herramientas digitales para hacer crecer tu empresa."
      canonicalPath="/"
      headerVariant="editorial"
    >
      {page}
    </Layout>
  );
};
