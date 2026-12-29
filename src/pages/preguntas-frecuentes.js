// pages/preguntas-frecuentes.js
// 2026-12-28 (cierre comercial): reescrita para el catálogo vigente — temas, plugins, IA, integraciones
// y hosting. Rifex 2027 (2026-12-28): sin referencias a los módulos de prueba anteriores ni comisión.
import Head from "next/head";
import Layout from "@/components/Layout";
import { LICENCIA } from "@/lib/licenciaWarp";
import { CONTRATOS_MODULOS } from "@/lib/contratosModulos";

const HR = <hr style={{ margin: "24px 0" }} />;

export default function PreguntasFrecuentes() {
  return (
    <>
      <Head><title>Preguntas frecuentes — Rifex</title></Head>
      <main style={{ maxWidth: 900, margin: "0 auto", padding: "24px 16px" }}>
        <h1 style={{ marginBottom: 8 }}>Preguntas frecuentes</h1>
        <p style={{ color: "#6B7280" }}>
          Respuestas rápidas sobre Rifex. Para más detalle legal, revisa los{" "}
          <a href="/terminos">Términos y Condiciones</a>.
        </p>

        <hr style={{ margin: "16px 0" }} />

        <section>
          <h2>¿Qué es Rifex?</h2>
          <p>
            Rifex crea temas, plugins, inteligencia artificial, automatización y módulos que puedes integrar en
            tu propia web. Revisa el catálogo en <a href="/temas">Temas</a>, <a href="/plugins">Plugins</a>,{" "}
            <a href="/integraciones">Integraciones</a> y <a href="/hosting">Hosting</a>.
          </p>
        </section>

        {HR}

        <section>
          <h2>¿Qué es gratis y qué se paga?</h2>
          <p>
            El tema <a href="/warp-rent">Warp Rent</a> y Warp Rent Core son gratis, para arriendo de vehículos y de
            maquinaria. El plugin del <a href="/wordpress">Asistente de IA</a> también es gratis; las respuestas del
            modelo se pagan con saldo prepago, sin mensualidad. <a href="/contratos">Contratos Universales</a> es un
            complemento de pago: {LICENCIA.precio} {LICENCIA.periodo}.
          </p>
        </section>

        {HR}

        <section>
          <h2>¿Qué módulos de Contratos Universales están a la venta?</h2>
          <p>
            {CONTRATOS_MODULOS.ventaFrase} Cada licencia cuesta US$12,90 al año por módulo y sitio, sin prueba gratis y con garantía de devolución de 14 días.
          </p>
        </section>

        {HR}

        <section>
          <h2>¿Dónde se compran las licencias?</h2>
          <p>
            {LICENCIA.dondeComprar} Rifex no cobra comisión por las ventas o reservas de tu sitio: ese dinero va
            directo a tu cuenta por la pasarela que elijas.
          </p>
        </section>

        {HR}

        <section>
          <h2>¿Rifex guarda los datos de mi sitio?</h2>
          <p>
            No. Reservas, contratos, firmas y finanzas quedan en tu WordPress. Rifex guarda tu cuenta, tus sitios
            registrados, tus licencias y tu saldo de IA. Más detalle en la{" "}
            <a href="/privacidad">Política de Privacidad</a>.
          </p>
        </section>

        {HR}

        <section>
          <h2>Tengo un problema con un producto o un pago</h2>
          <p>
            Escríbenos desde <a href="/contacto">Contacto</a>. También puedes{" "}
            <a href="/reportar">reportar un problema o comportamiento</a> sin iniciar sesión.
          </p>
        </section>
      </main>
    </>
  );
}

PreguntasFrecuentes.getLayout = (page) => (
  <Layout
    title="Preguntas frecuentes — Rifex"
    description="Respuestas rápidas sobre Rifex: temas y plugins para WordPress, qué es gratis y qué se paga, licencias, datos y soporte."
    canonicalPath="/preguntas-frecuentes"
  >
    {page}
  </Layout>
);


