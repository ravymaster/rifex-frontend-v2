// src/components/CatalogPage.jsx
// PÁGINA DE CATEGORÍA (2026-12-28): /temas, /plugins, /integraciones y
// /hosting. Mismo diseño editorial que la portada: primera franja azul tinta,
// productos en tarjetas y banda «¿Tienes una idea?». Datos en
// src/lib/rifexCatalog.js (solo productos y rutas que existen).
import Link from 'next/link';
import Layout from '@/components/Layout';
import styles from '@/styles/index.module.css';
import { ProductTile, Arrow } from '@/components/CatalogTiles';
import { CATEGORIES, SLOGAN } from '@/lib/rifexCatalog';
import { WHATSAPP_URL } from '@/lib/contactoAMedida';

export default function CatalogPage({ cat }) {
  const cols = Math.min(Math.max(cat.items.length + (cat.note ? 1 : 0), 2), 3);
  const others = CATEGORIES.filter((c) => c.id !== cat.id);
  return (
    <div className={styles.page} data-testid={`catalogo-${cat.id}`}>
      <section className={`${styles.hero} ${styles.heroCompact}`} aria-labelledby="cat-title">
        <div className={styles.wrap}>
          <p className={styles.heroEyebrow}>{cat.eyebrow}</p>
          <h1 id="cat-title" className={`${styles.title} ${styles.titleCompact}`}>
            {cat.title}<span className={styles.titleDot}>.</span>
          </h1>
          <p className={`${styles.lead} ${styles.leadCompact}`}>{cat.lead}</p>
        </div>
      </section>

      <section className={`${styles.area} ${styles.areaFirst}`} aria-label={`Productos: ${cat.title}`}>
        <div className={styles.wrap}>
          <div className={styles.tiles} style={{ '--cols': cols }}>
            {cat.items.map((it) => <ProductTile key={it.key} item={it} />)}
            {cat.note && (
              <aside className={styles.tileNote}>
                <p>{cat.note}</p>
              </aside>
            )}
          </div>
        </div>
      </section>

      <section className={`${styles.area} ${styles.areaSoft}`} aria-labelledby="otras-title">
        <div className={styles.wrap}>
          <h2 id="otras-title" className={styles.dirTitle}>También en Rifex</h2>
          <ul className={styles.dirList}>
            {others.map((c) => (
              <li key={c.id} className={styles.dirItem}>
                <Link href={c.href} className={styles.dirLink}>
                  <span className={styles.dirHead}>
                    <span className={styles.dirName}>{c.title}</span>
                    <Arrow />
                  </span>
                  <span className={styles.dirPitch}>{c.pitch}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.custom} aria-labelledby="idea-title">
        <div className={`${styles.wrap} ${styles.customInner}`}>
          <div>
            <h2 id="idea-title" className={styles.customTitle}>{SLOGAN.title}</h2>
            <p className={styles.customText}>Si no encuentras lo que buscas, lo programamos a la medida de tu negocio.</p>
          </div>
          <a href={WHATSAPP_URL} className={styles.btnPrimary} target="_blank" rel="noopener noreferrer">Cuéntanos tu idea por WhatsApp</a>
        </div>
      </section>
    </div>
  );
}

export function catalogLayout(cat) {
  return function getLayout(page) {
    return (
      <Layout title={`${cat.title} — Rifex`} description={`${cat.lead} ${SLOGAN.signature}`} canonicalPath={cat.href} headerVariant="editorial">
        {page}
      </Layout>
    );
  };
}
