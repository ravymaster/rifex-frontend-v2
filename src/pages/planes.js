// src/pages/planes.js
// STAGE 2 FINAL — antes esta página tenía su propio <Head> en paralelo al
// de Layout (sin disableAutoMeta): el mismo patrón que causó el bug real
// de colisión de key en Next 14.2.32 en otras páginas (Layout renderiza
// su Head genérico primero, la key repetida "gana" sobre el título/
// descripción específicos de la página). Se migró a las props
// title/description/canonicalPath de Layout, el mismo patrón ya usado y
// certificado en el resto de las páginas públicas de Etapa 2.
import Layout from '@/components/Layout';
import styles from '@/styles/planes.module.css';
import { commissionStaticProps } from '@/lib/commissionPolicy';
import { isModuleVisible } from '@/lib/moduleVisibility';
import { LICENCIA } from '@/lib/licenciaWarp';
import { CONTRATOS_MODULOS } from '@/lib/contratosModulos';

// MÓDULOS ANTERIORES (2026-12-27): con Eventos y Campañas ocultos (interruptor
// central, src/lib/moduleVisibility.js) esta página deja de mostrar la
// comisión y muestra los precios de los productos actuales. La comisión sigue
// rigiendo para los cobros de Eventos y Campañas ya creados (commissionPolicy).
export const COMMISSION_PAGE_VISIBLE = isModuleVisible('eventos') || isModuleVisible('campanas');

export const PRICES = [
  {
    name: 'Warp Rent',
    price: 'Gratis',
    desc: 'Tema y motor de reservas para WordPress, con rubros de Vehículos y Maquinaria. Sin licencia.',
    href: '/warp-rent',
  },
  {
    name: 'Contratos Universales',
    price: `${LICENCIA.precio} ${LICENCIA.periodo}`,
    desc: `Complemento de pago: contratos con firma y PDF. ${CONTRATOS_MODULOS.ventaFrase}`,
    href: '/contratos',
  },
  {
    name: 'Asistente de IA',
    price: 'Plugin gratis · IA con saldo prepago',
    desc: 'En WordPress el plugin es gratis. En otros sitios, integración personalizada desde $150.000 CLP para sitios básicos.',
    href: '/warp-conversacional',
  },
];

function Precios() {
  return (
    <section className={styles.page}>
      <div className="container">
        <header className={styles.header}>
          <h1 className={styles.title}>Precios</h1>
          <p className={styles.sub}>Sin mensualidad en rifex.pro. Warp Rent es gratis; pagas solo la licencia de Contratos Universales, si la usas, o el saldo de IA que recargas.</p>
        </header>
        <div className={styles.grid}>
          {PRICES.map((p) => (
            <article key={p.name} className={styles.card}>
              <h2 className={styles.planName}>{p.name}</h2>
              <div className={styles.price}>{p.price}</div>
              <p className={styles.desc}>{p.desc}</p>
              <a className={styles.cta} href={p.href}>Ver {p.name}</a>
            </article>
          ))}
        </div>
        <div className={styles.explainGrid}>
          <section className={styles.explain}>
            <h3 className={styles.explainTitle}>¿Dónde se paga?</h3>
            <p className={styles.explainText}>{LICENCIA.dondeComprar} {LICENCIA.devolucion}</p>
          </section>
          <section className={styles.explain}>
            <h3 className={styles.explainTitle}>¿Qué pasa si vence la licencia de Contratos?</h3>
            <p className={styles.explainText}>{LICENCIA.alVencer}</p>
          </section>
        </div>
      </div>
    </section>
  );
}

export default function Planes({ commission }) {
  if (!COMMISSION_PAGE_VISIBLE) return <Precios />;
  const incluido = [
    'Eventos y entradas digitales',
    'Campañas de recaudación',
    'Cobro mediante tu cuenta conectada con el proveedor de pagos',
    'Sin monto fijo ni mensualidad',
    commission.planFeature,
  ];

  return (
    <>
      <section className={styles.page}>
        <div className="container">
          <header className={styles.header}>
            <h1 className={styles.title}>Comisión</h1>
            <p className={styles.sub}>Un solo modelo, simple y transparente. Sin planes ni suscripciones.</p>
          </header>

          <div className={styles.grid}>
            <article className={`${styles.card} ${styles.cardHi}`} style={{ gridColumn: '1 / -1', maxWidth: 480, margin: '0 auto' }}>
              <div className={styles.badge}>{commission.planBadge}</div>
              <h2 className={styles.planName}>{commission.planName}</h2>
              <div className={styles.price}>$0 por publicar · $0 mensualidad</div>
              <p className={styles.desc}>{commission.planDesc}</p>
              <p className={styles.desc}>{commission.roundingNote}</p>
              <ul className={styles.features}>
                {incluido.map((f, i) => <li key={i}>✔ {f}</li>)}
              </ul>
              <a className={styles.cta} href="/register">Crear cuenta gratis</a>
            </article>
          </div>

          <div className={styles.explainGrid}>
            <section className={styles.explain}>
              <h3 className={styles.explainTitle}>¿Por qué Rifex cobra una comisión?</h3>
              <p className={styles.explainText}>
                Mantener Rifex funcionando tiene costos reales: infraestructura y bases
                de datos, almacenamiento de fotos y archivos, envío de correos y
                notificaciones, dominios, seguridad, soporte a usuarios, impuestos, y el
                trabajo de las personas que desarrollan y mantienen la plataforma.
              </p>
              <p className={styles.explainHighlight}>
                Si tú no recibes dinero, Rifex tampoco cobra comisión.
              </p>
            </section>

            <section className={styles.explain}>
              <h3 className={styles.explainTitle}>¿Existen otros costos?</h3>
              <p className={styles.explainText}>
                Tu proveedor de pagos puede cobrar sus propias tarifas de procesamiento
                o retiro. Esas tarifas son independientes de Rifex, dependen del país,
                el proveedor y tu cuenta, y pueden cambiar sin que dependa de nosotros.
              </p>
            </section>
          </div>
        </div>
      </section>
    </>
  );
}
Planes.getLayout = (page) => (
  <Layout
    title={COMMISSION_PAGE_VISIBLE ? 'Comisión — Rifex' : 'Precios — Rifex'}
    description={COMMISSION_PAGE_VISIBLE ? page.props.commission.metaDescription : 'Precios de Warp Rent, Contratos Universales y el Asistente de IA de Rifex.'}
    canonicalPath="/planes"
  >
    {page}
  </Layout>
);


// Comisión desde la fuente central (src/lib/commissionPolicy.js), leída en el
// servidor al construir la página; el navegador solo recibe el texto.
export function getStaticProps() {
  return commissionStaticProps();
}
