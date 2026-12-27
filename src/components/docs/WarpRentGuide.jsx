// src/components/docs/WarpRentGuide.jsx
// Guía «Warp Rent desde cero» con anatomía de documentación de framework «vieja escuela»:
// columna izquierda fija con el índice de pasos numerado (el actual resaltado, colapsable en
// celular con «Pasos») y columna derecha con el proceso, avisos, capturas y Anterior/Siguiente.
// El contenido vive en src/lib/docs/warpRentGuide.js.
import Link from 'next/link';
import Layout from '@/components/Layout';
import { WARP_RENT_STEPS, WARP_RENT_GUIDE_VERSIONS, findWarpRentStep, inlineParts, warpRentStepPath } from '@/lib/docs/warpRentGuide';
import docs from '@/styles/docs.module.css';
import styles from '@/styles/warpRentGuide.module.css';

function Rich({ text }) {
  return inlineParts(text).map((p, i) => {
    if (p.t === 'strong') return <strong key={i}>{p.v}</strong>;
    if (p.t === 'code') return <code key={i} className={styles.code}>{p.v}</code>;
    return <span key={i}>{p.v}</span>;
  });
}

const TONES = { warning: docs.calloutWarning, danger: docs.calloutDanger, why: styles.calloutWhy, info: docs.calloutInfo };

function Block({ block }) {
  if (block.p) return <p className={docs.p}><Rich text={block.p} /></p>;
  if (block.steps) return <ol className={docs.steps}>{block.steps.map((s) => <li key={s}><Rich text={s} /></li>)}</ol>;
  if (block.list) return <ul className={docs.list}>{block.list.map((s) => <li key={s}><Rich text={s} /></li>)}</ul>;
  if (block.note) {
    return (
      <div className={`${docs.callout} ${TONES[block.tone] || docs.calloutInfo}`} role="note">
        {block.title ? <strong className={styles.calloutTitle}>{block.title}</strong> : null}
        <Rich text={block.note} />
      </div>
    );
  }
  if (block.figure) {
    const f = block.figure;
    return (
      <figure className={styles.figure}>
        <div className={f.dark ? styles.figureDark : styles.figureFrame}>
          <img src={f.src} alt={f.alt} width={f.width} height={f.height} loading="lazy" decoding="async" />
        </div>
        {f.caption ? <figcaption><Rich text={f.caption} /></figcaption> : null}
      </figure>
    );
  }
  if (block.pending) {
    return (
      <div className={styles.pending} role="note">
        <span>Captura pendiente</span>
        {block.pending}
      </div>
    );
  }
  if (block.code) return <pre className={styles.pre}><code>{block.code}</code></pre>;
  if (block.table) {
    return (
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead><tr>{block.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
          <tbody>
            {block.table.rows.map((r) => (
              <tr key={r[0]}>{r.map((c, i) => <td key={i}><Rich text={c} /></td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  if (block.faq) {
    return (
      <div className={styles.faq}>
        {block.faq.map(([q, a]) => (
          <details key={q} className={styles.faqItem}>
            <summary><Rich text={q} /></summary>
            <p><Rich text={a} /></p>
          </details>
        ))}
      </div>
    );
  }
  if (block.links) {
    return (
      <ul className={docs.linkList}>
        {block.links.map((l) => <li key={l.href}><Link href={l.href} className={docs.linkBtn}>{l.label} →</Link></li>)}
      </ul>
    );
  }
  return null;
}

function Wizard({ current }) {
  const list = (
    <ol className={styles.wizard}>
      {WARP_RENT_STEPS.map((s, i) => {
        const state = s.slug === current.slug ? styles.stepCurrent : i + 1 < current.number ? styles.stepDone : styles.stepTodo;
        return (
          <li key={s.slug}>
            <Link href={warpRentStepPath(s.slug)} className={`${styles.stepLink} ${state}`} aria-current={s.slug === current.slug ? 'step' : undefined}>
              <span className={styles.stepNum}>{i + 1}</span>
              <span className={styles.stepLabel}>{s.nav}{s.important ? <em className={styles.badge}>Obligatorio</em> : null}</span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
  return (
    <aside className={styles.sidebar} aria-label="Pasos de la guía">
      <details className={styles.mobile}>
        <summary>Pasos · {current.number} de {current.total}</summary>
        {list}
      </details>
      <div className={styles.desktop}>
        <p className={styles.sideTitle}>Warp Rent desde cero</p>
        <p className={styles.sideMeta}>Tema {WARP_RENT_GUIDE_VERSIONS.theme} · Core {WARP_RENT_GUIDE_VERSIONS.core}</p>
        {list}
        <Link href="/documentacion" className={styles.sideBack}>← Toda la documentación</Link>
      </div>
    </aside>
  );
}

export default function WarpRentGuide({ slug }) {
  const found = findWarpRentStep(slug) || findWarpRentStep(WARP_RENT_STEPS[0].slug);
  const { step, number, total, prev, next } = found;
  return (
    <Layout
      title={`${number}. ${step.title} — Guía Warp Rent | Rifex`}
      description={step.lead}
      canonicalPath={warpRentStepPath(step.slug)}
      noindex
    >
      <div className={styles.wrap}>
        <Wizard current={found} />
        <article className={styles.main}>
          <p className={docs.eyebrow}>Guía Warp Rent · Paso {number} de {total}</p>
          <h1 className={docs.h1}>{step.title}</h1>
          <p className={styles.meta}>Tiempo estimado: {step.minutes} min</p>
          <p className={docs.lead}>{step.lead}</p>
          {step.important ? <p className={styles.importantBanner}>Paso obligatorio: sin esto las reservas y las cuentas no avisan a nadie.</p> : null}
          {step.blocks.map((b, i) => <Block key={i} block={b} />)}
          {step.tips?.length ? (
            <section className={styles.tips} aria-labelledby="tips-t">
              <h2 id="tips-t" className={styles.tipsTitle}>Cosas a tener en cuenta</h2>
              <ul className={docs.list}>{step.tips.map((t) => <li key={t}><Rich text={t} /></li>)}</ul>
            </section>
          ) : null}
          <nav className={docs.pager} aria-label="Paso anterior y siguiente">
            {prev ? <Link href={warpRentStepPath(prev.slug)} className={docs.pagerLink}><span>← Anterior</span>{prev.nav}</Link> : <span />}
            {next ? <Link href={warpRentStepPath(next.slug)} className={`${docs.pagerLink} ${docs.pagerNext}`}><span>Siguiente →</span>{next.nav}</Link> : <span />}
          </nav>
        </article>
      </div>
    </Layout>
  );
}
