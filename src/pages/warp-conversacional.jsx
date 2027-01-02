// src/pages/warp-conversacional.jsx
// WARP CONVERSACIONAL — landing comercial (Sprint 1). PSCG: PUBLIC_INDEXABLE.
// Misma anatomía y sistema visual que las demás landings (ProductSections).
// - Demostración real: el asistente visible en Rifex usa Warp. Las preguntas
//   sugeridas abren el asistente y dejan la pregunta escrita; nunca se envían
//   solas (src/lib/warp/assistantPrefill.js).
// - Oferta (aprobada por Rodrigo, 2026-12-16): en WordPress el plugin se
//   descarga gratis (/wordpress#descarga); en sitios sin WordPress la
//   integración personalizada cuesta desde $150.000 CLP (sitios básicos; complejos a cotizar;
//   precios 2027-01-01, antes $29.990) y se solicita por
//   el WhatsApp oficial (src/lib/contactoOficial.js). En ambos casos el uso de
//   IA se paga con saldo prepago. Reemplaza el plan piloto de instalación +
//   mensualidad. La sección de instalación conserva id="solicitar" para los
//   enlaces existentes (portada, panel, catálogo del asistente).
// - No expone arquitectura sensible, umbrales, claves ni variables.
// - Contenido en HTML semántico y estático para que Discovery de Rifex pueda
//   leerlo cuando se reescanee (ver docs/warp/WARP_CONVERSACIONAL_SPRINT_1.md).
import Head from 'next/head';
import Link from 'next/link';
import { useState } from 'react';
import Layout from '@/components/Layout';
import RifexRelated from '@/components/RifexRelated';
import {
  ProductPage,
  ProductHero,
  ProductFeatureGrid,
  ProductSteps,
  ProductUseCases,
  ProductSecurity,
  ProductFaq,
  ProductFinalCta,
} from '@/components/product/ProductSections';
import { requestAssistantPrefill, SUGGESTED_QUESTIONS } from '@/lib/warp/assistantPrefill';
import { buildServiceJsonLd, buildFaqJsonLd } from '@/lib/productJsonLd';
import { canonicalUrl } from '@/lib/publicMetadata';
import { WHATSAPP_URL_BASE } from '@/lib/contactoOficial';
import landing from '@/styles/productLanding.module.css';
import styles from '@/styles/warpConversacional.module.css';

const ACCENT = '#4f8ef7';

export const PAGE_TITLE = 'Asistente de IA para tu sitio web | Rifex';
export const PAGE_DESCRIPTION = 'Asistente de inteligencia artificial para sitios web que conoce la información autorizada de tu negocio, orienta a tus visitantes y mantiene controlados el consumo y los costos. Plugin gratis para WordPress o instalación asistida para otros sitios; el uso de IA se paga con saldo prepago.';

export const WHAT_IT_DOES = [
  { icon: '📚', title: 'Responde información autorizada', desc: 'Contesta solo con la información que tu negocio aprobó publicar, no con suposiciones.' },
  { icon: '🧭', title: 'Orienta a tus visitantes', desc: 'Guía hacia las páginas, productos o servicios correctos de tu sitio.' },
  { icon: '🚦', title: 'Trabaja con límites', desc: 'Cada conversación tiene límites de uso para evitar abusos.' },
  { icon: '💰', title: 'Controla el gasto', desc: 'El uso de la IA se paga con saldo prepago: recargas y el consumo se descuenta de tu saldo.' },
  { icon: '🔒', title: 'Cada cliente, aislado', desc: 'La información y el uso de cada sitio se mantienen separados de los demás.' },
];

export const FEATURES = [
  { icon: '📝', title: 'Contenido', desc: 'Responde con el contenido autorizado de tu sitio: servicios, políticas y preguntas frecuentes.' },
  { icon: '🗺️', title: 'Navegación', desc: 'Entrega enlaces directos a las páginas de tu propio sitio.' },
  { icon: '🛍️', title: 'Catálogos', desc: 'Presenta productos, servicios o actividades publicados.' },
  { icon: '📅', title: 'Disponibilidad', desc: 'Informa disponibilidad cuando tu sitio ofrece esa capacidad de forma segura.' },
  { icon: '⚖️', title: 'Comparación', desc: 'Ayuda a comparar opciones con la información publicada.' },
  { icon: '📨', title: 'Derivación a formularios', desc: 'Lleva a tus formularios de contacto, cotización o inscripción.' },
  { icon: '🛡️', title: 'Límites y seguridad', desc: 'Límites de uso, consumo con saldo prepago y apagado inmediato si lo necesitas.' },
];

export const STEPS = [
  { title: 'Instala el asistente', desc: 'En WordPress, descarga el plugin gratis e instálalo. En otros sitios, solicita la instalación asistida por WhatsApp.' },
  { title: 'Define la información autorizada', desc: 'Eliges qué puede responder el asistente y qué no.' },
  { title: 'Prueba', desc: 'Revisa respuestas, enlaces y límites antes de abrirlo al público.' },
  { title: 'Recarga saldo y activa', desc: 'El uso de la IA se paga con saldo prepago. El asistente se activa en tu dominio verificado.' },
];

export const SECURITY = [
  'Saldo prepago: el uso de la IA se descuenta del saldo que recargas.',
  'Límites de consumo por visitante y por sitio para evitar abusos.',
  'Token Guard: protección del consumo de la inteligencia artificial.',
  'Aislamiento: la información y el uso de cada cliente se mantienen separados.',
  'Apagado: el asistente se puede desactivar en cualquier momento.',
  'Registros minimizados: guardamos solo lo necesario para operar y proteger el servicio.',
];

export const COMPATIBILITY = [
  { icon: '🧩', title: 'WordPress', desc: 'Plugin gratuito: lo descargas y lo instalas tú.' },
  { icon: '⚛️', title: 'Next.js / React', desc: 'Integración personalizada desde $150.000 CLP.' },
  { icon: '🐘', title: 'PHP y sitios tradicionales', desc: 'Integración personalizada desde $150.000 CLP.' },
  { icon: '🧪', title: 'Plataformas personalizadas', desc: 'Proyectos complejos: cotización personalizada.' },
];

export const WORDPRESS_DOWNLOAD_PATH = '/wordpress#descarga';
export const INSTALL_WHATSAPP_MESSAGE = 'Hola, vi en Rifex el Asistente de IA. Quiero solicitar la instalación asistida en mi sitio.';
export const INSTALL_WHATSAPP_URL = `${WHATSAPP_URL_BASE}?text=${encodeURIComponent(INSTALL_WHATSAPP_MESSAGE)}`;

export const INSTALL_OPTIONS = {
  wordpress: {
    label: 'WordPress',
    price: 'Gratis',
    text: 'Si usas WordPress, descarga el plugin gratis y usa la IA con saldo prepago. Si prefieres que lo instalemos nosotros: desde $100.000 CLP.',
    cta: 'Descargar plugin para WordPress',
  },
  assisted: {
    label: 'Sitios sin WordPress',
    price: 'Desde $150.000 CLP',
    priceNote: 'Sitios básicos',
    text: 'Si tu sitio usa otra tecnología, la integración personalizada cuesta desde $150.000 CLP para sitios básicos. Los proyectos complejos se cotizan. El uso de IA se paga con saldo prepago.',
    cta: 'Solicitar instalación por WhatsApp',
  },
};

export const LIMITS = [
  'Comienza en modo de solo lectura: informa, orienta y deriva.',
  'No compra, no reserva ni modifica datos sin una integración adicional acordada.',
  'La activación queda sujeta a la verificación del dominio.',
];

export const FAQ = [
  { q: '¿Qué es el Asistente de IA?', a: 'Es un asistente de inteligencia artificial para sitios web que responde con la información autorizada de tu negocio y orienta a tus visitantes, con consumo y costos controlados.' },
  { q: '¿El asistente de Rifex es una demostración real?', a: 'Sí. El asistente que ves en Rifex funciona con Warp. Puedes probarlo con las preguntas sugeridas de esta página.' },
  { q: '¿Cuánto cuesta?', a: 'En WordPress, el plugin se descarga gratis. Instalarlo tú mismo no cuesta nada; la instalación asistida en WordPress cuesta desde $100.000 CLP. En sitios con otra tecnología, la integración personalizada cuesta desde $150.000 CLP para sitios básicos. Los proyectos complejos (más de 10 páginas, integraciones especiales o asistencia presencial) se cotizan. En todos los casos, el uso de la IA se paga con saldo prepago.' },
  { q: '¿Cómo se paga el uso de la IA?', a: 'Con saldo prepago: recargas saldo y el consumo de la IA se descuenta de él.' },
  { q: '¿Cómo solicito la instalación asistida?', a: 'Escríbenos por el WhatsApp oficial de Rifex con el botón «Solicitar instalación por WhatsApp». En WordPress cuesta desde $100.000 CLP; en sitios con otra tecnología, desde $150.000 CLP para sitios básicos. Los proyectos complejos se cotizan.' },
  { q: '¿Puede comprar, reservar o cambiar datos de mi sitio?', a: 'No. Comienza en solo lectura. Cualquier acción adicional requiere una integración acordada.' },
  { q: '¿Funciona con WordPress?', a: 'Sí. Descargas el plugin gratis y lo instalas tú. Para Next.js/React, PHP y sitios tradicionales ofrecemos la instalación asistida; las plataformas personalizadas se evalúan caso a caso.' },
];

function DemoSection() {
  const [notice, setNotice] = useState('');
  const onAsk = (question) => {
    const ok = requestAssistantPrefill(question);
    setNotice(ok
      ? `Dejamos la pregunta «${question}» escrita en el asistente. Revísala y envíala cuando quieras.`
      : 'El asistente no está disponible en este momento. Inténtalo más tarde.');
  };
  return (
    <section id="demostracion" className={landing.section} aria-labelledby="demo-title">
      <div className={landing.sectionHead}>
        <h2 id="demo-title" className={landing.sectionTitle}>Pruébalo aquí mismo</h2>
        <p className={landing.sectionSubtitle}>
          El asistente que ves en Rifex funciona con Warp. Elige una pregunta: la dejaremos escrita en el asistente y tú decides si la envías.
        </p>
      </div>
      <div className={styles.demoGrid}>
        {SUGGESTED_QUESTIONS.map((q) => (
          <button key={q} type="button" className={styles.demoButton} onClick={() => onAsk(q)}>
            {q}
          </button>
        ))}
      </div>
      <p className={styles.demoNotice} role="status" aria-live="polite">{notice}</p>
    </section>
  );
}

function InstallSection() {
  const { wordpress, assisted } = INSTALL_OPTIONS;
  return (
    <section id="solicitar" className={landing.section} aria-labelledby="instalar-title">
      <div className={landing.sectionHead}>
        <h2 id="instalar-title" className={landing.sectionTitle}>Instala Warp en tu sitio</h2>
        <p className={landing.sectionSubtitle}>Elige según la tecnología de tu sitio. En ambos casos, el uso de IA se paga con saldo prepago.</p>
      </div>
      <div className={styles.installGrid}>
        <div className={styles.planCard}>
          <p className={styles.planLabel}>{wordpress.label}</p>
          <p className={styles.planPrice}>{wordpress.price}</p>
          <p className={styles.installText}>{wordpress.text}</p>
          <Link href={WORDPRESS_DOWNLOAD_PATH} className={landing.btnPrimary}>{wordpress.cta}</Link>
        </div>
        <div className={styles.planCard}>
          <p className={styles.planLabel}>{assisted.label}</p>
          <p className={styles.planPrice}>{assisted.price}</p>
          <p className={styles.planBadge}>{assisted.priceNote}</p>
          <p className={styles.installText}>{assisted.text}</p>
          <a href={INSTALL_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={landing.btnPrimary}>{assisted.cta}</a>
        </div>
      </div>
    </section>
  );
}

export default function WarpConversacionalLanding() {
  const url = canonicalUrl('/warp-conversacional');
  const serviceJsonLd = buildServiceJsonLd({ name: 'Asistente de IA para tu sitio web', description: PAGE_DESCRIPTION, url });
  const faqJsonLd = buildFaqJsonLd(FAQ);

  return (
    <Layout title={PAGE_TITLE} description={PAGE_DESCRIPTION} canonicalPath="/warp-conversacional">
      <Head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      </Head>
      <ProductPage accent={ACCENT}>
        <ProductHero
          eyebrow="RIFEX · ASISTENTE DE IA"
          title="Asistente de IA para tu sitio web"
          subtitle="Convierte tu sitio web en un asistente que realmente conoce tu negocio: responde con la información autorizada, orienta a tus visitantes y mantiene controlados el consumo y los costos."
          primaryCta={{ label: 'Ver demostración', href: '#demostracion' }}
          secondaryCta={{ label: 'Instalar en mi sitio', href: '#solicitar' }}
          chips={[
            { value: 'Gratis', label: 'Plugin para WordPress' },
            { value: 'Desde $150.000', label: 'Integración en otros sitios' },
            { value: 'Prepago', label: 'Uso de IA' },
          ]}
        />
        <ProductFeatureGrid title="Qué hace" subtitle="Un asistente para tu sitio que responde con lo que tu negocio autoriza." items={WHAT_IT_DOES} />
        <DemoSection />
        <ProductFeatureGrid title="Funciones" subtitle="Lo que puede hacer en tu sitio." items={FEATURES} />
        <ProductSteps title="Cómo funciona" steps={STEPS} />
        <ProductSecurity title="Seguridad y control" items={SECURITY} />
        <ProductUseCases title="Compatibilidad" subtitle="Funciona con la mayoría de los sitios web." items={COMPATIBILITY} />
        <InstallSection />
        <ProductSecurity title="Límites del asistente" items={LIMITS} />
        <ProductFaq title="Preguntas frecuentes" items={FAQ} />

        <ProductFinalCta
          title="¿Quieres un asistente que conozca tu negocio?"
          subtitle="Descarga el plugin gratis para WordPress o solicita la instalación asistida para tu sitio."
          cta={{ label: 'Ver cómo instalarlo', href: '#solicitar' }}
          note="¿Tienes dudas?"
          noteLink={{ label: 'Escríbenos →', href: '/contacto' }}
        />
        <RifexRelated className={styles.related} exclude={['/warp-conversacional']} extra={[{ href: '/terminos', label: 'Términos' }]} />
      </ProductPage>
    </Layout>
  );
}
