// src/pages/reembolsos.js
// RIFEX V4 A5/refunds — página prudente. Auditoría read-only del código real
// (Payment Engine, api/events) confirmó: los pagos se acreditan directo en
// la cuenta del organizador vía split de Mercado Pago (application_fee),
// Rifex nunca custodia el monto de la venta; no existe hoy un endpoint ni
// flujo automatizado de cancelación de evento con reembolso masivo. Este
// documento no inventa ese mecanismo.
// STAGE 2 REPAIR — la advertencia jurídica visible se retiró de esta
// página pública; el ítem sigue vivo en
// docs/legal/RIFEX_REVISION_LEGAL_PENDIENTE.txt. El contenido técnico
// (qué es real hoy en la plataforma) se conserva sin cambios.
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

      <h2>Módulos anteriores</h2>
      <p>
        Las secciones siguientes aplican a los pagos hechos con Rifas, Campañas, Eventos e Inscripciones, que ya no
        se ofrecen.
      </p>

      <p>
        Rifex es una plataforma tecnológica que no custodia el dinero de las ventas ni de los aportes — los pagos
        se acreditan directo en la cuenta del proveedor conectada del organizador, descontada la comisión de
        Rifex. Rifex no puede iniciar por sí sola una devolución de un pago ya acreditado al organizador.
      </p>

      <section>
        <h2>Pago rechazado o pendiente</h2>
        <p>
          Si tu pago fue rechazado o quedó pendiente, no se te cobra y no se emite ninguna entrada, ticket ni número.
          Consulta con el proveedor de pagos si el cargo aparece en tu estado de cuenta.
        </p>
      </section>

      <section>
        <h2>Cobro duplicado o error de pago</h2>
        <p>
          Repórtalo con evidencia (comprobante, fecha, monto) a través de <a href="/reportar">Reportar</a> o a{" "}
          <a href="mailto:rifex.contacto@gmail.com">rifex.contacto@gmail.com</a>. Cada caso se revisa individualmente contra la
          evidencia del proveedor de pagos.
        </p>
      </section>

      <section>
        <h2>Evento cancelado o reprogramado</h2>
        <p>
          El organizador es responsable de comunicar y ejecutar cualquier cancelación o reprogramación de su evento.
          Rifex no dispone hoy de un flujo automatizado que cancele masivamente entradas y devuelva pagos — este es
          un mecanismo pendiente de diseño y confirmación de producto. Si un evento fue cancelado y el organizador no
          responde, usa <a href="/reportar">Reportar</a>.
        </p>
      </section>

      <section>
        <h2>Aportes a campañas</h2>
        <p>
          Los aportes son pagos directos al organizador de la campaña. Rifex no gestiona su devolución.
        </p>
      </section>

      <section>
        <h2>Iniciativas con premio</h2>
        <p>
          Las iniciativas con premio tienen condiciones específicas adicionales, disponibles para el organizador
          dentro de su cuenta.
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
    description="Devoluciones de licencias y saldo de IA en Rifex, y qué hacer ante un pago rechazado o un cobro duplicado en los módulos anteriores."
    canonicalPath="/reembolsos"
  >
    {page}
  </Layout>
);
