// src/pages/reembolsos.js
// Rifex 2027 (2026-12-28): solo licencias y saldo de IA.
import Layout from "@/components/Layout";

export default function Reembolsos() {
  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "24px 16px" }}>
      <h1 style={{ marginBottom: 4 }}>Cancelaciones y devoluciones</h1>
      <p style={{ color: "#6B7280", marginBottom: 16 }}>Versión 1.1 · Actualizada 28/12/2026 (versión 1.0 publicada el 01/09/2026)</p>

      <section>
        <h2>Licencias de software</h2>
        <p>
          La licencia de Contratos Universales tiene garantía de devolución de 14 días desde la compra. Pídela desde{" "}
          <a href="/contacto">Contacto</a> o a <a href="mailto:rifex.contacto@gmail.com">rifex.contacto@gmail.com</a>, indicando
          el sitio donde la compraste. Warp Rent y el plugin del Asistente de IA son gratis: no hay cobro que devolver.
        </p>
      </section>

      <section>
        <h2>Saldo de IA</h2>
        <p>
          Si tienes un problema con una recarga de saldo de IA, escríbenos desde <a href="/contacto">Contacto</a> con la
          fecha y el monto. Cada caso se revisa individualmente.
        </p>
      </section>

      <section>
        <h2>Pago rechazado o cobro duplicado</h2>
        <p>
          Si un pago fue rechazado o quedó pendiente, no se te cobra. Ante un cobro duplicado o un error de pago,
          escríbenos con evidencia (comprobante, fecha y monto) a través de <a href="/reportar">Reportar</a> o a{" "}
          <a href="mailto:rifex.contacto@gmail.com">rifex.contacto@gmail.com</a>. Cada caso se revisa individualmente.
        </p>
      </section>

    </main>
  );
}

Reembolsos.getLayout = (page) => (
  <Layout
    title="Cancelaciones y devoluciones — Rifex"
    description="Devoluciones de licencias y saldo de IA en Rifex, y qué hacer ante un pago rechazado o un cobro duplicado."
    canonicalPath="/reembolsos"
  >
    {page}
  </Layout>
);
