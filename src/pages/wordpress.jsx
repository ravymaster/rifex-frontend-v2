// src/pages/wordpress.jsx
// ASISTENTE IA PARA WORDPRESS — landing pública del plugin. PSCG:
// PUBLIC_INDEXABLE (canonical https://rifex.pro/wordpress, en sitemap.xml).
// - Solo frontend: no conecta pagos, APIs, Warp ni el plugin.
// - Descarga: el bloque #descarga lee src/lib/wordpressPlugin.js. Sin URL
//   oficial muestra «Descarga gratuita próximamente» y lleva a la guía
//   (#instalacion); con URL oficial muestra «Descargar ZIP gratis».
// - Las conversaciones dibujadas son ejemplos ilustrativos. Las capturas
//   (public/images/wordpress/) son reales, de la instalación de prueba
//   verificada por el Notebook (entrega 2026-12-05), sin claves ni IDs.
// - Métricas y saldo describen solo lo verificado en esa entrega.
// - No se publica precio de la instalación asistida.
import Head from 'next/head';
import Link from 'next/link';
import Layout from '@/components/Layout';
import {
  ProductPage,
  ProductHero,
  ProductFeatureGrid,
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
  { icon: '✅', title: 'Solo información autorizada', desc: 'Todo empieza apagado: tú eliges qué páginas y secciones puede leer. Es solo lectura y no inventa datos de tu negocio.' },
];

export const WOO_FEATURES = [
  { icon: '🛍️', title: 'Encuentra productos', desc: 'Guía al cliente hacia los productos del catálogo que habilitaste para el asistente.' },
  { icon: '🔗', title: 'Comparte enlaces', desc: 'Entrega el enlace directo a cada producto para que el cliente lo vea en tu tienda.' },
  { icon: '⚖️', title: 'Precios y stock, si los habilitas', desc: 'Catálogo, precios y disponibilidad se habilitan por separado. Si no activas los precios, el asistente no los informa. Nunca ve pedidos, pagos ni datos de clientes.' },
];

export const WHATSAPP_FLOW = [
  { who: 'Visitante', text: '¿La mochila urbana viene en negro? Quiero cotizar 20 unidades para mi empresa.' },
  { who: 'Asistente', text: 'Sí, la Mochila Urbana 20 L aparece en negro en el catálogo. Aquí tienes el producto. Para cotizar 20 unidades, te dejo con el encargado por WhatsApp.' },
  { who: 'Acción', text: 'Escribir por WhatsApp' },
];

export const CONVERSION_METRICS = [
  { title: 'Conversaciones atendidas', desc: 'Conversaciones en las que el asistente dio una respuesta real.' },
  { title: 'Acciones mostradas', desc: 'Conversaciones en las que el asistente presentó una acción, como WhatsApp o un formulario.' },
  { title: 'Clics', desc: 'Conversaciones en las que el visitante pulsó esa acción. El panel calcula la tasa de clics sobre las conversaciones atendidas.' },
];

export const METRICS_RULES = [
  'Cada conversación se cuenta una sola vez por tipo de acción, aunque el visitante pulse varias veces o cambie de página.',
  'Tus pruebas como administrador se guardan aparte y no suman a los datos reales.',
  'Para estas métricas no se guarda el texto del chat, teléfonos ni datos de formularios.',
];

const SHOT = '/images/wordpress';

// Guía verificada en la instalación de prueba del Notebook (2026-12-05).
export const INSTALL_STEPS = [
  {
    title: 'Sube e instala el ZIP',
    desc: 'En el administrador de WordPress entra a Plugins › Añadir nuevo › Subir plugin, elige el ZIP, pulsa «Instalar ahora» y luego «Activar plugin».',
    shots: [{ src: `${SHOT}/instalar-zip.webp`, width: 730, height: 210, alt: 'WordPress confirma que el plugin se instaló desde el archivo ZIP.' }],
  },
  {
    title: 'Conecta tu sitio',
    desc: 'Abre el menú del plugin, pestaña «1 · Conexión». Recién instalado aparece desconectado y con el chat apagado: instalar no publica nada en tu sitio. Conectar no consume IA.',
    note: 'La conexión con un botón requiere que tu sitio tenga una dirección https pública. También se puede conectar con una clave entregada por nuestro equipo.',
    shots: [{ src: `${SHOT}/conexion-inicial.webp`, width: 1055, height: 435, alt: 'Pestaña Conexión del plugin: sitio desconectado, chat apagado y WooCommerce detectado.' }],
  },
  {
    title: 'Elige qué puede consultar',
    desc: 'En «2 · Qué puede consultar» todo empieza apagado. Marca lo que el asistente puede leer: navegación y páginas públicas y, si usas WooCommerce, catálogo, precios y disponibilidad por separado. Es solo lectura.',
    shots: [{ src: `${SHOT}/que-puede-consultar.webp`, width: 1055, height: 650, alt: 'Pestaña Qué puede consultar con navegación, páginas públicas y catálogo marcados; precios y stock apagados.' }],
  },
  {
    title: 'Prueba en privado',
    desc: 'En «3 · Vista previa», «Verificar conexión» comprueba que tu sitio está reconocido sin usar IA. «Abrir vista previa en mi sitio» muestra el asistente solo a ti, como administrador, con respuestas de simulación: no envía nada ni consume saldo, y tus visitantes no lo ven.',
    shots: [
      { src: `${SHOT}/vista-previa-privada.webp`, width: 1055, height: 635, alt: 'Pestaña Vista previa con los botones Verificar conexión y Abrir vista previa en mi sitio.' },
      { src: `${SHOT}/vista-previa-widget.webp`, width: 354, height: 470, alt: 'Widget en vista previa privada, visible solo para el administrador, con respuestas de simulación.', narrow: true },
    ],
  },
  {
    title: 'Configura WhatsApp y las acciones',
    desc: 'En «4 · Activar chat» escribe el WhatsApp de atención con código de país. En «Acciones» decides qué ofrece el asistente: una acción detectada no se ofrece hasta que la habilitas.',
    shots: [
      { src: `${SHOT}/whatsapp-atencion.webp`, width: 1055, height: 690, alt: 'Campo WhatsApp de atención con un número de ejemplo y su enlace de prueba.' },
      { src: `${SHOT}/acciones.webp`, width: 1055, height: 660, alt: 'Pestaña Acciones con WhatsApp marcado como Ofrecer.' },
    ],
  },
  {
    title: 'Activa el chat',
    desc: 'Cuando estés conforme, marca «Mostrar el asistente en el sitio» y pulsa «Activar chat». Cada cambio se confirma antes de publicarse: si no se confirma, el widget no aparece.',
    shots: [{ src: `${SHOT}/widget-visitante.webp`, width: 354, height: 470, alt: 'Widget del asistente abierto, como lo ve un visitante.', narrow: true }],
  },
];

export const CONVERSIONS_SHOT = { src: `${SHOT}/panel-conversiones.webp`, width: 1055, height: 695, alt: 'Panel Conversiones: conversaciones atendidas, conversaciones con clic, tasa de clics y desglose por acción, con las pruebas del administrador aparte.' };

export const ASSISTED_INSTALL = [
  'Instalamos el plugin en tu WordPress.',
  'Configuramos la información que el asistente puede consultar.',
  'Configuramos la derivación al WhatsApp de tu equipo.',
  'Hacemos una prueba privada contigo antes de activarlo.',
];

export const BALANCE_POINTS = [
  'La descarga del plugin es gratuita.',
  'El consumo de inteligencia artificial se cubre con saldo prepago en dólares (USD). En la pestaña «Saldo» del plugin ves el saldo disponible, el consumo de hoy y del mes, y los topes diario y mensual.',
  'Recargas desde esa misma pestaña con un monto entero en dólares. El saldo se acredita cuando se verifica el pago; volver a la página no lo cambia.',
  'Los topes diario y mensual se definen para tu sitio y recargar no los modifica.',
  'Si tu tarjeta usa otra moneda, el importe en tu moneda depende del tipo de cambio aplicado al pago.',
];

export const FAQ = [
  { q: '¿Qué es el Asistente IA para WordPress?', a: 'Es un plugin que agrega a tu sitio WordPress un asistente de inteligencia artificial. Responde preguntas sobre tu negocio y tus productos con la información que autorizas, y lleva al WhatsApp de tu equipo a quien quiere cotizar o comprar.' },
  { q: '¿Funciona con WooCommerce?', a: 'Sí. Puede orientar a tus clientes hacia los productos del catálogo que habilites, compartir sus enlaces y ayudar a comparar opciones con la información publicada.' },
  { q: '¿El asistente vende o cierra compras?', a: 'No. Informa, orienta y deriva. La cotización y la venta las maneja tu equipo, por ejemplo por WhatsApp.' },
  { q: '¿Qué mide el panel de Conversiones?', a: 'Cuántas conversaciones atendió el asistente, en cuántas mostró una acción, como WhatsApp, y en cuántas el visitante hizo clic. Un clic en WhatsApp mide una derivación, no una venta confirmada.' },
  { q: '¿Mis visitantes ven el asistente mientras lo pruebo?', a: 'No. La vista previa es solo para ti, como administrador, y no consume saldo. El asistente aparece en tu sitio cuando activas el chat.' },
  { q: '¿Cuánto cuesta?', a: 'La descarga del plugin es gratuita. El consumo de inteligencia artificial se paga con saldo prepago, que recargas con tu tarjeta en dólares (USD) desde la pestaña «Saldo» del plugin.' },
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

function Shot({ shot }) {
  return (
    <figure className={`${styles.shot} ${shot.narrow ? styles.shotNarrow : ''}`}>
      <a href={shot.src} target="_blank" rel="noopener noreferrer" aria-label={`Ampliar: ${shot.alt}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={shot.src} width={shot.width} height={shot.height} alt={shot.alt} loading="lazy" decoding="async" />
      </a>
      <figcaption className={styles.shotCaption}>Captura real de una instalación de prueba</figcaption>
    </figure>
  );
}

function InstallGuide() {
  return (
    <section id="instalacion" className={`${landing.section} ${styles.anchor}`} aria-labelledby="instalacion-title">
      <div className={landing.sectionHead}>
        <h2 id="instalacion-title" className={landing.sectionTitle}>Instalación</h2>
        <p className={landing.sectionSubtitle}>
          Se instala como cualquier plugin, desde el administrador de WordPress. En el menú aparece como «Warp Assistant».
        </p>
      </div>
      <p className={styles.requirements}>
        Requisitos del plugin: WordPress 6.0 o superior y PHP 7.4 o superior. WooCommerce es opcional.
      </p>
      <ol className={styles.guide}>
        {INSTALL_STEPS.map((step, i) => (
          <li key={step.title} className={styles.guideStep}>
            <div className={styles.guideText}>
              <span className={styles.guideNum} aria-hidden="true">{i + 1}</span>
              <div>
                <h3 className={styles.guideTitle}>{step.title}</h3>
                <p className={styles.guideDesc}>{step.desc}</p>
                {step.note && <p className={styles.guideNote}>{step.note}</p>}
              </div>
            </div>
            <div className={styles.guideShots}>
              {step.shots.map((shot) => <Shot key={shot.src} shot={shot} />)}
            </div>
          </li>
        ))}
      </ol>
    </section>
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

// Bloque de descarga. Con la URL oficial de src/lib/wordpressPlugin.js:
// «Descargar ZIP gratis» + «Ver cómo se instala». Si se retira la URL,
// vuelve a «Descarga gratuita próximamente» + «Ver cómo se instala».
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
          <>
            <a href={download.url} className={landing.btnPrimary} download>Descargar ZIP gratis</a>
            <a href={GUIDE_HREF} className={landing.btnSecondary}>Ver cómo se instala</a>
          </>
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
              Cuando el visitante pide WhatsApp o atención humana, o el asistente no tiene el dato, la respuesta muestra «Escribir por WhatsApp». El enlace solo abre la conversación con tu equipo: no envía ni copia mensajes.
            </p>
          </div>
          <div className={styles.split}>
            <ExampleChat label="Ejemplo de derivación a WhatsApp">
              {WHATSAPP_FLOW.slice(0, 2).map((m) => <Bubble key={m.who} who={m.who}>{m.text}</Bubble>)}
              <span className={styles.whatsappButton} aria-hidden="true">{WHATSAPP_FLOW[2].text}</span>
            </ExampleChat>
            <div className={styles.metrics}>
              <p className={styles.metricsTitle}>Qué distingue el panel de Conversiones</p>
              {CONVERSION_METRICS.map((n) => (
                <div key={n.title} className={styles.metricItem}>
                  <p className={landing.cardTitle}>{n.title}</p>
                  <p className={landing.cardDesc}>{n.desc}</p>
                </div>
              ))}
              <p className={styles.metricsNote}>
                Un clic en WhatsApp mide una derivación: no es una venta confirmada. Por eso WhatsApp nunca aparece como «confirmada» en el panel.
              </p>
            </div>
          </div>
          <div className={styles.conversions}>
            <ul className={styles.checkList}>
              {METRICS_RULES.map((t) => <li key={t}>{t}</li>)}
            </ul>
            <Shot shot={CONVERSIONS_SHOT} />
          </div>
        </section>

        <InstallGuide />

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
