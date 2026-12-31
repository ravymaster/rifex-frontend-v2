// src/pages/reembolsos.js
// Rifex 2027 (2026-12-28): solo licencias y saldo de IA.
// 2026-12-30 (v1.2): saldo sin vencimiento, devolución solo en casos definidos y derechos del consumidor.
import Layout from "@/components/Layout";

export default function Reembolsos() {
  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "24px 16px" }}>
      <h1 style={{ marginBottom: 4 }}>Cancelaciones y devoluciones</h1>
      <p style={{ color: "#6B7280", marginBottom: 16 }}>Versión 1.2 · Actualizada 30/12/2026: saldo de IA (versión 1.0 publicada el 01/09/2026)</p>

      <section>
        <h2>Licencias de software</h2>
        <p>
          La licencia de Contratos Universales tiene garantía de devolución de 14 días desde la compra. Pídela desde{" "}
          <a href="/contacto">Contacto</a> o a <a href="mailto:rifex.contacto@gmail.com">rifex.contacto@gmail.com</a>, indicando
          el sitio donde la compraste. Warp Rent y el plugin Warp Assistant son gratis: no hay cobro que devolver.
        </p>
      </section>

      <section id="saldo-ia">
        <h2>Saldo de IA</h2>
        <ul>
          <li><strong>No vence.</strong> El saldo prepago que recargas en Warp Assistant mediante PayPal no tiene fecha de vencimiento.</li>
          <li><strong>Saldo no usado.</strong> Como no vence, el saldo no usado no se devuelve en dinero, salvo en estos casos: un cobro duplicado o erróneo, una recarga que no pudiste usar por una falla del servicio atribuible a Rifex, o cuando la ley aplicable lo exija.</li>
          <li><strong>Saldo consumido.</strong> El saldo ya consumido en respuestas del asistente no se devuelve, salvo que el consumo se deba a un error del servicio.</li>
          <li><strong>Cómo pedirlo.</strong> Escríbenos desde <a href="/contacto">Contacto</a> o a <a href="mailto:rifex.contacto@gmail.com">rifex.contacto@gmail.com</a> con la fecha, el monto, el sitio y el número de operación de PayPal. Cada caso se revisa individualmente y, si corresponde la devolución, se hace por el mismo medio de pago.</li>
        </ul>
      </section>

      <section>
        <h2>Pago rechazado o cobro duplicado</h2>
        <p>
          Si un pago fue rechazado o quedó pendiente, no se te cobra. Ante un cobro duplicado o un error de pago,
          escríbenos con evidencia (comprobante, fecha y monto) a través de <a href="/reportar">Reportar</a> o a{" "}
          <a href="mailto:rifex.contacto@gmail.com">rifex.contacto@gmail.com</a>. Cada caso se revisa individualmente.
        </p>
      </section>

      <section id="consumidores">
        <h2>Tus derechos como consumidor</h2>
        <p>
          Esta política no limita ni excluye los derechos irrenunciables que te reconoce la legislación de protección de
          los derechos de los consumidores aplicable, incluida, en Chile, la Ley N° 19.496.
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
