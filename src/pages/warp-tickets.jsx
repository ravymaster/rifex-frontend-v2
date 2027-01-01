// src/pages/warp-tickets.jsx
// WARP TICKETS — página pública (2027-01-01, preparada en DEV). Plugin GRATIS para WordPress + WooCommerce:
// eventos, funciones, tipos de entrada, compra, entradas con QR en PDF por correo y control de acceso.
// Warp Tickets Pro (finanzas, artistas, salas, operadores, informes) se presenta SIN venta ni descarga: falta su
// producto de licencia en Warp License (decisión de Rodrigo). Solo lo probado (54/54 gratis, 47/47 Pro), sin precios
// inventados. Descarga verificada por SHA-256 desde Storage (src/lib/warpTicketsDownloads.js). Capturas del
// laboratorio «Teatro Demo» con datos ficticios: public/images/warp-tickets/.
import Link from 'next/link';
import Image from 'next/image';
import Layout from '@/components/Layout';
import { ProductPage, ProductHero, ProductFeatureGrid, ProductSteps, ProductFaq } from '@/components/product/ProductSections';
import { WHATSAPP_NUMBER } from '@/lib/contactoOficial';
import { TICKETS_DOWNLOADS, PRO_VERSION, ticketsDownloadUrl } from '@/lib/warpTicketsDownloads';
import landing from '@/styles/productLanding.module.css';
import styles from '@/styles/warpRent.module.css';
import ticketStyles from '@/styles/warpTickets.module.css';

const ACCENT = '#2e1065';

export const PAGE_TITLE = 'Warp Tickets: venta de entradas con QR en WordPress, gratis | Rifex';
export const PAGE_DESCRIPTION = 'Plugin gratis para vender entradas con WooCommerce: funciones, tipos de entrada, entradas con QR en PDF por correo y control de acceso desde el celular. Sin comisión por entrada.';
export const CANONICAL_PATH = '/warp-tickets';

export const WHATSAPP_MESSAGE = 'Hola, vi Warp Tickets en Rifex y quiero vender entradas en mi sitio.';
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

export const SHOTS = [
  { key: 'cartelera', image: '/images/warp-tickets/cartelera.webp', alt: 'Cartelera de eventos de un teatro de demostración', title: 'Cartelera', desc: 'Tus eventos con afiche, fecha, precio desde y buscador.' },
  { key: 'entrada', image: '/images/warp-tickets/entrada-pdf.webp', alt: 'Entrada en PDF con código QR y número impreso', title: 'Entrada en PDF', desc: 'Llega por correo apenas se confirma el pago, con QR y número impreso.' },
  { key: 'acceso', image: '/images/warp-tickets/control-acceso.webp', alt: 'Pantalla de control de acceso con una entrada válida', title: 'Control de acceso', desc: 'Lee el QR con el celular o escribe el número. Un solo ingreso por entrada.' },
];

export const FEATURES = [
  { icon: '🎭', title: 'Eventos y funciones', desc: 'Un evento con varias fechas; tipos de entrada (General, Platea…) con precio y cupo por función. Precio 0 = entrada gratuita.' },
  { icon: '🛒', title: 'Compra con WooCommerce', desc: 'Carrito, pago y correos de tu tienda. Compatible con HPOS y con el carrito y pago por bloques.' },
  { icon: '🎟️', title: 'Entradas con QR', desc: 'Se emiten solo con el pago confirmado. PDF por correo y página «Mis entradas» para el comprador.' },
  { icon: '📱', title: 'Control de acceso', desc: 'Escáner desde el celular, o el número impreso. La segunda lectura de la misma entrada se rechaza.' },
  { icon: '🚫', title: 'Sin sobreventa', desc: 'El cupo se respeta aunque muchos compren a la vez. Reembolsos y cancelaciones anulan las entradas.' },
  { icon: '💸', title: 'Sin comisión por entrada', desc: 'El dinero llega directo a tu medio de pago. Rifex no intermedia ni cobra por entrada.' },
];

export const PRO_FEATURES = [
  { icon: '📊', title: 'Finanzas por espectáculo', desc: 'Ingresos por entradas, gastos, honorarios y comisiones, resultado y pendientes de pago.' },
  { icon: '🎤', title: 'Artistas, proveedores y salas', desc: 'Personas y recintos vinculados a cada evento, con historial.' },
  { icon: '🧑‍💼', title: 'Operadores por evento', desc: 'Cada operador de acceso valida solo el evento que le asignas.' },
  { icon: '📁', title: 'Informes y auditoría', desc: 'Excel y CSV sin datos personales del comprador, conciliación con lo pagado y registro de cambios.' },
];

export const INSTALL_STEPS = [
  { title: 'Activa WooCommerce', desc: 'Warp Tickets usa el carrito, el pago, los pedidos y los correos de WooCommerce.' },
  { title: 'Sube el plugin', desc: 'Plugins › Añadir nuevo › Subir plugin, elige el ZIP de Warp Tickets, «Instalar ahora» y «Activar».' },
  { title: 'Sigue el asistente', desc: 'Logo y colores, páginas (cartelera, mis entradas, control de acceso), medio de pago y primer evento.' },
  { title: 'Crea tu evento', desc: 'Funciones, tipos de entrada, precio y cupo. Publica y comparte la cartelera.' },
  { title: 'Controla el acceso', desc: 'El día del evento abre «Control de acceso» en el celular con un usuario operador.' },
];

export const REQUIREMENTS = [
  'WordPress 6.3 o superior.',
  'PHP 7.4 o superior.',
  'WooCommerce activo, con el medio de pago que ya usas.',
  'Una cuenta de correo para el envío de las entradas (Gmail, Outlook, correo de tu dominio u otra).',
];

export const FAQ = [
  { q: '¿Cuánto cuesta?', a: 'Warp Tickets es gratis. No hay comisión por entrada: cobras con tu propio medio de pago de WooCommerce.' },
  { q: '¿Cuándo se emiten las entradas?', a: 'Cuando el pedido queda pagado. Un pedido en espera no emite entradas; un reembolso o una cancelación las anula.' },
  { q: '¿Y si alguien comparte su QR?', a: 'Cada entrada sirve para un solo ingreso: la segunda lectura muestra «Esta entrada ya fue usada».' },
  { q: '¿Puedo actualizar sin perder nada?', a: 'Sí. Sube el ZIP nuevo y elige «Reemplazar el actual con el subido». Se conservan eventos, entradas, pedidos y ajustes.' },
  { q: '¿Qué agrega Warp Tickets Pro?', a: 'Finanzas por espectáculo, artistas, proveedores, salas, operadores por evento, informes y auditoría. Se activa con una licencia Warp, que todavía no está a la venta.' },
  { q: '¿Rifex guarda mis ventas?', a: 'No. Eventos, entradas, pedidos y compradores quedan en tu WordPress.' },
];

export default function WarpTicketsLanding() {
  const free = TICKETS_DOWNLOADS[0];
  return (
    <Layout title={PAGE_TITLE} description={PAGE_DESCRIPTION} canonicalPath={CANONICAL_PATH}>
      <ProductPage accent={ACCENT}>
        <ProductHero
          eyebrow="RIFEX · PLUGIN PARA WORDPRESS"
          title="Warp Tickets: vende entradas desde tu propio sitio"
          subtitle="Plugin gratis para WordPress con WooCommerce. Publicas tus funciones, cobras con tu medio de pago y tus clientes reciben su entrada con QR por correo."
          primaryCta={{ label: 'Descargar gratis', href: '#descarga' }}
          secondaryCta={{ label: 'Ver cómo funciona', href: '#como-se-ve' }}
          chips={[
            { value: 'Gratis', label: 'Plugin Warp Tickets' },
            { value: '0 %', label: 'Comisión por entrada' },
            { value: '1 ingreso', label: 'Por cada QR' },
          ]}
        />

        <section id="como-se-ve" className={landing.section} aria-labelledby="como-se-ve-title">
          <div className={landing.sectionHead}>
            <h2 id="como-se-ve-title" className={landing.sectionTitle}>Cómo se ve</h2>
            <p className={landing.sectionSubtitle}>Capturas de un sitio de demostración con datos ficticios.</p>
          </div>
          <div className={ticketStyles.shots} data-testid="warp-tickets-capturas">
            {SHOTS.map((s) => (
              <article key={s.key} className={styles.demoCard}>
                <div className={`${styles.demoMedia} ${ticketStyles.shotMedia}`}>
                  <Image src={s.image} alt={s.alt} fill sizes="(max-width: 860px) 100vw, 380px" className={ticketStyles.shotImg} />
                </div>
                <div className={styles.demoBody}>
                  <h3 className={styles.demoName}>{s.title}</h3>
                  <p className={styles.demoDesc}>{s.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <ProductFeatureGrid title="Qué hace" subtitle="Todo con WooCommerce, en tu WordPress." items={FEATURES} columns={3} />

        <section id="descarga" className={landing.section} aria-labelledby="descarga-title" data-testid="warp-tickets-descarga">
          <div className={landing.sectionHead}>
            <h2 id="descarga-title" className={landing.sectionTitle}>Descarga</h2>
            <p className={landing.sectionSubtitle}>Gratis. Activa WooCommerce antes de subir el plugin.</p>
          </div>
          <div className={styles.downloads}>
            <div className={styles.downloadCard}>
              <p className={styles.downloadTitle}>{free.title} <span>· versión {free.version} · {Math.round(free.size / 1024)} KB</span></p>
              <p className={styles.downloadWhere}>{free.where}</p>
              <a href={ticketsDownloadUrl(free.file)} className={landing.btnPrimary} download={free.file}>Descargar ZIP</a>
              <p className={styles.downloadSha}>SHA-256: <code>{free.sha256}</code></p>
            </div>
            <div className={styles.downloadCard} data-testid="warp-tickets-pro-estado">
              <p className={styles.downloadTitle}>Warp Tickets Pro <span>· versión {PRO_VERSION} · próximamente</span></p>
              <p className={styles.downloadWhere}>Se activa con una licencia Warp, que todavía no está a la venta.</p>
              <Link href="/documentacion/warp-tickets-pro" className={landing.btnSecondary}>Ver la guía de Pro</Link>
            </div>
          </div>
        </section>

        <ProductFeatureGrid title="Warp Tickets Pro (próximamente)" subtitle="Para administrar el negocio detrás de cada función. Se instala junto al plugin gratuito." items={PRO_FEATURES} columns={2} />

        <div id="instalacion" />
        <ProductSteps title="Instalación" subtitle="En la administración de tu WordPress." steps={INSTALL_STEPS} />

        <section id="requisitos" className={landing.section} aria-labelledby="requisitos-title">
          <div className={landing.sectionHead}>
            <h2 id="requisitos-title" className={landing.sectionTitle}>Requisitos</h2>
          </div>
          <ul className={styles.checkList}>{REQUIREMENTS.map((t) => <li key={t}>{t}</li>)}</ul>
          <p className={landing.sectionSubtitle}><Link href="/documentacion/warp-tickets">Guía completa de Warp Tickets</Link></p>
        </section>

        <ProductFaq title="Preguntas frecuentes" items={FAQ} />

        <section id="solicitar" className={`${landing.section} ${styles.cta}`} aria-labelledby="solicitar-title">
          <h2 id="solicitar-title" className={landing.sectionTitle}>¿Tienes un teatro, una productora o un evento?</h2>
          <p className={landing.sectionSubtitle}>¿Prefieres que te lo dejemos funcionando? Escríbenos.</p>
          <div className={styles.demoActions} style={{ justifyContent: 'center' }}>
            <a href={WHATSAPP_URL} className={landing.btnPrimary} target="_blank" rel="noopener noreferrer">Hablar por WhatsApp</a>
            <Link href="/documentacion/warp-tickets" className={landing.btnSecondary}>Leer la guía</Link>
          </div>
        </section>
      </ProductPage>
    </Layout>
  );
}
