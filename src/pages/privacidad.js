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
      <p style={{ color: "#6B7280", marginBottom: 16 }}>Versión 1.2 · Actualizada 28/12/2026: se agrega Soporte (versión 1.0 publicada el 01/09/2026)</p>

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
          <li>Procesar pagos a través de proveedores conectados.</li>
          <li>Seguridad, prevención de usos indebidos y controles de identidad y titularidad.</li>
          <li>Soporte, comunicaciones operativas y cumplimiento legal.</li>
        </ul>
      </section>

      <section>
        <h2>Proveedores técnicos y de pagos</h2>
        <p>
          Supabase (base de datos y autenticación), Resend (envío de correos, incluidas las respuestas de soporte), Mercado Pago (procesamiento de pagos en Chile), PayPal (pago de
          licencias desde el panel de WordPress), el motor Warp (licencias y asistente de IA), Vercel (hosting) y, cuando el usuario acepta el aviso de cookies, Meta Pixel (medición de marketing). Ver <a href="/cookies">Cookies</a>.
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
          Puedes solicitar acceso, corrección o eliminación de tus datos personales, sujeto a las obligaciones
          legales y de auditoría que Rifex deba conservar. Escribe a <a href="mailto:rifex.contacto@gmail.com">rifex.contacto@gmail.com</a>.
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
