// pages/terminos.js
// 2026-12-30: Warp Assistant (#asistente), OpenAI, consentimiento, asistente público vs consultor privado,
// saldo sin vencimiento, recargas por PayPal desde el plugin y derechos del consumidor (#consumidores).
// 2026-12-28 (Rifex 2027, orden de Rodrigo «saca todo lo antiguo»): el documento describe solo el
// modelo vigente — temas, plugins, licencias e IA prepago. Las operaciones anteriores quedan cubiertas
// por la cláusula de vigencia de #cambios (versión vigente a su fecha), sin nombrar módulos retirados.
// #privacidad y #cookies se conservan porque ConsentBanner.jsx y registro/continuar.jsx
// dependen de esos anchors. Las condiciones históricas de otros productos viven en sus propias páginas.
import Layout from "@/components/Layout";
import { LICENCIA } from "@/lib/licenciaWarp";
import { CONTRATOS_MODULOS } from "@/lib/contratosModulos";

export default function Terminos() {
  return (
    <>
      <main style={{maxWidth:900, margin:"0 auto", padding:"24px 16px"}}>
        <h1 style={{marginBottom:8}}>Términos y Condiciones</h1>
        <p style={{color:"#6B7280"}}>Última actualización: 30/12/2026 — se incorporan Warp Assistant, el procesamiento con IA, el saldo y las recargas</p>

        <hr style={{margin:"16px 0"}}/>

        <nav style={{margin:"12px 0 24px"}}>
          <a href="#rifex">Qué es Rifex</a>{" · "}
          <a href="#cuentas">Cuentas</a>{" · "}
          <a href="#productos">Productos y licencias</a>{" · "}
          <a href="#asistente">Warp Assistant e IA</a>{" · "}
          <a href="#ia">Saldo y recargas de IA</a>{" · "}
          <a href="#datos">Datos de tu sitio</a>{" · "}
          <a href="#pagos">Pagos</a>{" · "}
          <a href="#responsabilidades">Responsabilidades</a>{" · "}
          <a href="#reembolsos">Reembolsos</a>{" · "}
          <a href="/uso-aceptable">Uso aceptable</a>{" · "}
          <a href="/seguridad">Seguridad</a>{" · "}
          <a href="/privacidad">Privacidad</a>{" · "}
          <a href="/cookies">Cookies</a>{" · "}
          <a href="#consumidores">Derechos del consumidor</a>{" · "}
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
            <li><strong>Productos gratuitos.</strong> El tema Warp Rent, el plugin Warp Rent Core y el plugin Warp Assistant (Asistente de IA) se descargan y usan sin costo. Las respuestas generadas por IA se pagan con saldo prepago, como se indica en <a href="#ia">Saldo y recargas de IA</a>.</li>
            <li><strong>Contratos Universales.</strong> Es un complemento de pago: {LICENCIA.precio} {LICENCIA.periodo} ({LICENCIA.desglose}). {LICENCIA.unSitio} {LICENCIA.sinPrueba} {LICENCIA.devolucion}</li>
            <li><strong>Dónde se compra.</strong> {LICENCIA.dondeComprar}</li>
            <li><strong>Al vencer.</strong> {LICENCIA.alVencer}</li>
            <li><strong>Módulos en pruebas.</strong> Solo se venden los módulos marcados como disponibles. Hoy, en Contratos Universales: {CONTRATOS_MODULOS.nombres}, cada uno con su propia licencia. Un módulo en pruebas no se vende ni se cobra.</li>
            <li><strong>Uso del software.</strong> El cliente instala y configura los productos en su propio hosting y es responsable de su sitio, de sus respaldos y de los textos legales que muestra a sus clientes. Los contratos y textos de ejemplo deben revisarse con un profesional antes de usarse.</li>
          </ol>
        </section>

        <hr style={{margin:"24px 0"}}/>

        <section id="asistente">
          <h2>Warp Assistant y respuestas generadas por IA</h2>
          <ol>
            <li><strong>Qué es.</strong> Warp Assistant es un plugin gratuito de Rifex que conecta un sitio WordPress con Warp, el servicio de asistente de inteligencia artificial que opera Rifex. Las respuestas las genera un modelo de inteligencia artificial de OpenAI, al que Warp envía cada consulta.</li>
            <li><strong>Activación y consentimiento.</strong> Instalar y activar el plugin no envía datos a Warp. El envío comienza solo cuando un administrador del sitio presiona «Conectar con Warp». Al conectar, el dueño del sitio acepta estos Términos y la <a href="/privacidad">Política de Privacidad</a>, y autoriza el tratamiento de datos que allí se describe. Puede dejar de compartir datos en cualquier momento apagando el chat o desconectando el sitio.</li>
            <li><strong>Asistente público.</strong> Responde a los visitantes del sitio usando solo la información pública que el dueño habilitó (por ejemplo, páginas, navegación, catálogo, precios o stock). El chat público está apagado hasta que el dueño lo enciende.</li>
            <li><strong>Consultor privado.</strong> Es opcional y viene apagado. Responde solo a las cuentas o roles que el dueño autorice, con su sesión iniciada, y solo sobre las fuentes internas que el dueño habilite, como páginas privadas, pantallas protegidas o datos de la tienda (pedidos, productos vendidos e inventario). Al habilitar una fuente interna, el dueño autoriza que la información empresarial necesaria para responder cada consulta se transmita a Warp y al proveedor del modelo de IA. El dueño decide qué fuentes y qué cuentas habilita, y debe contar con autorización para compartir esa información.</li>
            <li><strong>Limitaciones de las respuestas.</strong> Las respuestas se generan de forma automática y pueden ser incompletas, desactualizadas o incorrectas, aunque la información de origen sea correcta. No constituyen asesoría legal, tributaria, financiera, médica ni profesional, ni una oferta o compromiso del dueño del sitio o de Rifex. Verifica la información importante antes de tomar decisiones. El servicio puede no estar disponible en algunos momentos; si Warp no responde, el chat lo indica y el resto del sitio sigue funcionando.</li>
            <li><strong>Responsabilidad del dueño del sitio.</strong> El dueño del sitio decide usar el asistente frente a sus visitantes. Le corresponde informarles que el chat usa inteligencia artificial, publicar su propia política de privacidad, cumplir la normativa aplicable en su país y no habilitar información que no esté autorizado a compartir.</li>
            <li><strong>Uso del chat.</strong> No escribas contraseñas, datos de tarjetas ni datos sensibles en el chat. El asistente es de solo lectura: no modifica contenidos, pedidos, pagos ni configuraciones del sitio.</li>
          </ol>
        </section>

        <hr style={{margin:"24px 0"}}/>

        <section id="ia">
          <h2>Saldo y recargas de inteligencia artificial</h2>
          <ol>
            <li><strong>Qué consume saldo.</strong> Conectar el sitio, escanearlo, usar la vista previa privada y el modo guía no consumen saldo. Cada respuesta real del modelo de IA descuenta saldo prepago según el uso. No hay mensualidad. Los precios se muestran en el plugin antes de pagar.</li>
            <li><strong>Recargas.</strong> El saldo se recarga desde la pestaña «Saldo» del plugin Warp Assistant mediante PayPal, en dólares (USD) y en montos enteros de US$5 a US$500 por recarga. El saldo se acredita cuando PayPal confirma el pago. PayPal aplica sus propias condiciones y puede cobrar sus propias tarifas.</li>
            <li><strong>Sin vencimiento.</strong> El saldo prepago no tiene fecha de vencimiento.</li>
            <li><strong>Topes y límites.</strong> Para proteger el saldo, el servicio aplica topes de consumo diario y mensual por sitio y límites de mensajes por visitante y por sitio. Recargar no modifica esos topes. Si se alcanza un tope o se agota el saldo, el chat deja de responder y muestra un aviso; el resto del sitio sigue funcionando.</li>
            <li><strong>Devoluciones.</strong> Ver la <a href="/reembolsos">Política de Cancelaciones y devoluciones</a>.</li>
          </ol>
        </section>

        <hr style={{margin:"24px 0"}}/>

        <section id="datos">
          <h2>Datos de tu sitio</h2>
          <p>
            Las reservas, contratos, firmas, documentos y finanzas que generan los plugins quedan en el sitio de
            cada cliente. Rifex guarda la cuenta, los sitios registrados, las licencias y el saldo de IA. Lo que el asistente
            transmite a Warp y a OpenAI se describe en la <a href="/privacidad">Política de Privacidad</a>.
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

        <section id="pagos">
          <h2>Pagos</h2>
          <ol>
            <li><strong>Productos de software.</strong> Las licencias se cobran desde el panel de WordPress con el medio de pago que allí se indica. Rifex no cobra comisión por las ventas o reservas que cada cliente haga en su propio sitio.</li>
            <li><strong>Saldo de IA.</strong> Se paga por adelantado mediante PayPal desde el plugin Warp Assistant y se descuenta según el uso, como se indica en <a href="#ia">Saldo y recargas de inteligencia artificial</a>.</li>
            <li><strong>Tarifas del medio de pago.</strong> El medio de pago puede aplicar sus propias tarifas, independientes de Rifex.</li>
          </ol>
        </section>

        <hr style={{margin:"24px 0"}}/>

        <section id="responsabilidades">
          <h2>Responsabilidades</h2>
          <ol>
            <li><strong>Del usuario.</strong> Ser mayor de 18 años, proporcionar datos veraces, y no usar medios de pago ajenos sin autorización.</li>
            <li><strong>Del cliente de software.</strong> Usar los productos conforme a la ley, mantener su sitio y sus respaldos, y revisar los textos legales que publica.</li>
            <li><strong>De la plataforma.</strong> Rifex provee el software y la infraestructura técnica; no es responsable por el contenido de los sitios de sus clientes ni por las ventas, reservas o contratos que cada cliente haga en su sitio, más allá de los controles descritos en <a href="/seguridad">Seguridad</a>. En la medida permitida por la normativa aplicable, Rifex no será responsable por daños indirectos o lucro cesante.</li>
          </ol>
        </section>

        <hr style={{margin:"24px 0"}}/>

        <section id="reembolsos">
          <h2>Cancelaciones, reembolsos y disputas</h2>
          <p>
            Ver la <a href="/reembolsos">Política de Reembolsos</a> para el detalle real de qué es posible hoy en
            la plataforma — Rifex no inventa mecanismos que el sistema no soporta. Ante un cargo duplicado o un
            error de cobro, contacta primero al proveedor de pagos y notifica a Rifex. Ante un incumplimiento de estas
            condiciones, puedes <a href="/reportar">reportarlo</a>.
          </p>
        </section>

        <hr style={{margin:"24px 0"}}/>

        <section id="consumidores">
          <h2>Derechos del consumidor</h2>
          <p>
            Nada en estos Términos limita ni excluye los derechos irrenunciables que te reconoce la legislación de
            protección de los derechos de los consumidores aplicable, incluida, en Chile, la Ley N° 19.496. Las
            limitaciones de responsabilidad de estos Términos se aplican solo en la medida en que esa legislación
            lo permita.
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
            indica al comienzo de esta página. Las operaciones, cobros y datos generados antes de una
            actualización se rigen por la versión de estos Términos vigente a la fecha en que se realizaron.
          </p>
        </section>

      </main>
    </>
  );
}

Terminos.getLayout = (page) => (
  <Layout
    title="Términos y Condiciones — Rifex"
    description="Condiciones de uso de Rifex: temas y plugins para WordPress, Warp Assistant, licencias, saldo y recargas de IA."
    canonicalPath="/terminos"
  >
    {page}
  </Layout>
);


