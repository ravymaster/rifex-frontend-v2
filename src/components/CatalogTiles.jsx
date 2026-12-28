// src/components/CatalogTiles.jsx
// Tarjetas del catálogo (portada y páginas /temas, /plugins, /integraciones,
// /hosting). Estilos de la portada editorial (src/styles/index.module.css).
import Link from 'next/link';
import styles from '@/styles/index.module.css';

export function Arrow() {
  return <span aria-hidden="true" className={styles.arrow}>→</span>;
}

export function Check() {
  return (
    <svg className={styles.check} viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
      <path d="M5 10.5l3.2 3.2L15 6.8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Actions({ actions, onInk = false }) {
  return (
    <div className={styles.actions}>
      {actions.map((ac) => (
        <Link
          key={ac.href + ac.label}
          href={ac.href}
          className={ac.primary ? (onInk ? styles.btnLight : styles.btnInk) : (onInk ? styles.linkLight : styles.linkInk)}
        >
          {ac.label} {!ac.primary && <Arrow />}
        </Link>
      ))}
    </div>
  );
}

// Producto dentro de un área: nombre, estado, descripción, funciones y
// acciones al pie (alineadas entre productos de la misma fila).
export function ProductTile({ item }) {
  return (
    <article className={item.wide ? `${styles.tile} ${styles.tileWide}` : styles.tile}>
      <div className={styles.tileHead}>
        <span className={item.statusTone === 'accent' ? `${styles.status} ${styles.statusAccent}` : styles.status}>{item.status}</span>
        <h3 className={styles.tileTitle}>{item.title}</h3>
      </div>
      <p className={styles.tileText}>{item.text}</p>
      {item.bullets && (
        <ul className={styles.tileList}>
          {item.bullets.map((x) => <li key={x}><Check />{x}</li>)}
        </ul>
      )}
      {item.available && <p className={styles.tileMeta}><strong>Disponible:</strong> {item.available}</p>}
      {item.features && (
        <ul className={styles.tags} aria-label={`Funciones de ${item.title}`}>
          {item.features.map((f) => <li key={f.title}>{f.title}</li>)}
        </ul>
      )}
      <Actions actions={item.actions} />
    </article>
  );
}

