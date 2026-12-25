// src/pages/warp-rent.jsx
// WARP RENT — página pública del sistema para empresas de arriendo de vehículos (2026-12-25).
// Tres piezas sobre WordPress + WooCommerce: tema Warp Rent, plugin Warp Rent Core (viene con el tema)
// y Contratos Universales (plugin aparte, se descarga en /contratos). La IA viene en modo guía:
// responde con el motor de Warp sin llamar al modelo (0 tokens); el saldo prepago es opcional.
// PSCG: PUBLIC_NOINDEX. Precio de src/lib/licenciaWarp.js (US$12,90/año, compra en el panel de WordPress,
// rifex.pro no cobra). Descargas desde Storage vía src/lib/warpRentDownloads.js (GO de Rodrigo 2026-12-25); Contratos baja de su canal en /contratos.
import Link from 'next/link';
import Layout from '@/components/Layout';
import { ProductPage, ProductHero, ProductFeatureGrid, ProductSteps, ProductFaq } from '@/components/product/ProductSections';
import { WHATSAPP_NUMBER } from '@/lib/contactoOficial';
import { LICENCIA, PRECIO_PUNTOS } from '@/lib/licenciaWarp';
import { DOWNLOADS, downloadUrl } from '@/lib/warpRentDownloads';
import landing from '@/styles/productLanding.module.css';
import styles from '@/styles/warpRent.module.css';

const ACCENT = '#0f1b3d';

export const PAGE_TITLE = 'Warp Rent: sitio web para rent a car en WordPress | Rifex';
export const PAGE_DESCRIPTION = 'Tema y plugins de WordPress para empresas de arriendo de vehículos: catálogo, reservas por fechas, contratos con firma y guía de IA sin consumo de tokens.';
export const CANONICAL_PATH = '/warp-rent';
export const DEMO_URL = 'https://cute-dodgerblue-trout-77.hostingersite.com/';
export const WHATSAPP_MESSAGE = 'Hola, vi Warp Rent en Rifex y quiero el sitio para mi rent a car.';
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

export const PIECES = [
  { icon: '🎨', title: 'Tema Warp Rent', desc: 'El sitio público: inicio con buscador de fechas, catálogo por categoría, reservar, cuenta del cliente, WhatsApp y redes sociales.' },
  { icon: '⚙️', title: 'Warp Rent Core', desc: 'Viene con el tema. Reservas por fechas, flota, oficinas, extras, correo SMTP en 3 pasos, anti-spam y contenido inicial en un clic.' },
  { icon: '📝', title: 'Contratos Universales', desc: 'Plugin aparte que se descarga en Rifex. Contratos con firma y PDF, devolución con informe, mantención, gastos y finanzas.' },
];

export const FEATURES = [
  { icon: '📅', title: 'Reservas por fechas', desc: 'Solo se ofrecen los autos libres en el rango elegido; descuenta reservas y autos en mantención.' },
  { icon: '💲', title: 'Tarifas por tramo', desc: 'Precio por día con descuentos desde 7 o 30 días, extras por día o por arriendo y oficinas de retiro y devolución.' },
  { icon: '👤', title: 'Mi cuenta del cliente', desc: 'El cliente ve sus arriendos, fechas, estado de pago, abono, saldo, su contrato y cómo entregó el vehículo.' },
  { icon: '✍️', title: 'Contrato desde la reserva', desc: 'La reserva aparece en Contratos con «Crear contrato»: precarga cliente, fechas y tarifa. Firma dibujada, folio y PDF.' },
  { icon: '🔄', title: 'Todo sincronizado', desc: 'Flota, oficinas y extras de la tienda pasan solos a Contratos. Con la mantención vencida el auto deja de arrendarse.' },
  { icon: '✉️', title: 'Correo en 3 pasos', desc: 'Gmail, Outlook, correo de dominio u otro: eliges, pegas la clave de aplicación y pruebas. Todos los plugins usan esa cuenta.' },
];

export const AI_POINTS = [
  { icon: '🧭', title: 'Modo guía gratis', desc: 'La IA escanea tu sitio y arma una guía. Responde con el motor de Warp, sin pasar por el modelo: 0 tokens.' },
  { icon: '💬', title: 'Atiende a tus clientes', desc: 'Contesta dudas de autos, requisitos y reservas, y deriva al WhatsApp de tu equipo.' },
  { icon: '⚡', title: 'Más IA si la necesitas', desc: 'Si quieres respuestas del modelo, recargas saldo prepago. Sin suscripción obligatoria.' },
];

export const INSTALL_STEPS = [
  { title: 'Instala WooCommerce', desc: 'Plugins › Añadir nuevo › WooCommerce. Si falta, Warp Rent Core muestra el botón «Instalar WooCommerce (1 clic)».' },
  { title: 'Sube el tema y el core', desc: 'Activa el tema Warp Rent y el plugin Warp Rent Core: crean solos las páginas, los menús y autos de ejemplo.' },
  { title: 'Configura el correo', desc: 'WooCommerce › Correo (SMTP): asistente de 3 pasos con enlaces directos para Gmail, Outlook, Hostinger y Yahoo.' },
  { title: 'Instala Contratos Universales', desc: 'Desde el enlace del tema, descárgalo en Rifex e instálalo. La flota y las oficinas se sincronizan solas.' },
  { title: 'Activa las licencias', desc: 'Ajustes › Licencias Warp: el sitio se registra solo, pagas con PayPal y la licencia queda atada a tu sitio.' },
  { title: 'Carga tus autos', desc: 'Personaliza colores, WhatsApp y horario, y carga tus vehículos como productos.' },
];

export const REQUIREMENTS = [
  'WordPress 6.0 o superior.',
  'PHP 7.4 o superior.',
  'WooCommerce activo.',
  'Una cuenta de correo para el envío (Gmail, Outlook, correo de tu dominio u otra).',
];

export const FAQ = [
  { q: '¿Qué necesito para usarlo?', a: 'Un WordPress con WooCommerce en tu hosting. Warp Rent trae el diseño, el motor de reservas y el contenido inicial; Contratos Universales se agrega desde Rifex.' },
  { q: '¿La IA consume tokens?', a: 'No en modo guía: responde con el motor de Warp a partir de una guía de tu sitio, sin llamar al modelo. Solo si quieres respuestas del modelo recargas saldo prepago.' },
  { q: '¿Por qué hay que configurar el correo?', a: 'Muchos hostings no envían correos desde WordPress. El asistente de 3 pasos conecta tu cuenta para que salgan las confirmaciones, los contratos y los informes.' },
  { q: '¿Los contratos sirven legalmente?', a: 'Los términos que vienen son de ejemplo. Cada empresa debe revisarlos con su abogado antes de usarlos.' },
  { q: '¿Rifex guarda mis reservas o contratos?', a: 'No. Las reservas, contratos, firmas, fotos y finanzas quedan en tu WordPress.' },
  { q: '¿Cuánto cuesta?', a: `${LICENCIA.precio} ${LICENCIA.periodo} (${LICENCIA.desglose}). ${LICENCIA.unSitio} La IA en modo guía no tiene costo; el saldo prepago es aparte.` },
  { q: '¿Hay prueba gratis?', a: `No. ${LICENCIA.sinPrueba.replace('Sin prueba gratis: s', 'S')} ${LICENCIA.devolucion}` },
  { q: '¿Qué pasa si no renuevo?', a: LICENCIA.alVencer },
  { q: '¿Dónde se compra?', a: LICENCIA.dondeComprar },
];

function SitePreview() {
  return (
    <div className={styles.preview} aria-hidden="true">
      <div className={styles.previewBar}><span /><span /><span /></div>
      <div className={styles.previewNav}><b>Tu rent a car</b><em>Inicio · Catálogo · Reservar · Contacto</em></div>
      <div className={styles.previewHero}>Arriendo de vehículos</div>
      <div className={styles.previewSearch}><i>Oficina de retiro</i><i>Retiro</i><i>Devolución</i><b>Buscar autos</b></div>
      <div className={styles.previewCars}>
        {['Auto económico', 'Camioneta 4x4', 'Van 12 pasajeros'].map((t) => (
          <div key={t} className={styles.previewCar}><div /><p>{t}</p><small>Desde $35.000 por día</small></div>
        ))}
      </div>
    </div>
  );
}

export default function WarpRentLanding() {
  return (
    <Layout title={PAGE_TITLE} description={PAGE_DESCRIPTION} canonicalPath={CANONICAL_PATH} noindex>
      <ProductPage accent={ACCENT}>
        <ProductHero
          eyebrow="RIFEX · TEMA PARA WORDPRESS"
          title="Warp Rent: tu rent a car en línea"
          subtitle="Instalas, sigues una guía y tu empresa de arriendo tiene sitio con catálogo, reservas por fechas, contratos con firma y un asistente de IA que no consume tokens."
          primaryCta={{ label: 'Ver precio', href: '#precio' }}
          secondaryCta={{ label: 'Ver la demo en vivo', href: '#demo' }}
          chips={[
            { value: '3 piezas', label: 'Tema, core y Contratos' },
            { value: '0 tokens', label: 'Guía de IA incluida' },
            { value: LICENCIA.precio, label: LICENCIA.periodo },
          ]}
        />

        <section id="demo" className={`${landing.section} ${styles.demo}`} aria-labelledby="demo-title">
          <div>
            <h2 id="demo-title" className={landing.sectionTitle}>Míralo funcionando</h2>
            <p className={landing.sectionSubtitle}>Sitio de demostración con autos de ejemplo: busca fechas, revisa el catálogo y abre el asistente de IA.</p>
            <div className={styles.demoActions}>
              <a href={DEMO_URL} className={landing.btnPrimary} target="_blank" rel="noopener noreferrer" data-testid="warp-rent-demo">Abrir la demo</a>
              <a href={WHATSAPP_URL} className={landing.btnSecondary} target="_blank" rel="noopener noreferrer">Lo quiero para mi negocio</a>
            </div>
          </div>
          <SitePreview />
        </section>

        <section id="descarga" className={landing.section} aria-labelledby="descarga-title" data-testid="warp-rent-descarga">
          <div className={landing.sectionHead}>
            <h2 id="descarga-title" className={landing.sectionTitle}>Descarga</h2>
            <p className={landing.sectionSubtitle}>Instala primero WooCommerce, luego el tema y el core. Contratos Universales se descarga aparte. La licencia se compra después, desde tu WordPress.</p>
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
              <p className={styles.downloadTitle}>Contratos Universales</p>
              <p className={styles.downloadWhere}>Plugins › Añadir nuevo › Subir plugin</p>
              <Link href="/contratos#descarga" className={landing.btnSecondary}>Ir a la descarga</Link>
            </div>
          </div>
        </section>

        <section id="precio" className={landing.section} aria-labelledby="precio-title">
          <div className={landing.sectionHead}>
            <h2 id="precio-title" className={landing.sectionTitle}>Precio</h2>
            <p className={landing.sectionSubtitle} data-testid="warp-rent-precio">{LICENCIA.precio} {LICENCIA.periodo}</p>
          </div>
          <ul className={styles.checkList}>{PRECIO_PUNTOS.map((t) => <li key={t}>{t}</li>)}</ul>
          <div className={styles.demoActions}>
            <a href="#instalacion" className={landing.btnPrimary}>Comprar desde WordPress</a>
          </div>
          <p className={landing.sectionSubtitle} style={{ fontSize: 14 }}>El botón de compra está en tu panel de WordPress (Ajustes › Licencias Warp), después de instalar el plugin. Esta página no cobra.</p>
        </section>

        <div id="incluye" />
        <ProductFeatureGrid title="Qué incluye" subtitle="Lo mismo que usa una rentadora real, listo para tu marca." items={PIECES} columns={3} />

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
          <h2 id="solicitar-title" className={landing.sectionTitle}>¿Tienes un rent a car?</h2>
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
