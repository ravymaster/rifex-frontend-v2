// pages/terminos.js
// 2026-12-28 (cierre comercial): el documento describe primero el modelo vigente — temas, plugins,
// licencias e IA prepago — y conserva, en #plataforma y #pagos, las condiciones de los módulos
// anteriores (Eventos, Campañas) que siguen rigiendo para los cobros y datos ya existentes.
// STAGE 2 REPAIR — /terminos es ahora exclusivamente el documento
// corporativo público de Rifex (Eventos, entradas digitales, Campañas,
// plataforma). Las condiciones históricas/específicas de Rifas
// (Comprador, Creador, Condiciones de Rifex-Rifas) se movieron
// verbatim a /terminos-rifas — mismo texto, mismos anchors — para que
// crear-rifa.jsx, rifas/[id].jsx y rifas/[id]/checkout.jsx sigan apuntando a la
// aceptación contractual real sin ninguna referencia rota. #privacidad
// y #cookies se conservan aquí sin cambios porque ConsentBanner.jsx y
// registro/continuar.jsx dependen de esos anchors exactos.
import Layout from "@/components/Layout";
import { commissionStaticProps } from "@/lib/commissionPolicy";
import { LICENCIA } from "@/lib/licenciaWarp";
import { CONTRATOS_MODULOS } from "@/lib/contratosModulos";

export default function Terminos({ commission }) {
  return (
    <>
      <main style={{maxWidth:900, margin:"0 auto", padding:"24px 16px"}}>
        <h1 style={{marginBottom:8}}>Términos y Condiciones</h1>
        <p style={{color:"#6B7280"}}>Última actualización: 28/12/2026</p>

        <hr style={{margin:"16px 0"}}/>

        <nav style={{margin:"12px 0 24px"}}>
          <a href="#rifex">Qué es Rifex</a>{" · "}
          <a href="#cuentas">Cuentas</a>{" · "}
          <a href="#productos">Productos y licencias</a>{" · "}
          <a href="#ia">Saldo de IA</a>{" · "}
          <a href="#datos">Datos de tu sitio</a>{" · "}
          <a href="#plataforma">Módulos anteriores</a>{" · "}
          <a href="#pagos">Pagos y comisión</a>{" · "}
          <a href="#responsabilidades">Responsabilidades</a>{" · "}
          <a href="#reembolsos">Reembolsos</a>{" · "}
          <a href="/uso-aceptable">Uso aceptable</a>{" · "}
          <a href="/seguridad">Seguridad</a>{" · "}
          <a href="/cumplimiento">Cumplimiento</a>{" · "}
          <a href="/privacidad">Privacidad</a>{" · "}
          <a href="/cookies">Cookies</a>{" · "}
          <a href="#suspension">Suspensión</a>{" · "}
          <a href="#contacto">Contacto</a>{" · "}
          <a href="#cambios">Modificaciones</a>
        </nav>

        <section id="rifex">
          <h2>Qué es Rifex</h2>
          <p>
            Rifex (rifex.pro) desarrolla y distribuye software para sitios web: temas y plugins para WordPress,
            un asistente de inteligencia artificial, integraciones y módulos que cada cliente instala en su propio
            sitio. Rifex no es parte de las ventas, reservas ni contratos que cada cliente haga con sus propios
            clientes desde su sitio.
          </p>
        </section>

        <hr style={{margin:"24px 0"}}/>

        <section id="productos">
          <h2>Productos, licencias y módulos</h2>
          <ol>
            <li><strong>Productos gratuitos.</strong> El tema Warp Rent, el plugin Warp Rent Core y el plugin del Asistente de IA se descargan y usan sin costo.</li>
            <li><strong>Contratos Universales.</strong> Es un complemento de pago: {LICENCIA.precio} {LICENCIA.periodo} ({LICENCIA.desglose}). {LICENCIA.unSitio} {LICENCIA.sinPrueba} {LICENCIA.devolucion}</li>
            <li><strong>Dónde se compra.</strong> {LICENCIA.dondeComprar}</li>
            <li><strong>Al vencer.</strong> {LICENCIA.alVencer}</li>
            <li><strong>Módulos en pruebas.</strong> Solo se venden los módulos marcados como disponibles. Hoy, en Contratos Universales: {CONTRATOS_MODULOS.nombres}, cada uno con su propia licencia. Un módulo en pruebas no se vende ni se cobra.</li>
            <li><strong>Uso del software.</strong> El cliente instala y configura los productos en su propio hosting y es responsable de su sitio, de sus respaldos y de los textos legales que muestra a sus clientes. Los contratos y textos de ejemplo deben revisarse con un profesional antes de usarse.</li>
          </ol>
        </section>

        <hr style={{margin:"24px 0"}}/>

        <section id="ia">
          <h2>Saldo de inteligencia artificial</h2>
          <p>
            El asistente responde sin costo en modo guía. Las respuestas del modelo de IA se pagan con saldo
            prepago, que se recarga desde la cuenta de Rifex y se descuenta según el uso. No hay mensualidad.
          </p>
        </section>

        <hr style={{margin:"24px 0"}}/>

        <section id="datos">
          <h2>Datos de tu sitio</h2>
          <p>
            Las reservas, contratos, firmas, documentos y finanzas que generan los plugins quedan en el sitio de
            cada cliente. Rifex guarda la cuenta, los sitios registrados, las licencias y el saldo de IA. Más
            detalle en la <a href="/privacidad">Política de Privacidad</a>.
          </p>
        </section>

        <hr style={{margin:"24px 0"}}/>

        <section id="cuentas">
          <h2>Cuentas y usuarios</h2>
          <ol>
            <li><strong>Registro.</strong> Para usar la cuenta de Rifex es necesario completar un registro: nombre (persona natural o empresa/organización), RUT válido, teléfono de contacto, declaración de ser mayor de 18 años, y la aceptación de estos Términos y de la Política de Privacidad.</li>
            <li><strong>Cuenta y acceso.</strong> Mantén tus credenciales seguras; Rifex puede suspender el acceso ante una violación de estas condiciones.</li>
            <li><strong>Veracidad de los datos.</strong> Eres responsable de que los datos que declares sean veraces y estén actualizados.</li>
          </ol>
        </section>

        <hr style={{margin:"24px 0"}}/>

        <section id="plataforma">
          <h2>Módulos anteriores: Eventos, entradas digitales y Campañas de recaudación</h2>
          <p>
            Rifex ya no ofrece Rifas, Campañas, Eventos, Inscripciones ni Medidor QR. Las condiciones de esta
            sección y de «Pagos y comisión» siguen rigiendo para las iniciativas, entradas, aportes y datos que
            se crearon con esos módulos. Sus enlaces y datos siguen disponibles para quienes los usaron.
          </p>
          <ol>
            <li><strong>Qué es un Evento en Rifex.</strong> Un organizador publica un evento con uno o más tipos de entrada digital, cada una con su propio cupo. Cada entrada se emite como un código QR de un solo uso para el control de acceso.</li>
            <li><strong>Qué es una Campaña en Rifex.</strong> Un organizador publica una campaña de recaudación y quienes aportan reciben confirmación de su aporte; el detalle operativo está en la <a href="/politica-campanas">Política de Campañas</a>.</li>
            <li><strong>Más detalle por producto.</strong> <a href="/politica-eventos">Política de Eventos</a> y <a href="/politica-campanas">Política de Campañas</a>.</li>
          </ol>
        </section>

        <hr style={{margin:"24px 0"}}/>

        <section id="pagos">
          <h2>Pagos y comisión</h2>
          <ol>
            <li><strong>Productos de software.</strong> Las licencias se cobran desde el panel de WordPress con el medio de pago que allí se indica. Rifex no cobra comisión por las ventas o reservas que cada cliente haga en su propio sitio.</li>
            <li><strong>Procesamiento (módulos anteriores).</strong> Los pagos se procesan mediante el proveedor de pagos conectado por el organizador (Mercado Pago). Los fondos se acreditan directo en la cuenta del organizador, descontada la comisión de Rifex.</li>
            <li><strong>Comisión (módulos anteriores).</strong> {commission.termsClause} — ver <a href="/planes">Comisión</a>.</li>
            <li><strong>Tarifas del proveedor.</strong> El proveedor de pagos puede aplicar sus propias tarifas de procesamiento o retiro, independientes de la comisión de Rifex.</li>
          </ol>
        </section>

        <hr style={{margin:"24px 0"}}/>

        <section id="responsabilidades">
          <h2>Responsabilidades</h2>
          <ol>
            <li><strong>Del organizador (módulos anteriores).</strong> Describir con veracidad su evento o campaña, cumplir la normativa aplicable, y respetar las condiciones publicadas antes y después de recibir pagos.</li>
            <li><strong>Del usuario, comprador o aportante.</strong> Ser mayor de 18 años, proporcionar datos veraces, y no usar medios de pago ajenos sin autorización.</li>
            <li><strong>Del cliente de software.</strong> Usar los productos conforme a la ley, mantener su sitio y sus respaldos, y revisar los textos legales que publica.</li>
            <li><strong>De la plataforma.</strong> Rifex provee el software y la infraestructura técnica; no es responsable por el contenido de los sitios de sus clientes ni por el contenido, la ejecución o el cumplimiento de cada evento o campaña individual más allá de los controles descritos en <a href="/seguridad">Seguridad</a> y <a href="/cumplimiento">Cumplimiento</a>. En la medida permitida por la normativa aplicable, Rifex no será responsable por daños indirectos o lucro cesante.</li>
          </ol>
        </section>

        <hr style={{margin:"24px 0"}}/>

        <section id="reembolsos">
          <h2>Cancelaciones, reembolsos y disputas</h2>
          <p>
            Ver la <a href="/reembolsos">Política de Reembolsos</a> para el detalle real de qué es posible hoy en
            la plataforma — Rifex no inventa mecanismos que el sistema no soporta. Ante un cargo duplicado o un
            error de cobro, contacta primero al proveedor de pagos y notifica a Rifex. Ante un incumplimiento de un
            organizador, puedes <a href="/reportar">reportarlo</a>.
          </p>
        </section>

        <hr style={{margin:"24px 0"}}/>

        <section id="suspension">
          <h2>Suspensión</h2>
          <p>
            Un incumplimiento verificado de estos Términos, de la <a href="/uso-aceptable">Política de Uso
            Aceptable</a> o de la normativa aplicable puede derivar en la suspensión de una cuenta y el bloqueo
            para usar los productos, de forma proporcional a la gravedad. Rifex no determina por sí sola si
            un incumplimiento constituye un delito — eso corresponde exclusivamente a la autoridad competente.
          </p>
        </section>

        <hr style={{margin:"24px 0"}}/>

        <section id="contacto">
          <h2>Contacto</h2>
          <p>
            <a href="mailto:rifex.contacto@gmail.com">rifex.contacto@gmail.com</a> — también puedes escribirnos desde{" "}
            <a href="/contacto">Contacto</a>.
          </p>
        </section>

        <hr style={{margin:"24px 0"}}/>

        <section id="cambios">
          <h2>Modificaciones de las condiciones</h2>
          <p>
            Rifex puede actualizar estos Términos para reflejar cambios en la plataforma, sus proveedores y los
            requisitos aplicables en los países donde se encuentre disponible. La fecha de la versión vigente se
            indica al comienzo de esta página.
          </p>
        </section>

      </main>
    </>
  );
}

Terminos.getLayout = (page) => (
  <Layout
    title="Términos y Condiciones — Rifex"
    description="Condiciones de uso de Rifex: temas y plugins para WordPress, licencias, saldo de IA y las condiciones que se mantienen para los módulos anteriores."
    canonicalPath="/terminos"
  >
    {page}
  </Layout>
);


// Comisión desde la fuente central (src/lib/commissionPolicy.js), leída en el
// servidor al construir la página; el navegador solo recibe el texto.
export function getStaticProps() {
  return commissionStaticProps();
}
