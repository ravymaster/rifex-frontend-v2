// src/pages/ia/index.jsx
// /ia — entrada PÚBLICA al asistente de IA de Rifex (2026-12-16; el panel
// privado de operación de Warp vive en /admin/ia).
// - Un único botón, «Hablar con el Asistente Rifex», que abre el asistente
//   general de Rifex: UNA sola conversación, la misma del botón flotante.
// - Entrada en Warp: la ruta /api/warp/chat SIN cabecera de agente, que según
//   el Notebook (RESPUESTA_NOTEBOOK_AGENTES_IA_2026-12-16) atiende
//   Conversacional. Consultor no se ofrece aquí; su ruta sigue cerrada
//   mientras esté oculto en /admin/ia.
// - Disponible solo si Conversacional está visible en /admin/ia (tabla
//   ia_public_agents, leída en el servidor; si la lectura falla, valores por
//   defecto de src/lib/iaAgents.js).
// - El chat público solo usa capacidades públicas: navegación, ayuda y catálogo
//   público (PUBLIC_CHAT_CAPABILITIES). No lee pedidos, contratos de clientes
//   ni datos personales.
// - Enlaces antiguos al panel (/ia?vista=…) se redirigen a /admin/ia.
import Link from 'next/link';
import { useState } from 'react';
import Layout from '@/components/Layout';
import { ProductPage, ProductHero } from '@/components/product/ProductSections';
import { publicIaAgents } from '@/lib/iaAgents';
import { requestAssistantOpen } from '@/lib/warp/assistantGlobal';
import landing from '@/styles/productLanding.module.css';
import styles from '@/styles/warpConversacional.module.css';

export const IA_PAGE_TITLE = 'Asistente Rifex | Rifex';
export const IA_PAGE_DESCRIPTION = 'Habla con el Asistente Rifex: te orienta por el sitio, responde preguntas de ayuda y te cuenta qué servicios ofrece Rifex.';
export const IA_BUTTON_LABEL = 'Hablar con el Asistente Rifex';
export const IA_ENTRY_AGENT = 'conversacional';

export async function getServerSideProps(ctx) {
  const vista = ctx.query?.vista;
  if (typeof vista === 'string' && vista) {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(ctx.query)) if (typeof v === 'string') qs.set(k, v);
    return { redirect: { destination: `/admin/ia?${qs.toString()}`, permanent: false } };
  }
  let rows = null;
  try {
    const { supabaseAdmin } = await import('@/lib/supabaseAdmin');
    const { data, error } = await supabaseAdmin.from('ia_public_agents').select('agent_key, visible');
    rows = error ? null : data;
  } catch {
    rows = null;
  }
  ctx.res.setHeader('Cache-Control', 'no-store');
  const available = publicIaAgents(rows).some((a) => a.key === IA_ENTRY_AGENT && a.available);
  return { props: { available } };
}

export default function IaEntrada({ available }) {
  const [notice, setNotice] = useState('');
  const onOpen = () => {
    const ok = requestAssistantOpen();
    setNotice(ok ? '' : 'El asistente no está disponible en este momento. Inténtalo más tarde.');
  };
  return (
    <Layout title={IA_PAGE_TITLE} description={IA_PAGE_DESCRIPTION} canonicalPath="/ia" noindex>
      <ProductPage accent="#4f8ef7">
        <ProductHero
          eyebrow="RIFEX · ASISTENTE DE IA"
          title="Asistente Rifex"
          subtitle="Te orienta por el sitio, responde preguntas de ayuda y te cuenta qué servicios ofrece Rifex. Usa solo información pública: no accede a pedidos, contratos de clientes ni datos personales."
        />
        <section id="asistente" className={landing.section} aria-labelledby="asistente-title">
          <div className={styles.planCard} data-testid="ia-asistente" style={{ maxWidth: 460 }}>
            <h2 id="asistente-title" className={styles.planPrice}>Asistente Rifex</h2>
            {available ? (
              <button type="button" className={landing.btnPrimary} onClick={onOpen}>{IA_BUTTON_LABEL}</button>
            ) : (
              <p className={styles.planBadge}>El asistente no está disponible por ahora.</p>
            )}
            <p className={styles.demoNotice} role="status" aria-live="polite">{notice}</p>
          </div>
        </section>
        <p className={styles.related}>
          ¿Quieres un asistente en tu propio sitio? <Link href="/warp-conversacional">Asistente de IA para tu sitio web</Link> · <Link href="/contacto">Contacto</Link>
        </p>
      </ProductPage>
    </Layout>
  );
}
