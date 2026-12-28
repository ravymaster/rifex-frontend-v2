// src/pages/uso-aceptable.js
// RIFEX V4 A5 — Política de Uso Aceptable. Consecuencias descritas dentro
// de las capacidades reales de Rifex (nunca "retención de fondos", que el
// código no soporta — ver terminos.js y la corrección aplicada ahí).
// ETAPA 2 (identidad pública) — la advertencia jurídica visible se retiró
// de esta página pública; el ítem sigue vivo en
// docs/legal/RIFEX_REVISION_LEGAL_PENDIENTE.txt para revisión de abogado.
import Layout from "@/components/Layout";

export default function UsoAceptable() {
  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "24px 16px" }}>
      <h1 style={{ marginBottom: 4 }}>Uso Aceptable</h1>
      <p style={{ color: "#6B7280", marginBottom: 16 }}>Versión 1.1 · Actualizada 28/12/2026</p>

      <p>
        Esta política aplica al uso de la cuenta de Rifex y de sus productos: temas, plugins, licencias y el
        asistente de IA.
      </p>

      <section>
        <h2>Prohibido en Rifex</h2>
        <ul>
          <li>Fraude, suplantación de identidad e información falsa.</li>
          <li>Sitios, bienes, servicios o contenidos falsos, engañosos o no autorizados.</li>
          <li>Bienes o servicios ilegales o restringidos.</li>
          <li>Uso de fondos de origen ilícito o lavado de activos.</li>
          <li>Vulneración de propiedad intelectual de terceros.</li>
          <li>Contenido de odio, violencia, explotación o abuso.</li>
          <li>Spam, etiquetado masivo y automatización no autorizada.</li>
          <li>Eludir, compartir o revender licencias, o alterar el software para saltar sus controles.</li>
          <li>Uso de cuentas múltiples para evadir suspensiones.</li>
          <li>Uso del asistente de IA para engañar, suplantar o recolectar datos de terceros sin autorización.</li>
          <li>Uso de datos de tus clientes fuera de la finalidad informada.</li>
        </ul>
      </section>

      <section>
        <h2>Consecuencias</h2>
        <p>Dentro de las capacidades reales de Rifex como plataforma tecnológica, un incumplimiento verificado puede derivar en:</p>
        <ul>
          <li>Revisión de la cuenta.</li>
          <li>Suspensión de licencias, del saldo de IA o de las actualizaciones.</li>
          <li>Suspensión de la cuenta.</li>
          <li>Comunicación a la autoridad competente cuando corresponda.</li>
        </ul>
      </section>

      <p style={{ color: "#6B7280", marginTop: 24, fontSize: 13 }}>
        Rifex actualiza periódicamente sus políticas para reflejar mejoras en la plataforma y los requisitos
        aplicables en los países donde opera.
      </p>
    </main>
  );
}

UsoAceptable.getLayout = (page) => (
  <Layout
    title="Uso Aceptable — Rifex"
    description="Qué está prohibido en Rifex y qué medidas pueden aplicarse ante un incumplimiento verificado."
    canonicalPath="/uso-aceptable"
  >
    {page}
  </Layout>
);
