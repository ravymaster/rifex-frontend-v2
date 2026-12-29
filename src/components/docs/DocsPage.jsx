// src/components/docs/DocsPage.jsx
// Página de documentación de Rifex (/documentacion/*), con la anatomía de las
// documentaciones de frameworks: menú lateral por grupos, contenido con pasos
// numerados y avisos, índice «En esta página» y anterior/siguiente.
// Solo texto y enlaces; el contenido vive en src/lib/docs/docsContent.js.
import Link from 'next/link';
import Layout from '@/components/Layout';
import { docsNavGroups, docsNeighbors, docsPath, findDocsPage } from '@/lib/docs/docsContent';
import styles from '@/styles/docs.module.css';

function DocLink({ href, external, download, children, className }) {
  if (download) return <a href={href} className={className} download={download}>{children}</a>;
  if (external || /^(https?:|mailto:|tel:)/.test(href)) {
    const blank = /^https?:/.test(href);
    return <a href={href} className={className} {...(blank ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{children}</a>;
  }
  return <Link href={href} className={className}>{children}</Link>;
}

function Block({ block }) {
  if (block.p) return <p className={styles.p}>{block.p}</p>;
  if (block.steps) {
    return (
      <ol className={styles.steps}>
        {block.steps.map((s) => <li key={s}>{s}</li>)}
      </ol>
    );
  }
  if (block.list) {
    return (
      <ul className={styles.list}>
        {block.list.map((s) => <li key={s}>{s}</li>)}
      </ul>
    );
  }
  if (block.note) {
    const tone = block.tone === 'warning' ? styles.calloutWarning : block.tone === 'danger' ? styles.calloutDanger : styles.calloutInfo;
    return <div className={`${styles.callout} ${tone}`} role="note">{block.note}</div>;
  }
  if (block.links) {
    return (
      <ul className={styles.linkList}>
        {block.links.map((l) => (
          <li key={l.href}><DocLink href={l.href} external={l.external} download={l.download} className={styles.linkBtn}>{l.label} →</DocLink></li>
        ))}
      </ul>
    );
  }
  if (block.defs) {
    return (
      <dl className={styles.defs}>
        {block.defs.map(([t, d]) => (
          <div key={t} className={styles.defRow}>
            <dt>{t}</dt>
            <dd>{d}</dd>
          </div>
        ))}
      </dl>
    );
  }
  if (block.cards) {
    return (
      <div className={styles.cards}>
        {block.cards.map((c) => (
          <Link key={c.href} href={c.href} className={styles.card}>
            <strong>{c.title}</strong>
            <span>{c.text}</span>
          </Link>
        ))}
      </div>
    );
  }
  return null;
}

function Sidebar({ current }) {
  const groups = docsNavGroups();
  const list = (
    <nav aria-label="Documentación" className={styles.navInner}>
      {groups.map((g) => (
        <div key={g.title} className={styles.navGroup}>
          <p className={styles.navGroupTitle}>{g.title}</p>
          <ul>
            {g.pages.map((p) => (
              <li key={p.href}>
                <Link href={p.href} className={p.slug === current ? styles.navActive : styles.navLink} aria-current={p.slug === current ? 'page' : undefined}>
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
  return (
    <aside className={styles.sidebar}>
      <details className={styles.navMobile}>
        <summary>Menú de la documentación</summary>
        {list}
      </details>
      <div className={styles.navDesktop}>{list}</div>
    </aside>
  );
}

export default function DocsPage({ slug }) {
  const page = findDocsPage(slug);
  const { prev, next } = docsNeighbors(slug);
  return (
    <Layout title={page.slug ? `${page.title} — Documentación | Rifex` : 'Documentación | Rifex'} description={page.description} canonicalPath={docsPath(page.slug)}>
      <div className={styles.wrap}>
        <Sidebar current={page.slug} />
        <article className={styles.main}>
          <p className={styles.eyebrow}>Documentación</p>
          <h1 className={styles.h1}>{page.title}</h1>
          <p className={styles.lead}>{page.lead}</p>
          {page.sections.map((s) => (
            <section key={s.id} id={s.id} className={styles.section} aria-labelledby={`${s.id}-t`}>
              <h2 id={`${s.id}-t`} className={styles.h2}>
                <a href={`#${s.id}`} className={styles.anchor}>{s.title}</a>
              </h2>
              {s.blocks.map((b, i) => <Block key={i} block={b} />)}
            </section>
          ))}
          <nav className={styles.pager} aria-label="Guía anterior y siguiente">
            {prev ? <Link href={docsPath(prev.slug)} className={styles.pagerLink}><span>Anterior</span>{prev.navTitle}</Link> : <span />}
            {next ? <Link href={docsPath(next.slug)} className={`${styles.pagerLink} ${styles.pagerNext}`}><span>Siguiente</span>{next.navTitle}</Link> : <span />}
          </nav>
        </article>
        <aside className={styles.toc} aria-label="En esta página">
          <p className={styles.tocTitle}>En esta página</p>
          <ul>
            {page.sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>)}
          </ul>
        </aside>
      </div>
    </Layout>
  );
}
