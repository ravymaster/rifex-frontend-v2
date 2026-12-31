// src/pages/privacidad.js
// STAGE 2 REPAIR — la advertencia jurídica visible y el TODO de
// identidad legal del operador se retiraron de esta página pública;
// ambos siguen vivos en docs/legal/RIFEX_REVISION_LEGAL_PENDIENTE.txt.
// Esto no declara ni implica que hubo revisión legal — solo deja de
// exponer el pendiente interno al público.
import Layout from "@/components/Layout";

export default function Privacidad() {
  return (
    <main style={{ maxWidth: 900, margin: "0 auto", padding: "24px 16px" }}>
      <h1 style={{ marginBottom: 4 }}>Política de Privacidad</h1>
      <p style={{ color: "#6B7280", marginBottom: 16 }}>Versión 1.3 · Actualizada 30/12/2026: se agregan Warp Assistant y el procesamiento con IA (versión 1.0 publicada el 01/09/2026)</p>

      <section>
        <h2>Responsable del tratamiento</h2>
        <p>
          Rifex (rifex.pro). Puedes contactarnos en <a href="mailto:rifex.contacto@gmail.com">rifex.contacto@gmail.com</a>.
        </p>
      </section>

      <section>
        <h2>Datos que recopilamos</h2>
        <ul>
          <li>Datos de cuenta: nombre o razón social, correo, RUT, teléfono, IP y actividad técnica de la sesión.</li>
          <li>Datos de productos: sitios registrados, licencias, descargas, saldo y consumo del asistente de IA, y solicitudes de instalación o soporte.</li>
          <li>Datos de módulos anteriores: eventos y campañas creadas, entradas emitidas, aportes, compras y otras operaciones que se hicieron con Rifas, Campañas, Eventos, Inscripciones o Medidor QR. Se conservan para quienes los usaron.</li>
          <li>Datos de verificación: información de identidad proporcionada por el usuario y resultados derivados de controles de identidad y titularidad (nunca el detalle bancario del proveedor de pagos).</li>
        </ul>
      </section>

      <section id="asistente-ia">
        <h2>Warp Assistant y procesamiento con inteligencia artificial</h2>
        <p>
          Warp Assistant es el plugin de Rifex que conecta un sitio WordPress con Warp, el servicio de asistente de IA
          que opera Rifex. Para generar cada respuesta, Warp envía la consulta y la información necesaria para responderla
          a OpenAI, proveedor del modelo de inteligencia artificial.
        </p>
        <h3>Quién decide y quién responde</h3>
        <ul>
          <li>En el sitio de un cliente, el dueño del sitio decide usar el asistente y qué información comparte. Es el responsable frente a sus visitantes y clientes; Rifex trata esos datos por su cuenta, para prestarle el servicio.</li>
          <li>En rifex.pro, Rifex es el responsable de los datos del asistente que usamos en nuestro propio sitio.</li>
        </ul>
        <h3>Cuándo se envían datos</h3>
        <p>
          Instalar y activar el plugin no envía datos. El envío comienza cuando un administrador presiona «Conectar con
          Warp», y se detiene al apagar el chat o desconectar el sitio.
        </p>
        <h3>Asistente público: información pública</h3>
        <p>Cuando un visitante escribe en el chat público (solo si el dueño lo encendió), se transmiten:</p>
        <ul>
          <li>El texto del mensaje. Si el visitante escribe datos personales en él, esos datos viajan con el mensaje.</li>
          <li>Un identificador de conversación sin datos personales.</li>
          <li>Una referencia del visitante para los límites de uso: un código irreversible calculado a partir de la IP y el navegador con una clave propia del sitio. La IP no se envía.</li>
          <li>El contenido público que el dueño habilitó (páginas, navegación, catálogo, precios o stock) que sea necesario para responder.</li>
        </ul>
        <h3>Consultor privado: información empresarial autorizada</h3>
        <p>
          El consultor es opcional y viene apagado. Solo responde a las cuentas o roles que el dueño autoriza, con su
          sesión iniciada. Cuando una de esas cuentas hace una consulta, se transmiten:
        </p>
        <ul>
          <li>El texto del mensaje y un permiso temporal (90 segundos) que permite a Warp leer las fuentes que esa cuenta puede ver.</li>
          <li>La información de las fuentes internas habilitadas que sea necesaria para responder. Puede incluir contenido de páginas privadas o pantallas protegidas y datos de la tienda, como número, fecha, estado, nombre del cliente, ciudad, total, medio de pago y productos de los pedidos, además de productos, inventario, conteos y totales.</li>
        </ul>
        <p>
          En su configuración estándar, el lector de la tienda no entrega correos, teléfonos ni direcciones completas de
          los clientes. Las fuentes que aporten otros plugins o el tema transmiten lo que el dueño habilite en ellas. El
          dueño elige qué fuentes y qué cuentas habilita, y puede retirarlas en cualquier momento.
        </p>
        <h3>Datos de administración del servicio</h3>
        <ul>
          <li>Al conectar o verificar el sitio: dirección y nombre del sitio, dirección de su API y versión del plugin.</li>
          <li>Saldo, recargas y consumo de IA de cada sitio, y los topes de uso configurados.</li>
          <li>El correo de la persona que el administrador invite a gestionar el saldo, para enviarle la invitación.</li>
          <li>Cuando esa persona inicia sesión desde el chat para gestionar el saldo, su dirección IP, para limitar los intentos fallidos de acceso.</li>
          <li>Las recargas se pagan en PayPal: Rifex no recibe ni guarda datos de tarjetas.</li>
        </ul>
        <h3>Conservación de las conversaciones</h3>
        <ul>
          <li><strong>En Warp:</strong> el estado de cada conversación se mantiene en memoria y se descarta tras un período de inactividad (30 minutos por defecto). No se guarda en una base de datos permanente.</li>
          <li><strong>En la infraestructura y en el proveedor del modelo:</strong> el servidor donde funciona Warp (Railway) y OpenAI pueden generar y conservar registros técnicos según sus propias políticas. Rifex no puede garantizar que esos registros se eliminen en un plazo determinado.</li>
          <li><strong>En el sitio del cliente:</strong> el registro de conversaciones está apagado por defecto. Si el dueño lo enciende, los mensajes se guardan en la base de datos de su sitio durante 7 días y luego se borran, y el chat muestra un aviso al visitante.</li>
          <li>Los datos de registro del sitio, saldo, recargas y consumo se conservan mientras el sitio siga registrado y por los plazos que exijan obligaciones legales, contables o de resolución de disputas.</li>
        </ul>
        <h3>Transferencia internacional</h3>
        <p>
          OpenAI y la infraestructura de Warp pueden procesar los datos en servidores ubicados fuera de Chile. Usamos
          esos proveedores solo para prestar el servicio del asistente.
        </p>
        <h3>Consentimiento</h3>
        <ul>
          <li>El dueño del sitio consiente el tratamiento al conectar su sitio y lo puede retirar apagando el chat, retirando fuentes o desconectando.</li>
          <li>El dueño debe informar a sus visitantes que el chat usa inteligencia artificial y que sus mensajes se envían a Warp para generar una respuesta, por ejemplo en su propia política de privacidad.</li>
          <li>Al escribir en el chat, el visitante envía su mensaje para obtener una respuesta. No escribas contraseñas, datos de tarjetas ni datos sensibles en el chat.</li>
        </ul>
      </section>

      <section>
        <h2>Soporte y contacto</h2>
        <p>
          Para escribirnos desde <a href="/soporte">Soporte</a> o <a href="/contacto">Contacto</a> no necesitas una cuenta. Con cada solicitud guardamos:
        </p>
        <ul>
          <li>Tu nombre, tu correo, la categoría, el asunto, el mensaje y, si lo indicas, la dirección de tu sitio.</li>
          <li>Un código de caso, la fecha, el estado de la solicitud y el historial de atención (quién del equipo la tomó, notas internas y las respuestas que te enviamos).</li>
        </ul>
        <p>
          Usamos estos datos solo para atender tu solicitud y responderte por correo. Enviamos un acuse de recibo y las respuestas a través de nuestro proveedor de correo (Resend). Para limitar envíos abusivos usamos tu dirección IP de forma temporal: solo guardamos una huella codificada de ella en un registro técnico de control de envíos, nunca en la solicitud. No pidas ni envíes contraseñas, claves de licencia ni datos de pago por este medio.
        </p>
        <p>
          Las descargas de temas y plugins se cuentan de forma anónima (producto, versión y día): no guardamos quién descarga.
        </p>
      </section>

      <section>
        <h2>Verificación y seguridad de la cuenta</h2>
        <p>
          Rifex puede aplicar controles de identidad y titularidad para proteger las cuentas, reducir usos
          indebidos y determinar la habilitación de determinadas operaciones. Los resultados de estas
          verificaciones se utilizan para fines operativos y de seguridad y no se muestran públicamente.
        </p>
      </section>

      <section>
        <h2>Finalidades</h2>
        <ul>
          <li>Operar la plataforma: cuentas, registro de sitios, licencias, descargas, saldo de IA y el historial de los módulos anteriores.</li>
          <li>Prestar el servicio de Warp Assistant: generar respuestas, aplicar topes y límites de uso, y cobrar el consumo de IA.</li>
          <li>Procesar pagos a través de proveedores conectados.</li>
          <li>Seguridad, prevención de usos indebidos y controles de identidad y titularidad.</li>
          <li>Soporte, comunicaciones operativas y cumplimiento legal.</li>
        </ul>
      </section>

      <section>
        <h2>Proveedores técnicos y de pagos</h2>
        <p>
          Supabase (base de datos y autenticación), Resend (envío de correos, incluidas las respuestas de soporte), Mercado Pago (procesamiento de pagos en Chile), PayPal (pago de
          licencias y recargas de saldo de IA desde el panel de WordPress), el motor Warp (licencias y asistente de IA, operado por Rifex), Railway (servidores
          del motor Warp), OpenAI (modelo de inteligencia artificial que genera las respuestas del asistente), Vercel (hosting) y, cuando el usuario acepta el aviso de cookies, Meta Pixel (medición de marketing). Ver <a href="/cookies">Cookies</a>.
        </p>
      </section>

      <section>
        <h2>Datos que quedan en tu sitio</h2>
        <p>
          Las reservas, contratos, firmas, documentos y finanzas que generan los plugins se guardan en el WordPress
          de cada cliente, no en Rifex. Cada cliente es responsable de esos datos ante sus propios clientes.
        </p>
      </section>

      <section>
        <h2>Conservación</h2>
        <p>
          Los datos se conservan mientras exista la cuenta, la licencia o la iniciativa asociada; las solicitudes de soporte, mientras sean útiles para atenderte y dar seguimiento. En ambos casos, además, por los plazos adicionales que
          exijan obligaciones legales, de auditoría o de resolución de disputas.
        </p>
      </section>

      <section>
        <h2>Tus derechos</h2>
        <p>
          Puedes solicitar acceso, corrección o eliminación de tus datos personales, oponerte a su tratamiento o
          retirar tu consentimiento, sujeto a las obligaciones legales y de auditoría que Rifex deba conservar. Si
          usaste el asistente en el sitio de un cliente de Rifex, dirige primero tu solicitud al dueño de ese sitio;
          Rifex lo apoyará para responderla. Escribe a <a href="mailto:rifex.contacto@gmail.com">rifex.contacto@gmail.com</a>.
        </p>
      </section>

      <section>
        <h2>Menores de edad</h2>
        <p>
          Rifex requiere que todo titular de una cuenta declare ser mayor de 18 años. No está dirigido a la
          creación de cuentas por menores de edad.
        </p>
      </section>

      <section>
        <h2>Cookies y analítica</h2>
        <p>Ver la <a href="/cookies">Política de Cookies</a> para el detalle de qué tecnologías usamos y cómo controlarlas.</p>
      </section>

      <section>
        <h2>Incidentes y contacto</h2>
        <p>
          Ante un incidente de seguridad o una consulta de privacidad, escribe a{" "}
          <a href="mailto:rifex.contacto@gmail.com">rifex.contacto@gmail.com</a>.
        </p>
      </section>

      <section>
        <h2>Actualizaciones de esta política</h2>
        <p>
          Rifex puede actualizar esta política para reflejar cambios en la plataforma, sus proveedores y los
          requisitos aplicables en los países donde se encuentre disponible. La fecha de la versión vigente se
          indica al comienzo de esta página.
        </p>
      </section>
    </main>
  );
}

Privacidad.getLayout = (page) => (
  <Layout
    title="Política de Privacidad — Rifex"
    description="Conoce qué datos utiliza Rifex, para qué se emplean y cómo ejercer tus derechos de privacidad."
    canonicalPath="/privacidad"
  >
    {page}
  </Layout>
);
