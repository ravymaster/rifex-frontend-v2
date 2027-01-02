// src/pages/index.js
// HOME RIFEX 2027 (2026-12-31) — primera pantalla con la foto de fondo de
// Doris (public/images/home/01-hero-rifex.webp; la maqueta JPG fue solo
// referencia) y, debajo, la vitrina de soluciones: Warp Assistant destacado
// y una tarjeta uniforme por producto (PRODUCTS). Los que aún no se venden
// llevan «Próximamente» y no enlazan a nada. Sin directorio ni secciones por
// área: el menú ya lleva a Temas, Plugins, Integraciones y Hosting.
// Si algún módulo anterior se vuelve a encender (moduleVisibility), se
// muestra el directorio por áreas de la versión anterior bajo la misma
// primera pantalla.
//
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
import Image from 'next/image';
import Layout from '@/components/Layout';
import { Arrow, Check, Actions, ProductTile } from '@/components/CatalogTiles';
import styles from '@/styles/index.module.css';
import { SITE_URL } from '@/lib/publicMetadata';
import { CONTACT_EMAIL, CONTACT_PHONE_E164 } from '@/lib/contactoOficial';
import { isDevStage } from '@/lib/environmentPolicy';
import { isModuleVisible, LEGACY_MODULE_KEYS } from '@/lib/moduleVisibility';
import { SLOGAN, CATEGORIES } from '@/lib/rifexCatalog';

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

// NUEVA ETAPA (2026-12-28): slogan de Rodrigo (src/lib/rifexCatalog.js).
export const HERO_TITLE = SLOGAN.title;
export const HERO_LEAD = SLOGAN.lead;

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
          'Lleva a tus formularios de contacto, cotización o reserva.',
          'WordPress: plugin gratis. Otros sitios: integración personalizada desde $150.000 CLP para sitios básicos. La IA se paga con saldo prepago.',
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
        status: 'Integración personalizada',
        text: 'El Asistente de IA se instala en sitios Next.js, PHP y otras plataformas con integración personalizada desde $150.000 CLP para sitios básicos; la IA se paga con saldo prepago. Los widgets de eventos y colectas para otros sitios todavía no están disponibles.',
        // Con Eventos y Campañas ocultos no se anuncian sus widgets.
        textHidden: 'El Asistente de IA se instala en sitios Next.js, PHP y otras plataformas con integración personalizada desde $150.000 CLP para sitios básicos; la IA se paga con saldo prepago.',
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
// Con TODOS los módulos anteriores ocultos (estado nuevo) la portada muestra
// el catálogo nuevo: Temas, Plugins, Asistente de IA, Integraciones y Hosting.
export function newAreas() {
  const asistente = AREAS.find((a) => a.id === 'asistente');
  const [temas, plugins, integraciones, hosting] = ['temas', 'plugins', 'integraciones', 'hosting'].map((id) => CATEGORIES.find((c) => c.id === id));
  return [temas, plugins, { ...asistente, title: 'Asistente de IA' }, integraciones, hosting];
}

export function visibleAreas(dev, visible = isModuleVisible) {
  if (!LEGACY_MODULE_KEYS.some((k) => visible(k))) return newAreas();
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


// VITRINA 2027 — productos de Rifex en el orden aprobado. `href` solo en los
// que tienen página pública; `soon` = Próximamente (sin enlace). Imágenes de
// Doris (ilustraciones generadas para el proyecto, no clientes reales).
export const FEATURED = {
  key: 'warp-assistant',
  name: 'Warp Assistant',
  kicker: 'Producto estrella · Asistente de IA',
  title: 'Incorpora inteligencia artificial a tu negocio.',
  text: 'Un asistente que atiende a los visitantes de tu sitio con la información que tu negocio autoriza y los lleva al producto, al formulario o al WhatsApp correcto.',
  points: ['Plugin gratis para WordPress', 'Instalación asistida en otros sitios', 'IA con saldo prepago: pagas solo lo que usas'],
  image: '/images/home/02-warp-assistant.webp',
  alt: 'Ilustración de un asistente de inteligencia artificial conversando en un sitio web',
  actions: [
    { label: 'Conocer Warp Assistant', href: '/warp-conversacional', primary: true },
    { label: 'Plugin para WordPress', href: '/wordpress' },
  ],
};

export const PRODUCTS = [
  {
    key: 'warp-rent',
    name: 'Warp Rent',
    wide: true,
    text: 'Sistema universal de reservas y arriendos para WordPress: catálogo, disponibilidad por fechas, reservas y cuenta del cliente.',
    image: '/images/home/03-warp-rent.webp',
    alt: 'Collage de rubros de arriendo: vehículos, maquinaria, herramientas, alojamientos, eventos y bodegas',
    rubros: [
      { name: 'Vehículos', ready: true },
      { name: 'Maquinaria', ready: true },
      { name: 'Herramientas' },
      { name: 'Alojamientos' },
      { name: 'Eventos' },
      { name: 'Bodegas' },
    ],
    href: '/warp-rent',
    cta: 'Ver Warp Rent',
  },
  {
    key: 'contratos',
    name: 'Contratos Universales',
    text: 'Mini ERP para tu negocio de arriendo en WordPress: reservas, inventario, contratos con PDF, entregas, devoluciones, mantención y finanzas.',
    image: '/images/home/04-contratos-universales.webp',
    alt: 'Ilustración de contratos y gestión de arriendos',
    href: '/contratos',
    cta: 'Ver Contratos',
  },
  {
    key: 'warp-tickets',
    name: 'Warp Tickets',
    text: 'Venta de entradas, códigos QR, control de acceso y gestión de espectáculos.',
    image: '/images/home/05-warp-tickets.webp',
    alt: 'Ilustración de entradas con código QR y control de acceso',
    soon: true,
  },
  {
    key: 'warp-delivery',
    name: 'Warp Delivery',
    text: 'Gestión de pedidos y despachos.',
    image: '/images/home/06-warp-delivery.webp',
    alt: 'Ilustración de gestión de pedidos y despachos',
    soon: true,
  },
  {
    key: 'warp-agenda',
    name: 'Warp Agenda',
    text: 'Agendamiento de horas, citas y servicios.',
    image: '/images/home/07-warp-agenda.webp',
    alt: 'Ilustración de agendamiento de citas y servicios',
    soon: true,
  },
];

const CARD_SIZES = '(max-width: 720px) 100vw, (max-width: 1023px) 50vw, 400px';

function ProductCard({ p }) {
  const body = (
    <>
      <div className={styles.pcMedia}>
        <Image src={p.image} alt={p.alt} fill sizes={p.wide ? '(max-width: 720px) 100vw, (max-width: 1023px) 100vw, 800px' : CARD_SIZES} className={styles.pcImg} />
        {p.soon && <span className={styles.pcSoon}>Próximamente</span>}
      </div>
      <div className={styles.pcBody}>
        <h3 className={styles.pcName}>{p.name}</h3>
        <p className={styles.pcText}>{p.text}</p>
        {p.rubros && (
          <ul className={styles.pcRubros} aria-label="Rubros de Warp Rent">
            {p.rubros.map((r) => (
              <li key={r.name} className={r.ready ? styles.rubroReady : styles.rubroSoon}>
                {r.name}{!r.ready && <span className={styles.srOnly}> (próximamente)</span>}
              </li>
            ))}
          </ul>
        )}
        {p.rubros && <p className={styles.pcLegend}><span className={styles.dotReady} aria-hidden="true" /> Disponible <span className={styles.dotSoon} aria-hidden="true" /> Próximamente</p>}
        {p.href ? <span className={styles.pcCta}>{p.cta} <Arrow /></span> : <span className={styles.pcCtaSoon}>En desarrollo</span>}
      </div>
    </>
  );
  const cls = `${styles.pc} ${p.wide ? styles.pcWide : ''} ${p.soon ? styles.pcIsSoon : ''}`;
  return p.href
    ? <Link href={p.href} className={cls}>{body}</Link>
    : <article className={cls}>{body}</article>;
}

function ProductShowcase() {
  const f = FEATURED;
  return (
    <section id="productos" className={styles.showroom} aria-labelledby="productos-title">
      <div className={styles.wrap}>
        <h2 id="productos-title" className={styles.showTitle}>Nuestras soluciones</h2>
        <article className={styles.star}>
          <div className={styles.starMedia}>
            <Image src={f.image} alt={f.alt} fill sizes="(max-width: 1023px) 100vw, 600px" className={styles.pcImg} />
          </div>
          <div className={styles.starBody}>
            <span className={styles.starKicker}>{f.kicker}</span>
            <h3 className={styles.starName}>{f.name}</h3>
            <p className={styles.starTitle}>{f.title}</p>
            <p className={styles.starText}>{f.text}</p>
            <ul className={styles.starPoints}>
              {f.points.map((pt) => <li key={pt}><Check />{pt}</li>)}
            </ul>
            <div className={styles.starActions}>
              {f.actions.map((a) => (
                <Link key={a.href} href={a.href} className={a.primary ? styles.btnPrimary : styles.btnGhost}>{a.label}</Link>
              ))}
            </div>
          </div>
        </article>
        <div className={styles.pcGrid}>
          {PRODUCTS.map((p) => <ProductCard key={p.key} p={p} />)}
        </div>
      </div>
    </section>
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
        <div className={styles.areaHead}>
          <div>
            <h2 id={`${area.id}-title`} className={styles.areaTitle}>{area.title}</h2>
            {area.lead && <p className={styles.areaLead}>{area.lead}</p>}
          </div>
          {area.href && <Link href={area.href} className={styles.linkInk}>Ver {area.title.toLowerCase()} <Arrow /></Link>}
        </div>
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
  const legacy = LEGACY_MODULE_KEYS.some((k) => isModuleVisible(k));
  const areas = legacy ? visibleAreas(dev) : [];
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

      {/* PRIMERA PANTALLA — foto de fondo a todo el ancho (01-hero-rifex.webp). */}
      <section className={`${styles.hero} ${styles.heroPhoto}`} aria-labelledby="home-title">
        <Image src="/images/home/01-hero-rifex.webp" alt="" fill priority sizes="100vw" className={styles.heroBg} />
        <div className={styles.heroShade} aria-hidden="true" />
        <div className={`${styles.wrap} ${styles.heroContent}`}>
          <h1 id="home-title" className={`${styles.title} ${styles.titlePhoto}`}>
            <span className={styles.titleLine}>{SLOGAN.titleLines[0]}</span>{' '}
            <span className={styles.titleLine}>{SLOGAN.titleLines[1]}<span className={styles.titleDot}>.</span></span>
          </h1>
          <p className={`${styles.lead} ${styles.leadPhoto}`}>{HERO_LEAD}</p>
          <p className={styles.signature}>{SLOGAN.signature}</p>
          <div className={`${styles.heroActions} ${styles.heroActionsPhoto}`}>
            <a href={legacy ? '#directorio' : '#productos'} className={styles.btnPrimary}>
              Explorar productos <span aria-hidden="true" className={styles.btnArrow}>↓</span>
            </a>
            <a href={WHATSAPP_URL} className={styles.btnGhost} target="_blank" rel="noopener noreferrer">Cuéntanos tu idea</a>
          </div>
        </div>
      </section>

      {!legacy && <ProductShowcase />}

      {/* DIRECTORIO (solo con módulos anteriores encendidos). */}
      {legacy && (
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
      )}

      {legacy && areas.map((a) => <AreaSection key={a.id} area={a} />)}

      {/* DESARROLLO A MEDIDA — banda azul tinta a todo el ancho. */}
      <section id="a-medida" className={styles.custom} aria-labelledby="a-medida-title">
        <div className={`${styles.wrap} ${styles.customInner}`}>
          <div>
            <h2 id="a-medida-title" className={styles.customTitle}>¿Tienes una idea? La programamos.</h2>
            <p className={styles.customText}>Sitios en WordPress, aplicaciones web, plugins, integraciones, automatizaciones y asistentes de IA a la medida de tu negocio.</p>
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
      title="Rifex — Si lo puedes imaginar, lo podemos programar."
      description="Temas, plugins, inteligencia artificial, automatización y módulos para integrar en tu propia web. Rifex — De tu idea a la realidad."
      canonicalPath="/"
      headerVariant="editorial"
    >
      {page}
    </Layout>
  );
};
