// src/pages/contratos.jsx
// CONTRATOS UNIVERSALES — página pública del plugin de WordPress para negocios de arriendo.
// 2027-01-01: reposicionado como mini ERP de arriendo (solo capacidades que el plugin ya tiene, verificadas
// en ~/contratos-universales 0.9.2: reservas, inventario, disponibilidad, contratos/PDF/firma, entregas,
// devoluciones, mantención y horómetro, Finanzas, integración con Warp Rent y Warp Assistant).
// PSCG: PUBLIC_NOINDEX hasta que Rodrigo decida indexarla. No hay checkout ni cobros en Rifex: la
// compra de la licencia (US$12,90/año, sin prueba gratis, src/lib/licenciaWarp.js; es el único producto de pago,
// Warp Rent es gratis desde 2026-12-28) ocurre en el panel de
// WordPress contra el motor Warp. El estado REAL de la compra viene de src/lib/contratosCompra.js.
// - La descarga es la versión publicada más alta del canal propio de Contratos
//   (public.contratos_plugin_releases, bucket privado contratos-plugin), servida por
//   /api/contratos-universales/package?v=<versión>: los mismos bytes que recibe el actualizador.
// - Separado de Warp: otra tabla, otro bucket, otro manifiesto.
// - Los contratos, firmas, PDF, flota y Finanzas quedan en el WordPress de cada cliente.
import Link from 'next/link';
import Layout from '@/components/Layout';
import { compraView, isOfficialVersion } from '@/lib/contratosCompra';
import { LICENCIA, PRECIO_LINEA, PRECIO_PUNTOS } from '@/lib/licenciaWarp';
import { CONTRATOS_MODULOS } from '@/lib/contratosModulos';
import { ProductPage, ProductHero, ProductFeatureGrid, ProductSteps, ProductFaq } from '@/components/product/ProductSections';
import landing from '@/styles/productLanding.module.css';
import styles from '@/styles/wordpressPlugin.module.css';

const ACCENT = '#0f766e';

export const PAGE_TITLE = 'Contratos Universales para WordPress | Rifex';
export const PAGE_DESCRIPTION = `Mini ERP para negocios de arriendo en WordPress: reservas, inventario, contratos con PDF y firma, entregas, devoluciones, mantención y finanzas. Módulos a la venta: ${CONTRATOS_MODULOS.nombres}. US$12,90 al año por módulo y sitio.`;
export const CANONICAL_PATH = '/contratos';
export const PRICE_TEXT = PRECIO_LINEA;
export const TEST_NOTICE = 'Versión de prueba. No la instales en un sitio en producción.';
const COMPRA = compraView();

export const MODULES = [
  { icon: '🚗', title: 'Arriendo de vehículos', desc: 'Disponible. Contratos con folio, PDF, firma, flota y Finanzas.', available: true },
  { icon: '🛠️', title: 'Arriendo de maquinaria', desc: `${CONTRATOS_MODULOS.maquinariaEstado} Inventario de equipos con código interno y horómetro, cobro por día, hora o jornada, entrega y devolución por equipo, PDF, firma y Finanzas.`, available: CONTRATOS_MODULOS.alaVenta },
];

export const FEATURES = [
  { icon: '📅', title: 'Reservas e inventario', desc: 'Las reservas pagadas en WooCommerce llegan listas para pasar a contrato. Tu flota o tus equipos quedan en un inventario propio.' },
  { icon: '🟢', title: 'Disponibilidad de unidades', desc: 'Sabes qué unidad está libre, arrendada o bloqueada (taller, uso interno) en cada fecha, y no deja arrendar dos veces la misma.' },
  { icon: '👤', title: 'Clientes', desc: 'Los datos del cliente viajan de la reserva al contrato, y buscas por nombre, RUT o teléfono.' },
  { icon: '📝', title: 'Contratos y documentos PDF', desc: 'Contratos con folio correlativo, versiones, firma del cliente y PDF guardado junto al contrato.' },
  { icon: '🔄', title: 'Entregas y devoluciones', desc: 'Registra la entrega y la devolución de cada unidad, con su informe de devolución.' },
  { icon: '🛠️', title: 'Mantención y horómetro', desc: 'Mantención de unidades; en maquinaria, horómetro y mantención por horas o por fecha.' },
  { icon: '💲', title: 'Gestión financiera', desc: 'Ingresos por mes desde los contratos y gastos por categoría (la mantención con costo y las multas entran solas), con acceso restringido por código al correo.' },
  { icon: '🔗', title: 'Integrado con Warp', desc: 'Toma los productos y reservas de Warp Rent, y publica datos del negocio que Warp Assistant puede leer.' },
  { icon: '🔒', title: 'Tus datos quedan en tu sitio', desc: 'Contratos, documentos, firmas, inventario y Finanzas se guardan en tu WordPress. Rifex no los recibe.' },
];

export const INSTALL_STEPS = [
  { title: 'Descarga el ZIP', desc: 'Descarga contratos-universales-<versión>.zip desde esta página.' },
  { title: 'Súbelo a WordPress', desc: 'Plugins › Añadir nuevo › Subir plugin, elige el ZIP y pulsa «Instalar ahora».' },
  { title: 'Actívalo', desc: 'Pulsa «Activar plugin».' },
  { title: 'Elige el módulo', desc: CONTRATOS_MODULOS.alaVenta ? 'Contratos Universales › Módulos › «Arriendo de vehículos» o «Arriendo de maquinaria».' : 'Contratos Universales › Módulos › «Arriendo de vehículos».' },
  { title: 'Instala el módulo', desc: 'Pulsa «Instalar módulo».' },
  { title: 'Activa la licencia', desc: 'Ajustes › Licencias Warp: compra con PayPal y la licencia queda atada a tu sitio.' },
];

export const REQUIREMENTS = [
  'WordPress 6.0 o superior (probado en 7.1.5 y 7.2).',
  'PHP 7.4 o superior (probado en 8.3).',
  'Extensión ZipArchive (planillas .xlsx).',
  'Extensión GD (fotos, firma y logo PNG).',
];

export const FAQ = [
  { q: '¿Cuánto cuesta?', a: PRICE_TEXT + ' ' + LICENCIA.unSitio },
  { q: '¿Qué pasa si no renuevo?', a: LICENCIA.alVencer },
  { q: '¿Vehículos y Maquinaria se pagan por separado?', a: CONTRATOS_MODULOS.porSeparado },
  { q: '¿Ya puedo comprar la licencia?', a: COMPRA.faq },
  { q: '¿Rifex guarda mis contratos?', a: 'No. Los contratos, documentos, firmas, la flota y los datos de Finanzas quedan en tu WordPress. Rifex solo distribuye el plugin y muestra el estado de la prueba o la licencia de cada instalación.' },
  { q: '¿Cómo se actualiza?', a: 'Cuando haya una versión nueva, WordPress mostrará el aviso en Plugins y podrás actualizar con un clic. Se conservan tus contratos y ajustes.' },
];

function fmtBytes(n) {
  if (!Number.isFinite(n) || n <= 0) return null;
  return `${(n / 1024).toFixed(0)} KB`;
}

// Bloque de descarga: versión publicada más alta del canal de Contratos. Una versión con sufijo
// (X.Y.Z-TEST) se rotula como prueba; X.Y.Z es la versión oficial.
export function ContratosDownload({ release }) {
  const official = release && isOfficialVersion(release.version);
  return (
    <section id="descarga" className={styles.download} aria-labelledby="descarga-title" data-testid="contratos-descarga">
      <div>
        <h2 id="descarga-title" className={styles.downloadTitle}>
          {!release ? 'Descarga no disponible por ahora' : official ? `Descarga gratuita · versión ${release.version}` : `Descarga de prueba · versión ${release.version}`}
        </h2>
        <p className={styles.downloadText}>{release && !official ? TEST_NOTICE : COMPRA.aviso}</p>
        {release && (
          <p className={styles.downloadText} style={{ wordBreak: 'break-all', fontSize: 13 }}>
            SHA-256: <code data-testid="contratos-sha256">{release.sha256}</code>
            {fmtBytes(release.size) ? ` · ${fmtBytes(release.size)}` : ''}
          </p>
        )}
      </div>
      <div className={styles.downloadActions}>
        {release ? (
          <a href={release.packageUrl} className={landing.btnPrimary} download={`contratos-universales-${release.version}.zip`}>
            {official ? 'Descargar ZIP gratis' : 'Descargar versión de prueba'}
          </a>
        ) : null}
        <a href="#instalacion" className={landing.btnSecondary}>Ver cómo se instala</a>
      </div>
    </section>
  );
}

export async function getServerSideProps({ res }) {
  // Server-only: lee el canal con el service role (la tabla y el bucket no son públicos).
  const { latestContratosRelease, CONTRATOS_TABLE, CONTRATOS_BUCKET } = await import('@/lib/contratosPluginChannel');
  const { createSupabaseStore } = await import('@/lib/warpPluginChannelSupabase');
  let release = null;
  try {
    release = await latestContratosRelease(createSupabaseStore(null, { table: CONTRATOS_TABLE, bucket: CONTRATOS_BUCKET }));
  } catch {
    release = null;
  }
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
  return { props: { release } };
}

export default function ContratosLanding({ release }) {
  return (
    <Layout title={PAGE_TITLE} description={PAGE_DESCRIPTION} canonicalPath={CANONICAL_PATH}>
      <ProductPage accent={ACCENT}>
        <ProductHero
          eyebrow="RIFEX · MINI ERP DE ARRIENDO PARA WORDPRESS"
          title="Contratos Universales"
          subtitle={`Gestiona tu negocio de arriendo completo desde WordPress: reservas, inventario, clientes, contratos con PDF y firma, entregas, devoluciones, mantención y finanzas. Se suma a Warp Rent (gratis) o a tu WooCommerce; la licencia se paga por sitio y por módulo. Módulos a la venta: ${CONTRATOS_MODULOS.nombres}.`}
          primaryCta={{ label: 'Ir a la descarga', href: '#descarga' }}
          secondaryCta={{ label: 'Ver cómo se instala', href: '#instalacion' }}
          chips={[
            { value: LICENCIA.precio, label: LICENCIA.periodo },
            { value: '14 días', label: 'Garantía de devolución' },
            { value: CONTRATOS_MODULOS.chip, label: CONTRATOS_MODULOS.chipLabel },
          ]}
        />

        <ContratosDownload release={release} />

        <ProductFeatureGrid title="Módulos" subtitle="Un solo plugin. Eliges e instalas el módulo desde Contratos Universales › Módulos." items={MODULES} columns={2} />

        <ProductFeatureGrid title="Qué gestiona" subtitle="Todo el ciclo del arriendo, en un solo plugin." items={FEATURES} columns={3} />

        <div id="instalacion" />
        <ProductSteps title="Descargar, instalar y activar el módulo" subtitle="En la administración de tu WordPress." steps={INSTALL_STEPS} />

        <section id="requisitos" className={landing.section} aria-labelledby="requisitos-title">
          <div className={landing.sectionHead}>
            <h2 id="requisitos-title" className={landing.sectionTitle}>Requisitos</h2>
          </div>
          <ul className={styles.checkList}>{REQUIREMENTS.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>

        <section id="precio" className={landing.section} aria-labelledby="precio-title">
          <div className={landing.sectionHead}>
            <h2 id="precio-title" className={landing.sectionTitle}>Precio</h2>
            <p className={landing.sectionSubtitle} data-testid="contratos-precio">{PRICE_TEXT}</p>
          </div>
          <div className={styles.balance}>
            <ul className={styles.checkList}>
              {PRECIO_PUNTOS.map((t) => <li key={t}>{t}</li>)}
            </ul>
            <p className={styles.secondaryNote} data-testid="contratos-compra-estado">
              {COMPRA.aviso} Esta página no procesa pagos.
            </p>
          </div>
        </section>

        <ProductFaq title="Preguntas frecuentes" items={FAQ} />

        <section className={landing.section} style={{ textAlign: 'center' }}>
          <p className={landing.sectionSubtitle}>¿Dudas sobre Contratos Universales? <Link href="/contacto">Escríbenos</Link>.</p>
        </section>
      </ProductPage>
    </Layout>
  );
}

