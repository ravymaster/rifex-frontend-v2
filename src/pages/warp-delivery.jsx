// src/pages/warp-delivery.jsx
// WARP DELIVERY — página pública (2027-01-01, solo DEV). Plugin para WordPress + WooCommerce EN DESARROLLO:
// despacho a domicilio, retiro en tienda, zonas y tarifas sobre WooCommerce, estados, avisos y seguimiento.
// Se presenta como «próximamente»: SIN descarga, SIN venta y SIN precio (autorización de Doris: producto en
// laboratorio, sin afirmar disponibilidad comercial). Capturas reales del laboratorio «Tienda Demo» (datos
// ficticios, versión 0.2.0): public/images/warp-delivery/.
import Image from 'next/image';
import Layout from '@/components/Layout';
import { ProductPage, ProductHero, ProductFeatureGrid, ProductFaq } from '@/components/product/ProductSections';
import { WHATSAPP_NUMBER } from '@/lib/contactoOficial';
import landing from '@/styles/productLanding.module.css';
import styles from '@/styles/warpRent.module.css';
import ticketStyles from '@/styles/warpTickets.module.css';

const ACCENT = '#4c1d95';

export const PAGE_TITLE = 'Warp Delivery: despacho y retiro para WooCommerce (próximamente) | Rifex';
export const PAGE_DESCRIPTION = 'Plugin en desarrollo para ordenar los despachos de tu tienda WooCommerce: zonas y tarifas, retiro en tienda, estados de entrega, avisos y seguimiento para el cliente.';
export const CANONICAL_PATH = '/warp-delivery';

export const WHATSAPP_MESSAGE = 'Hola, vi Warp Delivery en Rifex y quiero que me avisen cuando esté disponible.';
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

export const SHOTS = [
  { key: 'resumen', image: '/images/warp-delivery/panel-resumen.webp', alt: 'Panel de Warp Delivery con contadores de entregas por estado', title: 'Panel propio', desc: 'Pendientes, en preparación, en camino y listos para retiro, de un vistazo.' },
  { key: 'asistente', image: '/images/warp-delivery/asistente-despacho.webp', alt: 'Asistente de configuración: zona, comunas y tarifa de despacho', title: 'Asistente de configuración', desc: 'Retiro, zona, comunas y tarifa en tres pasos, sin programar.' },
  { key: 'entregas', image: '/images/warp-delivery/entregas.webp', alt: 'Lista de entregas con estado y botón para el siguiente paso', title: 'Entregas', desc: 'Cada pedido con su estado y el botón del siguiente paso.' },
  { key: 'checkout', image: '/images/warp-delivery/checkout.webp', alt: 'Checkout de WooCommerce con despacho a domicilio y retiro en local', title: 'En tu checkout', desc: 'El cliente elige despacho o retiro en el checkout de WooCommerce.' },
  { key: 'seguimiento', image: '/images/warp-delivery/seguimiento.webp', alt: 'Página de seguimiento con la línea de tiempo del pedido', title: 'Seguimiento', desc: 'El cliente ve el avance de su pedido, sin que se muestren sus datos.' },
];

export const FEATURES = [
  { icon: '🚚', title: 'Despacho a domicilio', desc: 'Tarifa por zona, cargo por producto adicional, pedido mínimo y plazo estimado.' },
  { icon: '🏪', title: 'Retiro en tienda', desc: 'Con la «Recogida local» de WooCommerce, con dirección y horario en el aviso al cliente.' },
  { icon: '🗺️', title: 'Zonas de cobertura', desc: 'Usa las zonas de envío de WooCommerce y la lista de comunas o ciudades que cubres.' },
  { icon: '🎁', title: 'Despacho gratis', desc: 'Desde un monto de compra o con un cupón de WooCommerce con envío gratuito.' },
  { icon: '📦', title: 'Estados de entrega', desc: 'Pendiente, en preparación, en camino, entregado, entrega fallida, listo para retiro y retirado.' },
  { icon: '✉️', title: 'Avisos y seguimiento', desc: 'Correo al cliente en cada paso importante, con un enlace seguro para ver el seguimiento.' },
];

export const COMPAT = [
  'Checkout clásico y checkout por bloques de WooCommerce.',
  'Almacenamiento de pedidos de alto rendimiento (HPOS).',
  'Cualquier rubro: no trae campos exclusivos de un tipo de negocio.',
  'Cobras con tu propio medio de pago: no hay checkout ni pasarela aparte.',
];

export const FAQ = [
  { q: '¿Ya se puede descargar?', a: 'Todavía no. Warp Delivery está en desarrollo y en pruebas de laboratorio. Si quieres que te avisemos, escríbenos por WhatsApp.' },
  { q: '¿Tendrá costo?', a: 'Las funciones básicas para despachar —zonas, tarifas, retiro, estados, avisos y seguimiento— serán gratuitas. Más adelante habrá una versión Pro para gestionar un equipo de reparto; su precio aún no está definido.' },
  { q: '¿Reemplaza a WooCommerce?', a: 'No. Funciona sobre WooCommerce: usa su checkout, sus pagos, sus zonas de envío y sus correos.' },
  { q: '¿Qué verá el cliente en el seguimiento?', a: 'El estado de su pedido y las fechas de cada paso. Nunca se muestran su dirección ni su teléfono.' },
];

export default function WarpDeliveryLanding() {
  return (
    <Layout title={PAGE_TITLE} description={PAGE_DESCRIPTION} canonicalPath={CANONICAL_PATH}>
      <ProductPage accent={ACCENT}>
        <ProductHero
          eyebrow="RIFEX · EN DESARROLLO · PRÓXIMAMENTE"
          title="Warp Delivery: despachos ordenados para tu tienda WooCommerce"
          subtitle="Plugin para WordPress en desarrollo. Zonas y tarifas, despacho a domicilio, retiro en tienda, estados de entrega, avisos y seguimiento para tus clientes."
          primaryCta={{ label: 'Avísame cuando esté listo', href: WHATSAPP_URL }}
          secondaryCta={{ label: 'Ver cómo se ve', href: '#como-se-ve' }}
          chips={[
            { value: 'Próximamente', label: 'En laboratorio' },
            { value: 'WooCommerce', label: 'Checkout clásico y por bloques' },
            { value: 'Básico gratis', label: 'Despacho y retiro' },
          ]}
        />

        <section id="como-se-ve" className={landing.section} aria-labelledby="como-se-ve-title">
          <div className={landing.sectionHead}>
            <h2 id="como-se-ve-title" className={landing.sectionTitle}>Cómo se ve</h2>
            <p className={landing.sectionSubtitle}>Capturas reales del plugin en un sitio de laboratorio con datos ficticios.</p>
          </div>
          <div className={ticketStyles.shots} data-testid="warp-delivery-capturas">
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

        <ProductFeatureGrid title="Qué hará" subtitle="Lo básico para despachar, sobre WooCommerce." items={FEATURES} columns={3} />

        <section id="compatibilidad" className={landing.section} aria-labelledby="compat-title">
          <div className={landing.sectionHead}>
            <h2 id="compat-title" className={landing.sectionTitle}>Compatibilidad</h2>
          </div>
          <ul className={styles.checkList}>{COMPAT.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>

        <ProductFaq title="Preguntas frecuentes" items={FAQ} />

        <section id="avisame" className={`${landing.section} ${styles.cta}`} aria-labelledby="avisame-title">
          <h2 id="avisame-title" className={landing.sectionTitle}>¿Despachas pedidos de tu tienda?</h2>
          <p className={landing.sectionSubtitle}>Cuéntanos cómo trabajas y te avisamos cuando Warp Delivery esté disponible.</p>
          <div className={styles.demoActions} style={{ justifyContent: 'center' }}>
            <a href={WHATSAPP_URL} className={landing.btnPrimary} target="_blank" rel="noopener noreferrer">Hablar por WhatsApp</a>
          </div>
        </section>
      </ProductPage>
    </Layout>
  );
}
