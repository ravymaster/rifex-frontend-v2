// src/pages/warp-rent.jsx
// WARP RENT — página pública (2026-12-25; 2026-12-28: GRATIS y multisector, Vehículos y Maquinaria).
// Tres piezas sobre WordPress + WooCommerce: tema Warp Rent, plugin Warp Rent Core (viene con el tema)
// y Contratos Universales (plugin aparte, se descarga en /contratos). La IA viene en modo guía:
// responde con el motor de Warp sin llamar al modelo (0 tokens); el saldo prepago es opcional.
// PSCG: PUBLIC_INDEXABLE (2026-12-28). Tema y core GRATIS (core 0.2.15+: Vehículos y Maquinaria sin licencia). El único
// pago es Contratos Universales (complemento opcional, src/lib/licenciaWarp.js). Descargas desde Storage vía
// src/lib/warpRentDownloads.js; Contratos baja de su canal en /contratos. Demos (2027-01-01): AndesRent
// (vehículos) y ProMaq Rental (maquinaria), tarjetas con foto y la misma importancia; los demás rubros
// van como «Próximamente». Fotos: public/images/warp-rent/ (catálogo de la demo y foto de Rodrigo).
import Link from 'next/link';
import Image from 'next/image';
import Layout from '@/components/Layout';
import { ProductPage, ProductHero, ProductFeatureGrid, ProductSteps, ProductFaq } from '@/components/product/ProductSections';
import { WHATSAPP_NUMBER } from '@/lib/contactoOficial';
import { LICENCIA } from '@/lib/licenciaWarp';
import { DOWNLOADS, downloadUrl } from '@/lib/warpRentDownloads';
import landing from '@/styles/productLanding.module.css';
import styles from '@/styles/warpRent.module.css';

const ACCENT = '#0f1b3d';

export const PAGE_TITLE = 'Warp Rent: tema gratis para negocios de arriendo en WordPress | Rifex';
export const PAGE_DESCRIPTION = 'Tema y motor de reservas gratis para WordPress y WooCommerce: arriendo de vehículos y de maquinaria, con catálogo, reservas por fechas y guía de IA sin consumo de tokens.';
export const CANONICAL_PATH = '/warp-rent';
export const DEMO_URL = 'https://planar-antiquewhite-cassowary-94.hostingersite.com/';
export const DEMO_MAQ_URL = 'https://bustling-forestgreen-emu-65.hostingersite.com/';

// Demos operativas con la misma importancia visual (mismo componente y tamaño).
export const DEMOS = [
  {
    key: 'andesrent',
    name: 'AndesRent',
    rubro: 'Arriendo de vehículos',
    desc: 'Autos y camionetas para la montaña: busca fechas, revisa el catálogo, reserva y abre el asistente de IA.',
    url: DEMO_URL,
    image: '/images/warp-rent/demo-andesrent.webp',
    alt: 'Jeep en la montaña, foto del catálogo de la demo AndesRent',
  },
  {
    key: 'promaq',
    name: 'ProMaq Rental',
    rubro: 'Arriendo de maquinaria',
    desc: 'Maquinaria para obras con tarifa por hora, día o jornada: revisa los equipos, elige fechas y reserva.',
    url: DEMO_MAQ_URL,
    image: '/images/warp-rent/demo-promaq.webp',
    alt: 'Galpón con camiones y maquinaria pesada junto a un escritorio de gestión',
  },
];

export const SOON_SECTORS = ['Herramientas', 'Alojamientos', 'Eventos', 'Bodegas'];

export const WHATSAPP_MESSAGE = 'Hola, vi Warp Rent en Rifex y quiero el sitio para mi negocio de arriendo.';
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

export const PIECES = [
  { icon: '🎨', title: 'Tema Warp Rent · gratis', desc: 'El sitio público: inicio con buscador de fechas, catálogo por categoría, reservar, cuenta del cliente, WhatsApp y redes sociales.' },
  { icon: '⚙️', title: 'Warp Rent Core · gratis', desc: 'El motor de reservas: tarifas por día, hora o jornada, disponibilidad por fechas, extras, oficinas, correo SMTP en 3 pasos y contenido inicial en un clic.' },
  { icon: '📝', title: 'Contratos Universales · opcional', desc: `Complemento de pago (${LICENCIA.precio} ${LICENCIA.periodo}). Contratos con firma y PDF, entregas, devoluciones, mantención y finanzas.` },
];

export const SECTORS = [
  { icon: '🚗', title: 'Arriendo de vehículos', desc: 'Autos, camionetas y vans con patente, tarifa por día, oficinas de retiro y devolución.' },
  { icon: '🚜', title: 'Arriendo de maquinaria', desc: 'Excavadoras, generadores y equipos con código interno, tarifa por hora, jornada o día, y operador incluido si lo ofreces.' },
];

export const FEATURES = [
  { icon: '📅', title: 'Reservas por fechas', desc: 'Solo se ofrece lo que está libre en el rango elegido; descuenta reservas y unidades en mantención.' },
  { icon: '💲', title: 'Tarifas por día, hora o jornada', desc: 'Descuentos por duración, extras por día o por arriendo y el total final antes de pagar.' },
  { icon: '👤', title: 'Mi cuenta del cliente', desc: 'El cliente ve sus arriendos, fechas y estado de pago; con Contratos, también su contrato y la entrega.' },
  { icon: '✍️', title: 'Contrato desde la reserva', desc: 'Con Contratos Universales, la reserva pasa a un contrato con firma, folio y PDF, sin volver a escribir los datos.' },
  { icon: '🔄', title: 'Sin cargar dos veces', desc: 'Tus productos de WooCommerce son tu catálogo; Contratos los toma como flota o equipos.' },
  { icon: '✉️', title: 'Correo en 3 pasos', desc: 'Gmail, Outlook, correo de dominio u otro: eliges, pegas la clave de aplicación y pruebas. Todos los plugins usan esa cuenta.' },
];

export const AI_POINTS = [
  { icon: '🧭', title: 'Modo guía gratis', desc: 'La IA escanea tu sitio y arma una guía. Responde con el motor de Warp, sin pasar por el modelo: 0 tokens.' },
  { icon: '💬', title: 'Atiende a tus clientes', desc: 'Contesta dudas del catálogo, requisitos y reservas, y deriva al WhatsApp de tu equipo.' },
  { icon: '⚡', title: 'Más IA si la necesitas', desc: 'Si quieres respuestas del modelo, recargas saldo prepago. Sin suscripción obligatoria.' },
];

export const INSTALL_STEPS = [
  { title: 'Instala WooCommerce', desc: 'Plugins › Añadir nuevo › WooCommerce. Si falta, Warp Rent Core muestra el botón «Instalar WooCommerce (1 clic)».' },
  { title: 'Sube el tema y el core', desc: 'Activa el tema Warp Rent y el plugin Warp Rent Core: crean solos las páginas, los menús y artículos de ejemplo.' },
  { title: 'Elige tu rubro', desc: 'En el menú Warp Rent, «Rubro de tu negocio»: Vehículos o Maquinaria. Los textos del sitio se adaptan solos.' },
  { title: 'Configura el correo', desc: 'WooCommerce › Correo (SMTP): asistente de 3 pasos con enlaces directos para Gmail, Outlook, Hostinger y Yahoo.' },
  { title: 'Carga tu catálogo', desc: 'Personaliza colores, WhatsApp y horario, y carga tus vehículos o equipos como productos.' },
  { title: 'Opcional: Contratos Universales', desc: `Si quieres contratos, firma y gestión, descárgalo en Rifex. La licencia (${LICENCIA.precio} ${LICENCIA.periodo}) se compra en Ajustes › Licencias Warp.` },
];

export const REQUIREMENTS = [
  'WordPress 6.0 o superior.',
  'PHP 7.4 o superior.',
  'WooCommerce activo.',
  'Una cuenta de correo para el envío (Gmail, Outlook, correo de tu dominio u otra).',
];

export const FAQ = [
  { q: '¿Qué necesito para usarlo?', a: 'Un WordPress con WooCommerce en tu hosting. Warp Rent trae el diseño, el motor de reservas y el contenido inicial; Contratos Universales es opcional y se agrega desde Rifex.' },
  { q: '¿Para qué rubros sirve?', a: 'Arriendo de vehículos y arriendo de maquinaria. Eliges el rubro en el menú Warp Rent y el sitio usa sus nombres.' },
  { q: '¿La IA consume tokens?', a: 'No en modo guía: responde con el motor de Warp a partir de una guía de tu sitio, sin llamar al modelo. Solo si quieres respuestas del modelo recargas saldo prepago.' },
  { q: '¿Por qué hay que configurar el correo?', a: 'Muchos hostings no envían correos desde WordPress. El asistente de 3 pasos conecta tu cuenta para que salgan las confirmaciones, los contratos y los informes.' },
  { q: '¿Los contratos sirven legalmente?', a: 'Los términos que vienen son de ejemplo. Cada empresa debe revisarlos con su abogado antes de usarlos.' },
  { q: '¿Rifex guarda mis reservas o contratos?', a: 'No. Las reservas, contratos, firmas, fotos y finanzas quedan en tu WordPress.' },
  { q: '¿Cuánto cuesta?', a: 'El tema y el core son gratis. La IA en modo guía tampoco tiene costo; si quieres respuestas del modelo, recargas saldo prepago.' },
  { q: '¿Qué se paga?', a: `Solo Contratos Universales, si lo quieres: ${LICENCIA.precio} ${LICENCIA.periodo}. ${LICENCIA.dondeComprar}` },
];

function DemoCard({ d }) {
  return (
    <article className={styles.demoCard} data-testid={`warp-rent-demo-${d.key}`}>
      <div className={styles.demoMedia}>
        <Image src={d.image} alt={d.alt} fill sizes="(max-width: 860px) 100vw, 560px" className={styles.demoImg} />
        <span className={styles.demoBadge}>Demo en vivo</span>
      </div>
      <div className={styles.demoBody}>
        <p className={styles.demoRubro}>{d.rubro}</p>
        <h3 className={styles.demoName}>{d.name}</h3>
        <p className={styles.demoDesc}>{d.desc}</p>
        <a href={d.url} className={landing.btnPrimary} target="_blank" rel="noopener noreferrer">Ver demo</a>
      </div>
    </article>
  );
}

export default function WarpRentLanding() {
  return (
    <Layout title={PAGE_TITLE} description={PAGE_DESCRIPTION} canonicalPath={CANONICAL_PATH}>
      <ProductPage accent={ACCENT}>
        <ProductHero
          eyebrow="RIFEX · TEMA PARA WORDPRESS"
          title="Warp Rent: tu negocio de arriendo en línea"
          subtitle="Tema y motor de reservas gratis para WordPress. Instalas, eliges tu rubro y tienes sitio con catálogo, reservas por fechas y un asistente de IA que no consume tokens."
          primaryCta={{ label: 'Descargar gratis', href: '#descarga' }}
          secondaryCta={{ label: 'Ver las demos en vivo', href: '#demo' }}
          chips={[
            { value: 'Gratis', label: 'Tema y core' },
            { value: '2 rubros', label: 'Vehículos y Maquinaria' },
            { value: '0 tokens', label: 'Guía de IA incluida' },
          ]}
        />

        <section id="demo" className={landing.section} aria-labelledby="demo-title">
          <div className={landing.sectionHead}>
            <h2 id="demo-title" className={landing.sectionTitle}>Míralo funcionando</h2>
            <p className={landing.sectionSubtitle}>Dos sitios de demostración con datos de ejemplo, uno por rubro.</p>
          </div>
          <div className={styles.demoGrid} data-testid="warp-rent-demo">
            {DEMOS.map((d) => <DemoCard key={d.key} d={d} />)}
          </div>
          <div className={styles.soonRow}>
            <span className={styles.soonLabel}>Otros rubros:</span>
            {SOON_SECTORS.map((t) => <span key={t} className={styles.soonChip}>{t} · Próximamente</span>)}
          </div>
          <div className={styles.demoActions}>
            <a href={WHATSAPP_URL} className={landing.btnSecondary} target="_blank" rel="noopener noreferrer">Lo quiero para mi negocio</a>
          </div>
        </section>

        <section id="descarga" className={landing.section} aria-labelledby="descarga-title" data-testid="warp-rent-descarga">
          <div className={landing.sectionHead}>
            <h2 id="descarga-title" className={landing.sectionTitle}>Descarga</h2>
            <p className={landing.sectionSubtitle}>Gratis. Instala primero WooCommerce, luego el tema y el core. Contratos Universales es opcional y se descarga aparte.</p>
          </div>
          <div className={styles.downloads}>
            {DOWNLOADS.map((d) => (
              <div key={d.file} className={styles.downloadCard}>
                <p className={styles.downloadTitle}>{d.title} <span>· versión {d.version} · {Math.round(d.size / 1024)} KB</span></p>
                <p className={styles.downloadWhere}>{d.where}</p>
                <a href={downloadUrl(d.file)} className={landing.btnPrimary} download={d.file}>Descargar ZIP</a>
                <p className={styles.downloadSha}>SHA-256: <code>{d.sha256}</code></p>
              </div>
            ))}
            <div className={styles.downloadCard}>
              <p className={styles.downloadTitle}>Contratos Universales <span>· opcional · {LICENCIA.precio} {LICENCIA.periodo}</span></p>
              <p className={styles.downloadWhere}>Plugins › Añadir nuevo › Subir plugin</p>
              <Link href="/contratos#descarga" className={landing.btnSecondary}>Ir a la descarga</Link>
            </div>
          </div>
        </section>

        <section id="precio" className={landing.section} aria-labelledby="precio-title">
          <div className={landing.sectionHead}>
            <h2 id="precio-title" className={landing.sectionTitle}>Precio</h2>
            <p className={landing.sectionSubtitle} data-testid="warp-rent-precio">Tema y core gratis.</p>
          </div>
          <ul className={styles.checkList}>
            <li>Tema Warp Rent y Warp Rent Core: gratis, sin licencia, para Vehículos y Maquinaria.</li>
            <li>Asistente de IA en modo guía: sin costo. Las respuestas del modelo usan saldo prepago, sin mensualidad.</li>
            <li>Contratos Universales (opcional): {LICENCIA.precio} {LICENCIA.periodo}, se compra desde tu WordPress.</li>
          </ul>
        </section>

        <ProductFeatureGrid title="Rubros" subtitle="Un mismo motor. Eliges el rubro y el sitio usa sus nombres." items={SECTORS} columns={2} />

        <div id="incluye" />
        <ProductFeatureGrid title="Qué incluye" subtitle="Listo para tu marca." items={PIECES} columns={3} />

        <ProductFeatureGrid title="Qué hace" items={FEATURES} columns={3} />

        <ProductFeatureGrid title="Asistente de IA en modo guía" subtitle="Viene integrado en el tema." items={AI_POINTS} columns={3} />

        <div id="instalacion" />
        <ProductSteps title="Instalación" subtitle="En la administración de tu WordPress." steps={INSTALL_STEPS} />

        <section id="requisitos" className={landing.section} aria-labelledby="requisitos-title">
          <div className={landing.sectionHead}>
            <h2 id="requisitos-title" className={landing.sectionTitle}>Requisitos</h2>
          </div>
          <ul className={styles.checkList}>{REQUIREMENTS.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>

        <ProductFaq title="Preguntas frecuentes" items={FAQ} />

        <section id="solicitar" className={`${landing.section} ${styles.cta}`} aria-labelledby="solicitar-title">
          <h2 id="solicitar-title" className={landing.sectionTitle}>¿Tienes un negocio de arriendo?</h2>
          <p className={landing.sectionSubtitle} data-testid="warp-rent-disponibilidad">¿Prefieres que te lo dejemos funcionando? Escríbenos.</p>
          <div className={styles.demoActions} style={{ justifyContent: 'center' }}>
            <a href={WHATSAPP_URL} className={landing.btnPrimary} target="_blank" rel="noopener noreferrer">Hablar por WhatsApp</a>
            <Link href="/contratos" className={landing.btnSecondary}>Ver Contratos Universales</Link>
          </div>
        </section>
      </ProductPage>
    </Layout>
  );
}
