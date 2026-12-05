// src/pages/wordpress.jsx
// ASISTENTE IA PARA WORDPRESS — landing pública del plugin. PSCG:
// PUBLIC_INDEXABLE (canonical https://rifex.pro/wordpress, en sitemap.xml).
// - Solo frontend: no conecta pagos, APIs, Warp ni el plugin.
// - Descarga: el bloque #descarga lee src/lib/wordpressPlugin.js. Sin URL
//   oficial muestra «Descarga gratuita próximamente» y lleva a la guía
//   (#instalacion); con URL oficial muestra «Descargar ZIP gratis».
// - Las conversaciones de esta página son ejemplos ilustrativos, no
//   capturas del producto.
// - No se publica precio de la instalación asistida.
import Head from 'next/head';
import Link from 'next/link';
import Layout from '@/components/Layout';
import {
  ProductPage,
  ProductHero,
  ProductFeatureGrid,
  ProductSteps,
  ProductFaq,
  ProductFinalCta,
} from '@/components/product/ProductSections';
import { buildServiceJsonLd, buildFaqJsonLd } from '@/lib/productJsonLd';
import { canonicalUrl } from '@/lib/publicMetadata';
import { resolvePluginDownload } from '@/lib/wordpressPlugin';
import landing from '@/styles/productLanding.module.css';
import styles from '@/styles/wordpressPlugin.module.css';

const ACCENT = '#2271b1';

export const PAGE_TITLE = 'Asistente IA para WordPress y WooCommerce | Rifex';
export const PAGE_DESCRIPTION = 'Responde consultas sobre tu negocio, orienta a tus clientes en WooCommerce y derívalos a WhatsApp. Conoce el plugin de Rifex y la instalación asistida.';
export const CANONICAL_PATH = '/wordpress';
export const CONTACT_HREF = '/contacto';
export const GUIDE_HREF = '#instalacion';

export const SUPPORT_FEATURES = [
  { icon: '💬', title: 'Responde preguntas frecuentes', desc: 'Horarios, despachos, formas de pago, garantías: contesta al instante con la información que tú autorizas.' },
  { icon: '🧭', title: 'Orienta a tus visitantes', desc: 'Lleva a cada persona a la página, el servicio o la sección correcta de tu sitio.' },
  { icon: '✅', title: 'Solo información autorizada', desc: 'Tú eliges qué páginas, servicios e información puede consultar. No inventa datos de tu negocio.' },
];

export const WOO_FEATURES = [
  { icon: '🛍️', title: 'Encuentra productos', desc: 'Guía al cliente hacia los productos del catálogo que habilitaste para el asistente.' },
  { icon: '🔗', title: 'Comparte enlaces', desc: 'Entrega el enlace directo a cada producto para que el cliente lo vea en tu tienda.' },
  { icon: '⚖️', title: 'Compara opciones', desc: 'Ayuda a comparar productos según la información publicada: características, precios y disponibilidad que muestra tu tienda.' },
];

export const WHATSAPP_FLOW = [
  { who: 'Visitante', text: '¿La mochila urbana viene en negro? Quiero cotizar 20 unidades para mi empresa.' },
  { who: 'Asistente', text: 'Sí, la Mochila Urbana 20 L aparece en negro en el catálogo. Aquí tienes el producto. Para cotizar 20 unidades, te dejo con el encargado por WhatsApp.' },
  { who: 'Acción', text: 'Hablar con el encargado por WhatsApp' },
];

export const CONVERSION_NOTES = [
  { title: 'Derivación a WhatsApp', desc: 'Cuenta cuándo un visitante toca el enlace para hablar con tu equipo por WhatsApp desde el asistente.' },
  { title: 'Venta confirmada', desc: 'La confirma tu equipo cuando el cliente compra. El asistente no la registra por sí solo.' },
];

export const INSTALL_STEPS = [
  { title: 'Sube el ZIP', desc: 'En el administrador de WordPress, entra a Plugins › Añadir nuevo › Subir plugin, elige el archivo ZIP e instálalo.' },
  { title: 'Actívalo y conecta tu sitio', desc: 'Activa el plugin y, desde sus ajustes, conecta tu sitio con tu cuenta.' },
  { title: 'Elige qué puede consultar', desc: 'Marca las páginas, los servicios y los productos de WooCommerce que el asistente puede usar para responder.' },
  { title: 'Configura WhatsApp', desc: 'Indica el número del encargado que recibirá a los clientes que quieran cotizar o comprar.' },
  { title: 'Prueba en privado y activa', desc: 'Pruébalo tú antes de mostrarlo. Cuando estés conforme, actívalo para tus visitantes.' },
];

export const ASSISTED_INSTALL = [
  'Instalamos el plugin en tu WordPress.',
  'Configuramos la información que el asistente puede consultar.',
  'Configuramos la derivación al WhatsApp de tu equipo.',
  'Hacemos una prueba privada contigo antes de activarlo.',
];

export const BALANCE_POINTS = [
  'La descarga del plugin es gratuita.',
  'El consumo de inteligencia artificial se cubre con saldo prepago: recargas cuando lo necesitas.',
  'Las recargas se cobran en dólares (USD). Si tu tarjeta usa otra moneda, el importe en tu moneda depende del tipo de cambio aplicado al pago.',
];

export const FAQ = [
  { q: '¿Qué es el Asistente IA para WordPress?', a: 'Es un plugin que agrega a tu sitio WordPress un asistente de inteligencia artificial. Responde preguntas sobre tu negocio y tus productos con la información que autorizas, y lleva al WhatsApp de tu equipo a quien quiere cotizar o comprar.' },
  { q: '¿Funciona con WooCommerce?', a: 'Sí. Puede orientar a tus clientes hacia los productos del catálogo que habilites, compartir sus enlaces y ayudar a comparar opciones con la información publicada.' },
  { q: '¿El asistente vende o cierra compras?', a: 'No. Informa, orienta y deriva. La cotización y la venta las maneja tu equipo, por ejemplo por WhatsApp.' },
  { q: '¿Cuánto cuesta?', a: 'La descarga del plugin es gratuita. El consumo de inteligencia artificial se paga con saldo prepago, que recargas con tu tarjeta en dólares (USD).' },
  { q: '¿Me ayudan a instalarlo?', a: 'Sí. Podemos instalarlo, configurar la información autorizada y la derivación a WhatsApp, y hacer una prueba privada contigo. Escríbenos desde Contacto.' },
];

function Bubble({ who, children }) {
  const cls = who === 'Visitante' ? styles.bubbleVisitor : styles.bubbleBot;
  return (
    <div className={`${styles.bubble} ${cls}`}>
      <span className={styles.bubbleWho}>{who}</span>
      <span>{children}</span>
    </div>
  );
}

function ExampleChat({ label, children }) {
  return (
    <figure className={styles.mock} aria-label={label}>
      <div className={styles.mockBar}>
        <span className={styles.mockDot} aria-hidden="true" />
        <span>Asistente del sitio</span>
      </div>
      <div className={styles.mockBody}>{children}</div>
      <figcaption className={styles.mockCaption}>Ejemplo ilustrativo</figcaption>
    </figure>
  );
}

function SplitSection({ id, title, subtitle, items, illustration }) {
  return (
    <section id={id} className={landing.section} aria-labelledby={`${id}-title`}>
      <div className={landing.sectionHead}>
        <h2 id={`${id}-title`} className={landing.sectionTitle}>{title}</h2>
        {subtitle && <p className={landing.sectionSubtitle}>{subtitle}</p>}
      </div>
      <div className={styles.split}>
        <div className={styles.splitList}>
          {items.map((it) => (
            <div key={it.title} className={landing.card}>
              <div className={landing.cardIcon} aria-hidden="true">{it.icon}</div>
              <p className={landing.cardTitle}>{it.title}</p>
              <p className={landing.cardDesc}>{it.desc}</p>
            </div>
          ))}
        </div>
        {illustration}
      </div>
    </section>
  );
}

// Bloque de descarga. Hoy: «Descarga gratuita próximamente» + «Ver cómo se
// instala». Con la URL oficial en src/lib/wordpressPlugin.js: «Descargar
// ZIP gratis» en este mismo lugar.
export function DownloadBlock({ download = resolvePluginDownload() }) {
  return (
    <section id="descarga" className={styles.download} aria-labelledby="descarga-title">
      <div>
        <h2 id="descarga-title" className={styles.downloadTitle}>
          {download ? 'Descarga gratuita' : 'Descarga gratuita próximamente'}
        </h2>
        <p className={styles.downloadText}>
          {download
            ? `Plugin para WordPress${download.version ? `, versión ${download.version}` : ''}. Compatible con WooCommerce.`
            : 'Estamos preparando la versión oficial del plugin. Mientras tanto, revisa cómo se instala o pide la instalación asistida.'}
        </p>
      </div>
      <div className={styles.downloadActions}>
        {download ? (
          <a href={download.url} className={landing.btnPrimary} download>Descargar ZIP gratis</a>
        ) : (
          <a href={GUIDE_HREF} className={landing.btnPrimary}>Ver cómo se instala</a>
        )}
      </div>
    </section>
  );
}

export default function WordpressLanding() {
  const url = canonicalUrl(CANONICAL_PATH);
  const serviceJsonLd = buildServiceJsonLd({ name: 'Asistente IA para WordPress', description: PAGE_DESCRIPTION, url });
  const faqJsonLd = buildFaqJsonLd(FAQ);

  return (
    <Layout title={PAGE_TITLE} description={PAGE_DESCRIPTION} canonicalPath={CANONICAL_PATH}>
      <Head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      </Head>
      <ProductPage accent={ACCENT}>
        <ProductHero
          eyebrow="RIFEX · PLUGIN PARA WORDPRESS Y WOOCOMMERCE"
          title="Asistente IA para WordPress"
          subtitle="Un asistente de inteligencia artificial para tu sitio WordPress: responde preguntas sobre tu negocio y tus productos y, cuando un cliente quiere cotizar o comprar, lo lleva al WhatsApp de tu equipo."
          primaryCta={{ label: 'Ver cómo se instala', href: GUIDE_HREF }}
          secondaryCta={{ label: 'Solicitar instalación asistida', href: CONTACT_HREF }}
          chips={[
            { value: 'Plugin', label: 'Para WordPress' },
            { value: 'Saldo', label: 'Prepago en USD' },
            { value: 'Gratis', label: 'Descarga del plugin' },
          ]}
        />

        <DownloadBlock />

        <SplitSection
          id="atencion"
          title="Atención al cliente"
          subtitle="Responde las preguntas frecuentes de tus visitantes y los orienta con las páginas, los servicios y la información que tu comercio autoriza."
          items={SUPPORT_FEATURES}
          illustration={(
            <ExampleChat label="Ejemplo de conversación de atención al cliente">
              <Bubble who="Visitante">¿Hacen despachos a regiones?</Bubble>
              <Bubble who="Asistente">Sí, despachamos a todo Chile. En la página «Despachos» están los plazos y costos por región. ¿Quieres el enlace?</Bubble>
            </ExampleChat>
          )}
        />

        <SplitSection
          id="woocommerce"
          title="WooCommerce"
          subtitle="Guía a tus clientes hacia los productos del catálogo que habilitaste, comparte sus enlaces y ayuda a comparar opciones con la información publicada."
          items={WOO_FEATURES}
          illustration={(
            <ExampleChat label="Ejemplo de recomendación de productos">
              <Bubble who="Visitante">Busco un hervidor eléctrico de menos de 1,5 litros.</Bubble>
              <Bubble who="Asistente">En la tienda hay dos opciones: el Hervidor Compacto 1 L y el Hervidor Acero 1,2 L. El de acero tiene apagado automático, según su ficha. Te dejo los enlaces para que los compares.</Bubble>
              <div className={styles.productRow} aria-hidden="true">
                <span className={styles.productChip}>Hervidor Compacto 1 L →</span>
                <span className={styles.productChip}>Hervidor Acero 1,2 L →</span>
              </div>
            </ExampleChat>
          )}
        />

        <section id="whatsapp" className={landing.section} aria-labelledby="whatsapp-title">
          <div className={landing.sectionHead}>
            <h2 id="whatsapp-title" className={landing.sectionTitle}>WhatsApp y conversiones</h2>
            <p className={landing.sectionSubtitle}>
              Cuando un cliente quiere cotizar o seguir con la compra, el asistente lo lleva al WhatsApp del encargado de tu equipo.
            </p>
          </div>
          <div className={styles.split}>
            <ExampleChat label="Ejemplo de derivación a WhatsApp">
              {WHATSAPP_FLOW.slice(0, 2).map((m) => <Bubble key={m.who} who={m.who}>{m.text}</Bubble>)}
              <span className={styles.whatsappButton} aria-hidden="true">{WHATSAPP_FLOW[2].text}</span>
            </ExampleChat>
            <div className={styles.metrics}>
              <p className={styles.metricsTitle}>Qué se mide</p>
              {CONVERSION_NOTES.map((n) => (
                <div key={n.title} className={styles.metricItem}>
                  <p className={landing.cardTitle}>{n.title}</p>
                  <p className={landing.cardDesc}>{n.desc}</p>
                </div>
              ))}
              <p className={styles.metricsNote}>
                Un clic o una derivación a WhatsApp no es una venta confirmada: indica que el cliente quiso hablar con tu equipo.
              </p>
            </div>
          </div>
        </section>

        <div id="instalacion" className={styles.anchor}>
          <ProductSteps
            title="Instalación"
            subtitle="Se instala como cualquier plugin de WordPress, desde el administrador de tu sitio."
            steps={INSTALL_STEPS}
          />
        </div>

        <section id="instalacion-asistida" className={landing.section} aria-labelledby="asistida-title">
          <div className={styles.assisted}>
            <h2 id="asistida-title" className={landing.sectionTitle}>Te ayudamos a instalarlo</h2>
            <p className={landing.sectionSubtitle}>Si prefieres no hacerlo tú, lo dejamos funcionando contigo.</p>
            <ul className={styles.checkList}>
              {ASSISTED_INSTALL.map((t) => <li key={t}>{t}</li>)}
            </ul>
            <Link href={CONTACT_HREF} className={landing.btnPrimary}>Solicitar instalación asistida</Link>
          </div>
        </section>

        <section id="saldo" className={landing.section} aria-labelledby="saldo-title">
          <div className={landing.sectionHead}>
            <h2 id="saldo-title" className={landing.sectionTitle}>Recarga saldo con tu tarjeta</h2>
          </div>
          <div className={styles.balance}>
            <ul className={styles.checkList}>
              {BALANCE_POINTS.map((t) => <li key={t}>{t}</li>)}
            </ul>
            <p className={styles.secondaryNote}>Pago procesado por PayPal.</p>
          </div>
        </section>

        <ProductFaq title="Preguntas frecuentes" items={FAQ} />

        <ProductFinalCta
          title="¿Quieres el asistente en tu WordPress?"
          subtitle="Te ayudamos a instalarlo, configurarlo y probarlo en privado antes de activarlo."
          cta={{ label: 'Solicitar instalación asistida', href: CONTACT_HREF }}
          note="¿Prefieres hacerlo tú?"
          noteLink={{ label: 'Ver cómo se instala →', href: GUIDE_HREF }}
        />
        <p className={styles.related}>
          También en Rifex: <Link href="/warp-conversacional">Asistente de IA</Link> · <Link href="/eventos">Eventos</Link> · <Link href="/campanas">Campañas</Link> · <Link href="/inscripciones">Inscripciones</Link> · <Link href="/medidor-qr">Medidor QR</Link>
        </p>
      </ProductPage>
    </Layout>
  );
}
