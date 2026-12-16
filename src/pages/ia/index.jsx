// src/pages/ia/index.jsx
// /ia — entrada PÚBLICA para elegir agente de IA (desde 2026-12-16; el panel
// privado de operación de Warp se movió a /admin/ia).
// - No requiere sesión. Muestra solo los agentes que un administrador dejó
//   visibles en /admin/ia (tabla ia_public_agents, leída en el servidor con el
//   service role; si la lectura falla, valores por defecto de src/lib/iaAgents.js).
// - Conversacional abre el asistente global de Rifex (Warp) con una pregunta
//   sugerida escrita, sin enviarla. Consultor abre su propio widget
//   (src/components/ia/ConsultorChat.js) contra /api/warp/chat-consultor, con
//   conversación separada; su ruta exige que Consultor esté visible.
// - El chat público solo usa capacidades públicas: navegación, ayuda y catálogo
//   público (PUBLIC_CHAT_CAPABILITIES). No lee pedidos, contratos de clientes
//   ni datos personales.
// - Enlaces antiguos al panel (/ia?vista=…) se redirigen a /admin/ia, que exige
//   administrador en el servidor.
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Layout from '@/components/Layout';
import { ProductPage, ProductHero } from '@/components/product/ProductSections';
import { publicIaAgents } from '@/lib/iaAgents';
import { requestAssistantPrefill } from '@/lib/warp/assistantPrefill';
import { openConsultorChat, startPanelCoordinator } from '@/components/ia/ConsultorChat';
import landing from '@/styles/productLanding.module.css';
import styles from '@/styles/warpConversacional.module.css';

export const IA_PAGE_TITLE = 'Elige tu asistente de IA | Rifex';
export const IA_PAGE_DESCRIPTION = 'Elige el agente de inteligencia artificial de Rifex con el que quieres conversar.';
export const CONVERSACIONAL_PREFILL = '¿Qué servicios ofrece Rifex?';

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
  return { props: { agents: publicIaAgents(rows) } };
}

function AgentCard({ agent }) {
  const [notice, setNotice] = useState('');
  const onOpen = async () => {
    if (agent.key === 'consultor') {
      // Widget propio (abajo a la izquierda), con su propia conversación.
      const ok = await openConsultorChat();
      setNotice(ok
        ? 'Abrimos el Consultor abajo a la derecha. Su conversación es independiente del asistente general.'
        : 'El Consultor no está disponible en este momento. Inténtalo más tarde.');
      return;
    }
    const ok = requestAssistantPrefill(CONVERSACIONAL_PREFILL);
    setNotice(ok
      ? `Abrimos el asistente con la pregunta «${CONVERSACIONAL_PREFILL}» escrita. Puedes cambiarla antes de enviarla.`
      : 'El asistente no está disponible en este momento. Inténtalo más tarde.');
  };
  return (
    <div className={styles.planCard} data-testid={`ia-agente-${agent.key}`}>
      <p className={styles.planLabel}>Agente</p>
      <p className={styles.planPrice}>{agent.name}</p>
      <p className={styles.installText}>{agent.description}</p>
      {agent.available ? (
        <button type="button" className={landing.btnPrimary} onClick={onOpen}>Conversar con {agent.name}</button>
      ) : (
        <p className={styles.planBadge}>Aún no disponible</p>
      )}
      <p className={styles.demoNotice} role="status" aria-live="polite">{notice}</p>
    </div>
  );
}

export default function IaEntrada({ agents }) {
  // Un solo chat abierto a la vez: al abrir un agente, el otro se minimiza
  // y conserva su conversación.
  useEffect(() => startPanelCoordinator(), []);
  return (
    <Layout title={IA_PAGE_TITLE} description={IA_PAGE_DESCRIPTION} canonicalPath="/ia" noindex>
      <ProductPage accent="#4f8ef7">
        <ProductHero
          eyebrow="RIFEX · ASISTENTES DE IA"
          title="Elige tu asistente de IA"
          subtitle="Conversa con el agente que necesites. Responde con la información pública de Rifex: navegación del sitio, ayuda y servicios. No accede a pedidos, contratos de clientes ni datos personales."
        />
        <section id="agentes" className={landing.section} aria-labelledby="agentes-title">
          <div className={landing.sectionHead}>
            <h2 id="agentes-title" className={landing.sectionTitle}>Agentes disponibles</h2>
          </div>
          {agents.length > 0 ? (
            <div className={styles.agentList}>
              {agents.map((a) => <AgentCard key={a.key} agent={a} />)}
            </div>
          ) : (
            <p className={landing.sectionSubtitle}>Por ahora no hay agentes disponibles.</p>
          )}
        </section>
        <p className={styles.related}>
          ¿Quieres un asistente en tu propio sitio? <Link href="/warp-conversacional">Asistente de IA para tu sitio web</Link> · <Link href="/contacto">Contacto</Link>
        </p>
      </ProductPage>
    </Layout>
  );
}
